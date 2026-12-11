# Medigal — GA4 tracciamenti e consenso (bozza non attiva)

**Stato:** implementazione predisposta nel branch feature/ga4-consent-business-events. L'attivazione dipende da un Measurement ID **verificato** (non copiare quello di Casa I Due Noci). In `index.html`, il meta `medigal-ga4-measurement-id` resta deliberatamente vuoto fino alla verifica della proprietà Medigal.

## Architettura
- Sito esistente: bundle statico React Router; il sorgente TSX non è incluso in questo repository.
- File di monitoraggio: `analytics/medigal-analytics.js`; stile `analytics/medigal-consent.css`.
- Tag Google **non scaricato**, nessuna chiamata GA4 prima di consenso esplicito (Google Basic Consent Mode v2).
- `analytics_storage` attivato solo su consenso; `ad_storage`, `ad_user_data` e `ad_personalization` sempre negati.
- Google Signals e ad personalization disattivati. Nessun input personale, testo della richiesta, email, numero di telefono, slug prodotto, URL, query string o dettaglio sanitario aggiunto agli eventi custom.
- Consent choice salvata localmente; pulsante Cookie per revisione e revoca. Revoca rimuove i cookie GA accessibili e ricarica la pagina per non eseguire più il tag.
- Per le page view iniziali e i cambi pagina SPA si utilizza l'**enhanced measurement nativo di GA4**: **non** inviare page_view manuali in aggiunta. Verificare che "Page changes based on browser history events" sia abilitato nello stream Web GA4.

## Eventi di business

| Evento | Trigger | Cosa significa | Parametri |
| --- | --- | --- | --- |
| `contact_click` | Tap su tel:, mailto: o link wa.me | Intenzione di contatto, NON conferma | `channel` phone/email/whatsapp; `page_type`, `placement` |
| `quote_cta_click` | Tap sul link "Richiedi Preventivo" verso /contatti | Avvio percorso preventivo | `page_type`, `placement` |
| `quote_form_start` | Primo focus su un campo del form in /contatti | Form iniziato | `page_type` |
| `quote_form_handoff` | Il form valido apre il messaggio precompilato in WhatsApp tramite window.open | Handoff verso WhatsApp, **NON** messaggio inviato o lead acquisito | `channel=whatsapp`, `page_type` |
| `product_detail_view` | Apertura di una scheda da /prodotti/<slug> | Interesse aggregato a schede prodotto (senza identificare il prodotto) | `page_type=product_detail` |

La pagina, l'URL e il titolo possono essere comunque inclusi nei **page_view automatici GA4**: controllare il rischio di dati sensibili o parametri nella URL prima dell'attivazione. Evitare di aggiungere informazioni sanitarie e PII nel sito, negli URL e in GA4. Non marcare `contact_click` come un lead certo. Se si decide di usare `quote_form_handoff` come evento chiave, etichettarlo come **intenzione/preventivo avviato** e non "richiesta ricevuta".

## Attivazione (bloccata fino a QA)
1. Verificare con accesso Analytics Admin **account, proprietà e stream Medigal**, unicità e Measurement ID `G-...` di `https://www.medigal.it`. NON utilizzare l'ID di Casa I Due Noci.
2. Aggiornare in `index.html` il meta con il **vero** ID Medigal e il testo dell'informativa privacy/cookie esistente, includendo finalità, fornitori, durata e modalità di revoca. Verificare la soluzione con il responsabile privacy prima del rilascio.
3. Controllare che la misurazione avanzata sia attiva, in particolare `page_view` con history changes. Verificare che non vi siano tag GA4 duplicati installati da Vercel o dall'hosting.
4. QA web, iPhone Safari e Android Chrome: Rifiuta => nessun download di gtag.js e nessuna richiesta verso Google Analytics; Accetta => solo stream Medigal; navigazione SPA => un page_view per schermata; contatti e form => eventi secondo matrice; revoca => nessuna raccolta dopo reload.
5. Con Tag Assistant/DebugView e report Realtime confermare destinazione e payload senza PII; solo allora fondere e distribuire.
6. Dopo l'attivazione creare nel pannello GA4 eventuali **eventi chiave** e le definizioni personalizzate (channel, page_type, placement) se necessarie alla dashboard. Non è stato fatto alcun cambio GA4 Admin.

## Documentazione ufficiale
- GA4 event API: https://developers.google.com/analytics/devguides/collection/ga4/events
- GA4 SPA: https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications
- Pageview / Enhanced Measurement: https://developers.google.com/analytics/devguides/collection/ga4/views
- Basic Consent Mode v2: https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- Privacy GA4: https://developers.google.com/tag-platform/security/guides/privacy
- Garante privacy, cookie: https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876

## Verifiche locali della logica (11 dicembre 2026)

Test eseguiti con ambiente browser simulato sul file reale del branch: nessun caricamento Google senza ID, nessun caricamento prima del consenso, rifiuto senza rete, apertura e salvataggio preferenze, caricamento tag una sola volta dopo consenso, evento clic telefono, inizio modulo, handoff WhatsApp senza testo o telefono, revoca con aggiornamento del consenso e ricarica. **Esito: 9/9 controlli logici superati.** Non equivalgono a test end-to-end su Safari/Chrome né a conferma della ricezione in GA4.
