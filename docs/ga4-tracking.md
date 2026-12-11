# Medigal — piano di misurazione GA4 (in italiano)

**Stato al 11 dicembre 2026: TAG PUBBLICATO IN PRODUCTION.** Proprietà Medigal – Sito Web: Property ID `569337043`; stream Medigal Web: Measurement ID `G-H0Q91NS235` (H seguita dal numero zero). Il sito `https://www.medigal.it` serve il file `analytics/medigal-analytics.js` e l’informativa dedicata; Vercel ha pubblicato dal commit `c1bdb4a650cd7dce92dc300c7cd29110ced820c5`. **Ricezione eventi in GA4 Tempo reale/DebugView ancora NON VERIFICATA**, perché l’accesso Admin e il report della proprietà non sono accessibili in questa chat. Il consenso è obbligatorio per la raccolta: senza accettazione non vengono inviati eventi.

## 1. Obiettivi aziendali

Medigal noleggia apparecchiature elettromedicali. Il sito presenta il catalogo con filtri, le schede dei dispositivi, informazioni su consegna/assistenza, domande frequenti e canali di contatto. Il modulo preventivo, dopo la validazione dei campi, **apre WhatsApp con un messaggio precompilato**; non invia autonomamente una richiesta a un archivio, né può confermare che il messaggio venga effettivamente inviato.

Il percorso da misurare è:

1. Visite e pagine consultate (eventi automatici GA4, presentati in italiano nella dashboard).
2. Interesse per le schede dei dispositivi e utilizzo del catalogo.
3. Clic sulla richiesta di preventivo.
4. Inizio compilazione del modulo.
5. Passaggio dal modulo a WhatsApp (intenzione, **non** contatto ricevuto).
6. Altri clic di contatto (telefonata, email, WhatsApp).

## 2. Eventi personalizzati, tutti in italiano

| Evento inviato a GA4 | Etichetta dashboard | Attivazione | Parametri | Significato commerciale |
| --- | --- | --- | --- | --- |
| `visita_scheda_dispositivo` | Schede dispositivo consultate | Apertura di una pagina /prodotti/...; visita iniziale se l'utente ha già acconsentito | `area_sito` | Interesse generale ai dispositivi |
| `selezione_filtro_catalogo` | Filtri utilizzati | Cambio del filtro categoria del catalogo /prodotti | `tipo_filtro` = `tutti` o `categoria`; `area_sito` | Esplorazione del catalogo, senza rivelare la terapia |
| `clic_richiesta_preventivo` | Clic Richiedi preventivo | Clic su una CTA Richiedi preventivo che porta a /contatti | `area_sito`, `posizione_pulsante` | Interesse a un preventivo |
| `inizio_modulo_preventivo` | Moduli iniziati | Primo ingresso in un campo del modulo /contatti, una volta per visita alla pagina | `area_sito` | Intenzione di compilare |
| `passaggio_whatsapp_preventivo` | Passaggi a WhatsApp dal preventivo | Il form valido apre la finestra WhatsApp con messaggio preparato, se non bloccata dal browser | `canale_contatto` = `whatsapp`, `area_sito` | **Tentativo di contatto, non messaggio inviato né lead confermato** |
| `clic_numero_telefono` | Tap sul numero di telefono | Clic su link `tel:` in qualunque sezione del sito | `area_sito`, `posizione_pulsante` | **Tentativo di chiamata, NON chiamata completata** |
| `clic_whatsapp` | Tap su WhatsApp | Clic sui link diretti `wa.me` | `area_sito`, `posizione_pulsante` | Apertura del canale WhatsApp (NON messaggio inviato) |
| `clic_email` | Tap sull'email | Clic su link `mailto:` | `area_sito`, `posizione_pulsante` | Apertura del canale email (NON invio confermato) |
| `apertura_domanda_frequente` | Risposte FAQ aperte | Apertura di una risposta nella pagina FAQ; non conta le chiusure | `area_sito` | Interesse per chiarimenti (senza testo della domanda) |

