# Medigal — piano di misurazione GA4 (in italiano)

**Stato: predisposto, NON attivo in Production.** Il branch `feature/ga4-consent-business-events` contiene la configurazione; nel file `index.html` il campo `medigal-ga4-measurement-id` è deliberatamente vuoto perché il vero Measurement ID `G-...` di Medigal non è stato verificato. Nessun identificativo di altri clienti può essere riutilizzato.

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
| `clic_contatto` | Clic sui contatti | Clic diretto su telefono, WhatsApp o email | `canale_contatto`, `area_sito`, `posizione_pulsante` | Interesse per canale |
| `apertura_domanda_frequente` | Risposte FAQ aperte | Apertura di una risposta nella pagina FAQ; non conta le chiusure | `area_sito` | Interesse per chiarimenti (senza testo della domanda) |

**Nomi dei parametri:** `area_sito`, `posizione_pulsante`, `canale_contatto`, `tipo_filtro`. I valori di canale sono `telefono`, `email` e `whatsapp`; quelli di posizione sono `intestazione`, `pie_di_pagina`, `pulsante_fisso` e `contenuto`. Non vengono passati numeri telefonici, indirizzi email o testi dei messaggi.

**Eventi automatici Google:** `page_view`, `session_start` e gli altri eventi tecnici di Google mantengono per obbligo i loro nomi standard; la dashboard ne presenta le etichette in italiano. Non creare un secondo evento personalizzato per conteggiare le stesse visualizzazioni. `generate_lead` non viene inviato perché manca una conferma effettiva di ricezione del contatto.

## 3. Indicatori della futura dashboard

- Visite e utenti; provenienza del traffico, coinvolgimento e pagine consultate: da GA4 standard.
- Schede dispositivo consultate.
- Clic Richiedi preventivo, moduli iniziati, passaggi a WhatsApp dal preventivo.
- Clic di contatto per canale (telefono / WhatsApp / email) e per punto del sito.
- Utilizzo del filtro del catalogo e apertura di risposte FAQ.
- Andamento temporale e confronto dei periodi. Nessun "preventivo ricevuto", "chiamata completata" o "noleggio concluso" finché non esiste una fonte che confermi tali fatti.

In fase di reportistica, confrontare utenti o sessioni con la **stessa unità di misura** quando si calcolano i tassi; non presentare una somma di eventi come numero certo di persone o di clienti acquisiti.

## 4. Privacy e consenso (Italia / UE)

- In assenza di Measurement ID verificato, l'integrazione non si avvia e **non carica Google Analytics**.
- Con ID valido, la raccolta analytics è opt-in: il tag Google non viene scaricato prima del consenso, e dopo il rifiuto resta disattivato.
- Sono negati `ad_storage`, `ad_user_data`, `ad_personalization`; nessuna personalizzazione pubblicitaria. Il consenso analytics può essere modificato tramite il pulsante Cookie.
- Il codice non copia in eventi GA4 nomi, telefoni, email, città, campi del form, contenuto WhatsApp, nomi/slugs dei dispositivi, categorie terapeutiche o testo delle FAQ.
- **Verifica ulteriore richiesta:** il tracciamento automatico delle pagine da parte di Google può includere `page_location` e il titolo, tra cui URL con `?prodotto=` o slug. È necessario rivedere e, se necessario, minimizzare questi valori prima dell'attivazione, specialmente per un sito relativo a prodotti sanitari.
- L'informativa privacy/cookie esistente deve essere aggiornata per descrivere esattamente il fornitore Analytics, finalità, durata, modalità di rifiuto/revoca e trattamento dei dati. La presenza di questa bozza non sostituisce una verifica di conformità.

## 5. Come completare l'attivazione — blocchi obbligatori

1. Identificare e verificare **l'account Analytics corretto**, Property ID numerico e Measurement ID `G-...` dello stream **Medigal Web** per `https://www.medigal.it`. Evitare duplicazioni.
2. Aggiornare l'informativa e validare il meccanismo di consenso su Italia/UE; esaminare cosa Google raccoglie automaticamente negli URL.
3. Inserire **solo** l'ID verificato nel meta `medigal-ga4-measurement-id` nel branch. Mai caricare password, token o JSON di account di servizio nel repository.
4. Verificare che **Misurazione avanzata > Visualizzazioni di pagina** rilevi i cambi di pagina basati sulla cronologia (React SPA), senza un secondo tracciamento manuale `page_view`. Se si attiva una strategia manuale, disabilitare quella automatica prima. Verificare anche la configurazione delle interazioni con i moduli per evitare interpretazioni sbagliate di `form_submit`.
5. Controllare in browser reali i casi: senza consenso, rifiuto, accettazione, preferenze, revoca, navigazione React, filtri, FAQ, contatti e modulo, verificando le richieste di rete, l'assenza di doppioni e l'assenza di dati personali.
6. Verificare gli eventi in DebugView e nei report in tempo reale della **sola proprietà Medigal**. Valutare dimensioni personalizzate per i parametri sopra e definire eventuali eventi chiave come **passaggi verso il contatto**, non lead confermati.
7. Solo dopo l'esito positivo: approvare e unire la pull request; verificare il deployment sul sito in Production.

**Verifiche logiche (11 dicembre 2026): 23 controlli su 23 superati** nell'ambiente simulato sul codice effettivo del branch. I casi includono ID mancante/errato, consenso, rifiuto, riapertura preferenze, revoca, tutti i sette eventi, filtri ripetuti, assenza di testo del modulo e dati del prodotto nei nuovi eventi. Non costituiscono conferma browser end-to-end né ricezione dati in GA4.

## 6. Fonti ufficiali (consultate 11 dicembre 2026)

- Google Analytics, regole dei nomi eventi: https://support.google.com/analytics/answer/13316687?hl=it
- Google Analytics, eventi automatici e personalizzati: https://support.google.com/analytics/answer/9322688?hl=it
- Google Analytics, misurare React e altre SPA: https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications?hl=it
- Google, consenso dei tag: https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- Garante per la protezione dei dati personali, FAQ cookie: https://www.garanteprivacy.it/faq/cookie
