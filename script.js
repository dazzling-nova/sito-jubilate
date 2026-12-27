document.addEventListener("DOMContentLoaded", () => {
  inizializzaMenuMobile();

  // Se siamo nella home page (c'è #eventi-container) carica la griglia
  if (document.getElementById("eventi-container")) {
    caricaEventi();
  }

  // Se siamo nella pagina dedicata (c'è #evento-dettaglio) carica il singolo concerto
  if (document.getElementById("evento-dettaglio")) {
    caricaDettaglioEvento();
  }

    // Attiva il carousel se nella pagina è presente la galleria
  if (document.getElementById("lightbox")) {
    inizializzaLightbox();
  }
});

async function caricaEventi() {
  const container = document.getElementById("eventi-container");

  try {
    const response = await fetch("eventi.json");
    if (!response.ok) throw new Error("Errore nel caricamento di eventi.json");

    const eventi = await response.json();
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    eventi.sort((a, b) => new Date(b.data) - new Date(a.data));
    container.innerHTML = "";

    eventi.forEach((evento) => {
      const dataEvento = new Date(evento.data);
      const isProssimo = dataEvento >= oggi;

      // La scheda ora è un link <a> che punta alla pagina dedicata
      const card = document.createElement("a");
      card.className = `event-card ${isProssimo ? "prossimo" : "recente"}`;
      card.href = `evento.html?id=${encodeURIComponent(evento.id)}`;

      card.innerHTML = `
        <span class="badge ${isProssimo ? "badge-prossimo" : "badge-recente"}">
          ${isProssimo ? "Prossimo Evento" : "Recente"}
        </span>
        <h3>${evento.titolo}</h3>
        <p class="event-date">${evento.dataLeggibile}</p>
        <p class="event-meta">Ore ${evento.ora} · ${evento.luogo}</p>
        <span class="event-toggle-hint">Vedi programma e scaletta →</span>
      `;

      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML =
      '<p class="loading-text">Impossibile caricare gli eventi al momento.</p>';
    console.error(error);
  }
}

async function caricaDettaglioEvento() {
  const container = document.getElementById("evento-dettaglio");
  const params = new URLSearchParams(window.location.search);
  const eventId = params.get("id");

  if (!eventId) {
    container.innerHTML =
      '<p class="loading-text">Evento non specificato. <a href="index.html#eventi">Torna agli eventi</a>.</p>';
    return;
  }

  try {
    const response = await fetch("eventi.json");
    if (!response.ok) throw new Error("Errore nel caricamento di eventi.json");

    const eventi = await response.json();
    const evento = eventi.find((e) => String(e.id) === String(eventId));

    if (!evento) {
      container.innerHTML =
        '<p class="loading-text">Concerto non trovato. <a href="index.html#eventi">Torna agli eventi</a>.</p>';
      return;
    }

    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    const isProssimo = new Date(evento.data) >= oggi;

    // Aggiorna il titolo della scheda del browser
    document.title = `${evento.titolo} - Coro Jubilate Città Studi`;

    const listaBraniHtml =
      evento.brani && evento.brani.length > 0
        ? `<div class="event-songs">
             <h2>Scaletta del concerto</h2>
             <ul>
               ${evento.brani
                 .map((brano, i) => `<li><span class="song-num">${i + 1}.</span> ${brano}</li>`)
                 .join("")}
             </ul>
           </div>`
        : "";

    container.innerHTML = `
      <span class="badge ${isProssimo ? "badge-prossimo" : "badge-recente"}">
        ${isProssimo ? "Prossimo Evento" : "Recente"}
      </span>
      <h1>${evento.titolo}</h1>
      <div class="detail-meta-grid">
        <p><strong>Data:</strong> ${evento.dataLeggibile}</p>
        <p><strong>Orario:</strong> Ore ${evento.ora}</p>
        <p><strong>Luogo:</strong> ${evento.luogo}</p>
        <p><strong>Ingresso:</strong> <span class="event-ingresso">${evento.ingresso}</span></p>
      </div>
      <p class="detail-desc">${evento.programma}</p>
      ${listaBraniHtml}
    `;
  } catch (error) {
    container.innerHTML =
      '<p class="loading-text">Errore nel caricamento dei dettagli del concerto.</p>';
    console.error(error);
  }
}

function inizializzaMenuMobile() {
  const hamburger = document.getElementById("hamburger-btn");
  const navLinks = document.getElementById("nav-links");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    const aperto = navLinks.classList.toggle("open");
    hamburger.classList.toggle("active", aperto);
    hamburger.setAttribute("aria-expanded", aperto ? "true" : "false");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}

// LIGHTBOX CAROUSEL
function inizializzaLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const backdrop = document.getElementById("lightbox-backdrop");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  const items = Array.from(document.querySelectorAll(".gallery-item img"));
  if (items.length === 0) return;

  let indiceCorrente = 0;

  const mostraFoto = (indice) => {
    // Ciclo continuo: dopo l'ultima foto si torna alla prima e viceversa
    indiceCorrente = (indice + items.length) % items.length;
    const img = items[indiceCorrente];
    const figure = img.closest("figure");
    const caption = figure ? figure.querySelector("figcaption") : null;

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption ? caption.textContent : img.alt;
  };

  const apri = (indice) => {
    mostraFoto(indice);
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; // Blocca lo scorrimento sotto
  };

  const chiudi = () => {
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  items.forEach((img, index) => {
    img.addEventListener("click", () => apri(index));
  });

  closeBtn.addEventListener("click", chiudi);
  backdrop.addEventListener("click", chiudi);
  prevBtn.addEventListener("click", () => mostraFoto(indiceCorrente - 1));
  nextBtn.addEventListener("click", () => mostraFoto(indiceCorrente + 1));

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") chiudi();
    if (e.key === "ArrowLeft") mostraFoto(indiceCorrente - 1);
    if (e.key === "ArrowRight") mostraFoto(indiceCorrente + 1);
  });
}