**Nomi dei parametri:** `area_sito`, `posizione_pulsante`, `canale_contatto`, `tipo_filtro`. `canale_contatto=whatsapp` è usato nel passaggio dal modulo; per i tap diretti il canale è già nel nome evento. I valori di posizione sono `intestazione`, `pie_di_pagina`, `pulsante_fisso` e `contenuto`. Non vengono passati numeri telefonici, indirizzi email o testi dei messaggi.

**Eventi Google:** `page_view`, `session_start` e gli altri eventi tecnici conservano i nomi standard. In questa versione `page_view` è emesso **manualmente** su ingresso e cambio pagina reale (non per un semplice filtro del catalogo) con `page_location` e `page_title` generici e privi di URL dispositivo/query string. È **obbligatorio disattivare la raccolta automatica delle visualizzazioni tramite history events** nella configurazione dello stream GA4 prima di andare live, altrimenti si rischiano conteggi doppi. Verificare anche la misurazione avanzata di moduli e click esterni. `generate_lead` non è emesso: non abbiamo una conferma di ricezione di preventivo o messaggio.

## 3. Indicatori della futura dashboard

- Visite e utenti; provenienza del traffico, coinvolgimento e pagine consultate: da GA4 standard.
- Schede dispositivo consultate.
- Clic Richiedi preventivo, moduli iniziati, passaggi a WhatsApp dal preventivo.
- **Tap sul numero di telefono** (KPI autonomo), clic su WhatsApp ed email e loro posizione sul sito.
- Utilizzo del filtro del catalogo e apertura di risposte FAQ.
- Andamento temporale e confronto dei periodi. Nessun "preventivo ricevuto", "chiamata completata" o "noleggio concluso" finché non esiste una fonte che confermi tali fatti.

In fase di reportistica, confrontare utenti o sessioni con la **stessa unità di misura** quando si calcolano i tassi; non presentare una somma di eventi come numero certo di persone o di clienti acquisiti.

## 4. Privacy e consenso (Italia / UE)

- In assenza di Measurement ID verificato, l'integrazione non si avvia e **non carica Google Analytics**.
- Con ID valido, la raccolta analytics è opt-in: il tag Google non viene scaricato prima del consenso, e dopo il rifiuto resta disattivato.
- Sono negati `ad_storage`, `ad_user_data`, `ad_personalization`; nessuna personalizzazione pubblicitaria. Il consenso analytics può essere modificato tramite il pulsante Cookie.
- Il codice non copia in eventi GA4 nomi, telefoni, email, città, campi del form, contenuto WhatsApp, nomi/slugs dei dispositivi, categorie terapeutiche o testo delle FAQ.
- **Minimizzazione implementata nel tag custom:** i report `page_view` utilizzano URL e titoli generici (es. `/prodotti/scheda`, mai slug o `?prodotto=`). Resta da controllare quali informazioni siano raccolte dagli altri eventi automatici della misurazione avanzata e dai tag eventualmente già presenti su Production.
- L'informativa privacy/cookie esistente deve essere aggiornata per descrivere esattamente il fornitore Analytics, finalità, durata, modalità di rifiuto/revoca e trattamento dei dati. La presenza di questa bozza non sostituisce una verifica di conformità.

## 5. Come completare l'attivazione — blocchi obbligatori

