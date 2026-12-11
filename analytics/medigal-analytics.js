/* Medigal · Misurazione GA4 dei percorsi di contatto, con consenso preventivo.
 * Attiva solo con l'ID G- verificato nello stream Web dedicato.
 * Il codice React compilato rimane invariato.
 */
(function () {
  "use strict";

  const meta = document.querySelector('meta[name="medigal-ga4-measurement-id"]');
  const measurementId = (meta && meta.content ? meta.content : "").trim();
  if (!/^G-[A-Z0-9]{6,}$/.test(measurementId)) {
    // Senza uno stream verificato, nessun invio dati e nessun caricamento del tag.
    return;
  }

  const STORE_KEY = "medigal_analytics_consent_v1";
  const consentDefaults = Object.freeze({
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  function readChoice() {
    try {
      const choice = window.localStorage.getItem(STORE_KEY);
      return choice === "granted" || choice === "denied" ? choice : null;
    } catch (_) {
      return null;
    }
  }

  function saveChoice(choice) {
    try { window.localStorage.setItem(STORE_KEY, choice); } catch (_) {}
  }

  let choice = readChoice();
  let preferencesOpen = false;
  let tagInitialized = false;
  let formStarted = false;
  let lastPath = location.pathname;
  let ultimoFiltro = new URLSearchParams(location.search).get("categoria") || "tutti";

  // Solo indicatori aggregati: nessun testo del modulo, numero, email,
  // nome di dispositivo, indirizzo URL o identificativo di terapia.
  function areaSito() {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    if (path === "/") return "pagina_iniziale";
    if (path === "/prodotti") return "catalogo";
    if (/^\/prodotti\/[^/]+$/.test(path)) return "scheda_dispositivo";
    if (path === "/contatti") return "contatti";
    if (path === "/faq") return "domande_frequenti";
    return "altre_pagine";
  }

  function posizionePulsante(element) {
    if (element.closest("header")) return "intestazione";
    if (element.closest("footer")) return "pie_di_pagina";
    if (element.closest('[aria-label="Contattaci su WhatsApp"]')) return "pulsante_fisso";
    return "contenuto";
  }

  // Solo percorsi generici: mai nomi di dispositivi, query string o titoli dinamici.
  function paginaSicura() {
    const area = areaSito();
    const pagine = {
      pagina_iniziale: ["/", "Pagina iniziale"],
      catalogo: ["/prodotti", "Catalogo"],
      scheda_dispositivo: ["/prodotti/scheda", "Scheda dispositivo"],
      contatti: ["/contatti", "Contatti"],
      domande_frequenti: ["/faq", "Domande frequenti"]
    };
    const altrePagine = {
      "/come-funziona": "Come funziona",
      "/consegna-assistenza": "Consegna e assistenza",
      "/chi-siamo": "Chi siamo",
      "/noleggio-elettromedicali-lecce": "Servizi a Lecce",
      "/privacy": "Privacy e cookie"
    };
    const path = location.pathname.endsWith("/") && location.pathname !== "/"
      ? location.pathname.slice(0, -1) : location.pathname;
    const result = pagine[area] || [
      Object.hasOwn(altrePagine, path) ? path : "/altre-pagine",
      altrePagine[path] || "Altre pagine"
    ];
    return { page_location: location.origin + result[0], page_title: result[1] + " | Medigal" };
  }

  function send(name, properties) {
    if (choice !== "granted" || !tagInitialized || typeof window.gtag !== "function") return;
    window.gtag("event", name, Object.assign({
      send_to: measurementId,
      area_sito: areaSito()
    }, paginaSicura(), properties || {}));
  }

  function inviaPagina() {
    send("page_view"); // Nome tecnico standard Google, etichetta italiana nella dashboard.
  }

  function loadTag() {
    if (tagInitialized || choice !== "granted") return;
    // Modalità base: non caricare gli script Google prima dell'accettazione.
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () { window.dataLayer.push(arguments); };
    }
    window.gtag("consent", "default", consentDefaults);
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    const pagina = paginaSicura();
    window.gtag("set", pagina);
    window.gtag("config", measurementId, {
      ...pagina,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    tagInitialized = true;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
    document.head.appendChild(script);
    inviaPagina();
    if (areaSito() === "scheda_dispositivo") {
      send("visita_scheda_dispositivo");
    }
  }

  function clearAnalyticsCookies() {
    // Rimuovere solo i cookie GA del sito, senza toccare quelli applicativi.
    const host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (item) {
      const name = item.split("=")[0].trim();
      if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) return;
      const expired = name + "=; Max-Age=0; Path=/; SameSite=Lax";
      document.cookie = expired;
      document.cookie = expired + "; Domain=" + host;
      document.cookie = expired + "; Domain=." + host;
    });
  }

  function choose(next) {
    const hadConsent = choice === "granted";
    preferencesOpen = false;
    choice = next;
    saveChoice(next);
    if (next === "granted") {
      loadTag();
    } else if (hadConsent) {
      // Alla revoca negare i permessi, eliminare i cookie e ricaricare la pagina.
      if (typeof window.gtag === "function") {
        window.gtag("consent", "update", consentDefaults);
      }
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    refreshBanner();
  }

  let banner, manageButton;
  function refreshBanner() {
    if (!banner || !manageButton) return;
    banner.hidden = choice !== null && !preferencesOpen;
    manageButton.hidden = choice === null || preferencesOpen;
  }

  function showPreferences() {
    preferencesOpen = true; // Non modificare la scelta salvata finché l'utente non conferma.
    refreshBanner();
    const reject = banner.querySelector('[data-medigal-choice="denied"]');
    if (reject) reject.focus();
  }

  function mountBanner() {
    const container = document.createElement("div");
    container.id = "medigal-analytics-consent";
    container.innerHTML =
      '<section class="mg-consent-banner" role="dialog" aria-modal="false" aria-labelledby="mg-consent-title" aria-describedby="mg-consent-desc">' +
      '<div class="mg-consent-copy"><strong id="mg-consent-title">Privacy e statistiche</strong>' +
      '<p id="mg-consent-desc">Possiamo usare Google Analytics 4 per capire quali pagine sono più utili e migliorare il sito? ' +
      'Il tracciamento è facoltativo: se rifiuti, non carichiamo Analytics. Nessuna pubblicità personalizzata. ' +
      '<a href="/privacy">Privacy</a> · <a href="/analytics/informativa-analytics.html">Dettagli su Google Analytics</a>.</p></div>' +
      '<div class="mg-consent-actions">' +
      '<button type="button" class="mg-consent-button" data-medigal-choice="denied">Rifiuta</button>' +
      '<button type="button" class="mg-consent-button mg-consent-accept" data-medigal-choice="granted">Accetta</button>' +
      '</div></section>' +
      '<button type="button" class="mg-consent-manage" aria-label="Modifica preferenze cookie">Cookie</button>';
    document.body.appendChild(container);
    banner = container.querySelector(".mg-consent-banner");
    manageButton = container.querySelector(".mg-consent-manage");
    container.addEventListener("click", function (event) {
      const button = event.target.closest("button");
      if (!button) return;
      if (button === manageButton) { showPreferences(); return; }
      const selected = button.getAttribute("data-medigal-choice");
      if (selected === "granted" || selected === "denied") choose(selected);
    });
    refreshBanner();
  }

  function trackClick(event) {
    if (!(event.target instanceof Element)) return;
    if (areaSito() === "domande_frequenti") {
      // Conta l'apertura di una risposta, non la chiusura. Nessun testo FAQ.
      const domanda = event.target.closest('button[aria-controls][data-state="closed"]');
      if (domanda && domanda.getAttribute("aria-expanded") === "false") {
        send("apertura_domanda_frequente");
      }
    }
    const link = event.target.closest("a[href]");
    if (!link) return;
    const raw = link.getAttribute("href") || "";
    const category = { area_sito: areaSito(), posizione_pulsante: posizionePulsante(link) };
    if (/^tel:/i.test(raw)) {
      send("clic_numero_telefono", category);
      return;
    }
    if (/^mailto:/i.test(raw)) {
      send("clic_email", category);
      return;
    }
    let url;
    try { url = new URL(raw, location.href); } catch (_) { return; }
    if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") {
      send("clic_whatsapp", category);
      return;
    }
    // Non includere nome prodotto, query string o URL nell'evento.
    if (url.origin === location.origin && url.pathname === "/contatti" &&
        /richiedi preventivo/i.test(link.textContent || "")) {
      send("clic_richiesta_preventivo", category);
    }
  }

  function trackFormStart(event) {
    if (!(event.target instanceof Element) || formStarted || areaSito() !== "contatti") return;
    if (!event.target.matches("input,textarea,select") || !event.target.closest("form")) return;
    formStarted = true;
    send("inizio_modulo_preventivo");
  }

  // Il modulo apre WhatsApp con testo precompilato: misurare soltanto il passaggio.
  // Non significa messaggio inviato né contatto commerciale ricevuto.
  const nativeOpen = window.open;
  window.open = function () {
    const result = nativeOpen.apply(window, arguments);
    try {
      const destination = new URL(String(arguments[0]), location.href);
      if (result && areaSito() === "contatti" && destination.hostname === "wa.me" &&
          destination.searchParams.has("text")) {
        send("passaggio_whatsapp_preventivo", { canale_contatto: "whatsapp" });
      }
    } catch (_) {}
    return result;
  };

  function onRouteChange() {
    const nuovoFiltro = new URLSearchParams(location.search).get("categoria") || "tutti";
    if (location.pathname === "/prodotti" && nuovoFiltro !== ultimoFiltro) {
      // Si registra l'uso del filtro, mai il nome della terapia o del prodotto.
      send("selezione_filtro_catalogo", {
        tipo_filtro: nuovoFiltro === "tutti" ? "tutti" : "categoria"
      });
    }
    ultimoFiltro = nuovoFiltro;
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    formStarted = false;
    if (choice === "granted" && tagInitialized) {
      const pagina = paginaSicura();
      window.gtag("set", pagina);
      window.gtag("config", measurementId, { ...pagina, update: true, send_page_view: false });
      inviaPagina();
    }
    if (areaSito() === "scheda_dispositivo") send("visita_scheda_dispositivo");
  }

  ["pushState", "replaceState"].forEach(function (method) {
    const original = history[method];
    history[method] = function () {
      const result = original.apply(this, arguments);
      queueMicrotask(onRouteChange);
      return result;
    };
  });
  window.addEventListener("popstate", onRouteChange);
  document.addEventListener("click", trackClick, true);
  document.addEventListener("focusin", trackFormStart, true);

  function init() {
    mountBanner();
    if (choice === "granted") loadTag();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
