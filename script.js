document.addEventListener("DOMContentLoaded", () => {
  caricaEventi();
  inizializzaModale();
  inizializzaNewsletter();
});

async function caricaEventi() {
  const container = document.getElementById("eventi-container");

  try {
    const response = await fetch("eventi.json");
    if (!response.ok) {
      throw new Error("Impossibile caricare il file eventi.json");
    }

    const eventi = await response.json();
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    // Ordina gli eventi dalla data più recente/futura alla più vecchia
    eventi.sort((a, b) => new Date(b.data) - new Date(a.data));

    container.innerHTML = "";

    eventi.forEach((evento) => {
      const dataEvento = new Date(evento.data);
      const isProssimo = dataEvento >= oggi;

      const card = document.createElement("article");
      card.className = `event-card ${isProssimo ? "prossimo" : "recente"}`;
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");

      card.innerHTML = `
        <span class="badge ${isProssimo ? "badge-prossimo" : "badge-recente"}">
          ${isProssimo ? "Prossimo Evento" : "Recente"}
        </span>
        <h3>${evento.titolo}</h3>
        <p class="event-date">${evento.dataLeggibile}</p>
        <p class="event-meta">Ore ${evento.ora} · ${evento.luogo}</p>
      `;

      const apri = () => apriModale(evento, isProssimo);
      card.addEventListener("click", apri);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          apri();
        }
      });

      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML =
      '<p class="loading-text">Impossibile caricare gli eventi al momento. Apri il sito tramite un server locale (es. Live Server) per leggere eventi.json.</p>';
    console.error(error);
  }
}

function inizializzaModale() {
  const modal = document.getElementById("evento-modal");
  const closeBtn = document.getElementById("modal-close");
  const backdrop = document.getElementById("modal-backdrop");

  const chiudi = () => {
    modal.hidden = true;
  };

  closeBtn.addEventListener("click", chiudi);
  backdrop.addEventListener("click", chiudi);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) {
      chiudi();
    }
  });
}

function apriModale(evento, isProssimo) {
  const modal = document.getElementById("evento-modal");
  const badge = document.getElementById("modal-badge");

  badge.textContent = isProssimo ? "Prossimo Evento" : "Recente";
  badge.className = `badge ${isProssimo ? "badge-prossimo" : "badge-recente"}`;

  document.getElementById("modal-titolo").textContent = evento.titolo;
  document.getElementById("modal-data").textContent = `${evento.dataLeggibile} - Ore ${evento.ora}`;
  document.getElementById("modal-luogo").textContent = `Luogo: ${evento.luogo}`;
  document.getElementById("modal-programma").textContent = evento.programma;
  document.getElementById("modal-ingresso").textContent = evento.ingresso;

  modal.hidden = false;
}

function inizializzaNewsletter() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;

  const feedback = document.getElementById("newsletter-feedback");
  const emailInput = document.getElementById("newsletter-email");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    if (!email) return;

    feedback.textContent = `Grazie! Abbiamo registrato ${email} (collega il modulo HTML/iFrame di Brevo per l'invio reale).`;
    form.reset();
  });
}

// MOBILE NAVIGATION MENU
function inizializzaMenuMobile() {
  const hamburger = document.getElementById("hamburger-btn");
  const navLinks = document.getElementById("nav-links");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    const aperto = navLinks.classList.toggle("open");
    hamburger.classList.toggle("active", aperto);
    hamburger.setAttribute("aria-expanded", aperto ? "true" : "false");
  });

  // Chiude automaticamente il menu quando si clicca su un link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}