1. **Completato nella configurazione precedente:** proprietà `569337043`, stream Web `G-H0Q91NS235`, sito `https://www.medigal.it`. Evitare duplicazioni. Prima dell'attivazione, confermare che siano ancora quelli attivi in GA4.
2. Aggiornare l'informativa e validare il meccanismo di consenso su Italia/UE; esaminare cosa Google raccoglie automaticamente negli URL.
3. **Completato nel branch di anteprima:** inserito nel meta `medigal-ga4-measurement-id` l'ID verificato `G-H0Q91NS235`. Non inserire password, token o JSON di account di servizio nel repository.
4. **Disabilitare la misurazione automatica delle visualizzazioni su cambi di cronologia (e l’eventuale `page_view` automatico)** in GA4 perché il codice implementa già visualizzazioni manuali anonime della SPA. Controllare anche eventi di modulo, click esterni e scorrimento. Con Tag Assistant/DebugView confermare esattamente un evento `page_view` per schermata reale senza slug o query.
5. Controllare in browser reali i casi: senza consenso, rifiuto, accettazione, preferenze, revoca, navigazione React, filtri, FAQ, contatti e modulo, verificando le richieste di rete, l'assenza di doppioni e l'assenza di dati personali.
6. Verificare gli eventi in DebugView e nei report in tempo reale della **sola proprietà Medigal**. Valutare dimensioni personalizzate per i parametri sopra e definire eventuali eventi chiave come **passaggi verso il contatto**, non lead confermati.
7. **Rilasciato:** pull request #2 unita, Vercel Production `READY`, HTML e asset Analytics rispondono con status HTTP 200 sul dominio ufficiale. Ancora da fare: verificare la ricezione reale in GA4 con sessione che abbia acconsentito; eseguire il controllo di duplicazione degli eventi pagina in Admin.

**Verifiche logiche aggiornate (11 dicembre 2026): 26 controlli su 26 superati** nell'ambiente browser simulato sul file JavaScript effettivo del branch. I casi coprono ID assente/errato, consenso, rifiuto e revoca; eventi autonomi telefono/WhatsApp/email; pagine SPA e filtri senza doppi conteggi; apertura FAQ, modulo e handoff WhatsApp; `page_location` e `page_title` generici senza query o slug; assenza di dati del modulo e prodotto nei nuovi eventi. Non sono test end-to-end su dispositivi né confermano ricezione GA4.

## 6. Fonti ufficiali (consultate 11 dicembre 2026)

- Google Analytics, regole dei nomi eventi: https://support.google.com/analytics/answer/13316687?hl=it
- Google Analytics, eventi automatici e personalizzati: https://support.google.com/analytics/answer/9322688?hl=it
- Google Analytics, misurare React e altre SPA: https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications?hl=it
- Google, consenso dei tag: https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- Garante per la protezione dei dati personali, FAQ cookie: https://www.garanteprivacy.it/faq/cookie


## Aggiornamento del tracciamento — 11 dicembre 2026

Il tracciamento del tap sul numero di telefono è stato separato in `clic_numero_telefono`. I link diretti WhatsApp ed email inviano rispettivamente `clic_whatsapp` e `clic_email`: così i contatori della dashboard sono leggibili senza dover registrare dimensioni personalizzate aggiuntive. La visualizzazione pagina gestita dal codice è resa generica per non trasmettere il dispositivo consultato. Nuova verifica end-to-end con configurazione GA4 reale ancora necessaria prima del rilascio.


## Stato post-deployment — 11 dicembre 2026

- **Verificato direttamente:** `https://www.medigal.it/` include il meta `G-H0Q91NS235`, il file JS GA4 e lo stile del consenso; gli URL `/analytics/medigal-analytics.js`, `/analytics/medigal-consent.css` e `/analytics/informativa-analytics.html` rispondono 200.
- **Non verificabile da questa chat:** arrivo degli hit su GA4 Tempo reale, impostazioni Enhanced Measurement dello stream, eventuali filtri dati e il comportamento reale su iOS/Android dopo l'accettazione. Non affermare che le conversioni siano state ricevute fino a tale conferma.
- **Configurazione importante:** lo stream è stato creato con misurazione avanzata attiva, ma il codice esegue `page_view` manuale con URL generici; Google documenta che il rilevamento History degli eventi di pagina potrebbe inviare ulteriori `page_view` indipendentemente da `send_page_view: false`. **Disattivare 'Modifiche alle pagine basate su eventi della cronologia del browser' nell'Admin GA4** e verificare esattamente un `page_view` per navigazione.
- **Verifica rapida:** aprire da Safari `https://www.medigal.it`, accettare le statistiche, visitare 2 pagine, cliccare il numero (annullare la chiamata), leggere nella proprietà `569337043` la scheda **Conteggio eventi per nome evento** nel report **Tempo reale**: attesi `page_view` e `clic_numero_telefono`. I report standard possono richiedere più tempo.
