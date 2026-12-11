# Medigal — Dashboard Analytics dedicata

**Progetto:** futura dashboard privata di Medigal, basata sull'architettura e sul modello visuale del progetto GitHub **`giorgiobringiotti-arch/due-noci-analytics`**, ma con dati e indicatori distinti. La dashboard di Casa I Due Noci NON deve essere modificata o ricollegata a Medigal.

**Stato:** dashboard **non ancora costruita né distribuita** e momentaneamente fuori ambito. Il tag GA4 è pubblicato sul sito Medigal dal 11 dicembre 2026 (Property ID `569337043`, Measurement ID `G-H0Q91NS235`), ma manca la conferma degli eventi in Tempo reale e DebugView. Non attivare alcuna dashboard prima della richiesta successiva dell'utente.

## Obiettivo cliente

Rispondere con chiarezza a:
1. Quante persone arrivano sul sito e da quali canali?
2. Quale interesse mostrano per catalogo e schede dei dispositivi?
3. Quanti tap generano i pulsanti preventivo, il numero di telefono, WhatsApp ed email?
4. Quante compilazioni vengono iniziate e quanti tentativi di contatto via WhatsApp sono avviati dal modulo?
5. Quali pagine e canali producono più azioni commerciali?

**Mai chiamare "clienti acquisiti", "chiamate completate", "messaggi ricevuti" o "preventivi approvati" i soli eventi GA4.**

## Layout adattato dalla dashboard Casa I Due Noci

**Desktop e mobile, stessa esperienza premium:** header Medigal, link al sito e badge "Dati Google Analytics"; selettore 7/28/90/365 giorni e date personalizzate; confronto con periodo precedente; KPI in card con variazioni; grafico cronologico interattivo; distribuzione canali; pagine visitate; Paesi; utenti attivi ora e mappa; esportazione CSV; login privato.

### KPI di primo livello (card immediatamente visibili)

| Etichetta dashboard | Fonte reale | Calcolo/lettura | Note |
| --- | --- | --- | --- |
| Utenti | `totalUsers` | Unici nel periodo secondo GA4 | Non sommare i valori giornalieri |
| Sessioni | `sessions` | Numero sessioni | Traffico |
| Visualizzazioni | `screenPageViews` | Pagine viste nel periodo | Solo report `page_view` univoci per navigazione SPA |
| Tap sul numero di telefono | `eventCount` filtrato su `clic_numero_telefono` | Somma delle attivazioni di link `tel:` | Non certifica che la chiamata sia stata effettuata |
| Tap su WhatsApp | `eventCount` filtrato su `clic_whatsapp` | Link WhatsApp diretti | Non comprende l'azione del modulo |
| Passaggi a WhatsApp da preventivo | `eventCount` su `passaggio_whatsapp_preventivo` | Tentativo di apertura WhatsApp dopo modulo validato | Non certifica messaggio inviato |
| Moduli preventivo iniziati | `eventCount` su `inizio_modulo_preventivo` | Primo focus del form | Una volta per visita alla pagina |
| Clic su Richiedi preventivo | `eventCount` su `clic_richiesta_preventivo` | CTA dirette a /contatti | Avvio percorso |

### KPI secondari / approfondimenti

- `visita_scheda_dispositivo`: Schede dispositivo consultate (dato aggregato; niente terapia specifica).
- `selezione_filtro_catalogo`: Interazioni con filtri.
- `clic_email`: Tap su indirizzo email.
- `apertura_domanda_frequente`: FAQ aperte.
- `engagementRate`: Tasso di coinvolgimento.
- `activeUsers` realtime: utenti attivi negli ultimi 30 minuti.
- Canali: `sessionDefaultChannelGroup`; acquisizione senza usare eventi come sessioni.

### Funnel

**Schede consultate → Clic preventivo → Moduli iniziati → Passaggi a WhatsApp.**

Visualizzare quattro **conteggi eventi**, non fingere che siano lo stesso insieme di utenti o una successione obbligata. Se in futuro servirà un vero funnel con tassi di completamento, usare `totalUsers` per evento e/o GA4 Funnel Exploration con segmentazione e regole di sequenza. Non dividere indiscriminatamente il numero di eventi della fase successiva per quelli della precedente, perché lo stesso utente può generare più eventi e ci sono percorsi di ingresso diversi (anche contatti diretti).

## Contratto dati API

Un backend Vercel interroga **soltanto** la proprietà GA4 Medigal con la Google Analytics Data API (mai credenziali Google nel frontend). La query degli eventi utilizza dimensione `eventName` e metrica `eventCount`, con filtro sull'elenco esplicito degli **eventi Medigal**:

```text
clic_numero_telefono
clic_whatsapp
clic_email
clic_richiesta_preventivo
inizio_modulo_preventivo
passaggio_whatsapp_preventivo
visita_scheda_dispositivo
selezione_filtro_catalogo
apertura_domanda_frequente
```

Per ogni evento assente nel periodo mostrare **0 solo quando il report GA4 è stato letto validamente**; se il collegamento o le credenziali non sono disponibili, mostrare **Dato non disponibile**, mai dati fittizi.

Sono necessarie variabili Vercel dedicate (`GA4_PROPERTY_ID`, `GA4_SERVICE_ACCOUNT_JSON`, `DASHBOARD_PASSWORD`, `DASHBOARD_SESSION_SECRET`). Devono essere nuove e specifiche di Medigal, non copiate da Casa I Due Noci. Solo accesso autenticato, cookie sessione HttpOnly/Secure, niente API Analytics da browser, `noindex`, CSP e `Cache-Control: no-store`.

## Passaggi prima del rilascio

- [x] Verifica precedente della proprietà e dello stream Medigal: `569337043` / `G-H0Q91NS235`; verificare nuovamente in Admin prima del rilascio.
- [ ] Attivazione degli eventi in Production dopo QA di consenso e navigazione.
- [ ] Verifica ricezione in DebugView e Realtime di **Medigal**, inclusi tap `tel:` reali da iPhone.
- [ ] Creazione dashboard separata con stessa struttura visiva Casa I Due Noci, personalizzata per Medigal e ospitata su progetto Vercel indipendente.
- [ ] Creazione credenziali e password server dedicate; nessuna chiave nel repository.
- [ ] Test cross-device, accessi, CSV, periodi, assenza dati e rifiuto cookie.
- [ ] Consegna al cliente solo dopo i primi dati validati.

## Fonti Google (consultate 11 dicembre 2026)

- GA4 Data API, report: https://developers.google.com/analytics/devguides/reporting/data/v1/basics
- GA4 eventi: https://developers.google.com/analytics/devguides/collection/ga4/events
- GA4 configurazione: https://developers.google.com/analytics/devguides/collection/ga4/reference/config
- GA4 pagine SPA: https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications
