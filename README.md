# Preventivi edili

**Il preventivo di un’impresa edile, in un minuto.**

## [▶ Provalo nel browser](https://framort.github.io/mini-preventivi/)

[![Un preventivo di un bagno: le voci a sinistra, il foglio che si compila a destra](immagini/preventivo.png)](https://framort.github.io/mini-preventivi/)

Parti da un lavoro pronto, cambia quello che serve e guarda il foglio compilarsi accanto, con i conti giusti al centesimo. Poi stampalo o salvalo in PDF.

> Impresa, clienti, prezzi e aliquote sono **inventati**. Il foglio dice «Esempio, non valido come offerta» e non è un consiglio fiscale.

## Cosa fa

- **Lavori pronti**: un bagno, una tinteggiatura, un muretto, un pavimento.
- **Listino per categorie**, con prezzi e quantità che si cambiano sul posto.
- **Conti esatti**: sconto e IVA divisa per aliquota, senza centesimi persi.
- **Numeri che non si ripetono**, anno per anno.
- **Bozza, inviato, accettato, rifiutato**: quello che è partito non si tocca più, si duplica.
- **Ti ricorda chi richiamare** e quale offerta è scaduta.
- **Stampa A4** curata, anche su più fogli.
- **Resta da te**: quello che scrivi sta nel tuo browser. Niente server, niente cookie.

<p align="center">
<img src="immagini/telefono.png" width="720" alt="Sul telefono: le voci di giorno e il foglio di notte">
</p>

![L’archivio dei preventivi, in modalità notte](immagini/archivio.png)

## Sotto il cofano

TypeScript senza dipendenze. Gli importi sono **centesimi interi** e le quantità millesimi: niente errori dei numeri con la virgola.

| File | Cosa fa |
|---|---|
| [`src/denaro.ts`](src/denaro.ts) | Arrotondamenti, ripartizione dello sconto, lettura dei numeri scritti a mano |
| [`src/calcolo.ts`](src/calcolo.ts) | Totali e IVA per aliquota |
| [`src/preventivo.ts`](src/preventivo.ts) | Numerazione, stati, copie, avvisi |
| [`src/partitaIva.ts`](src/partitaIva.ts) | Cifra di controllo della partita IVA |
| [`src/foglio.ts`](src/foglio.ts) | Il documento, per lo schermo e per la stampa |

## In locale

Serve Node 24 o più recente.

```bash
npm ci
npm test
npm run avvia      # poi apri http://127.0.0.1:4173
```

Immagini e prove a schermo usano un browser senza finestra: servono Chrome o Edge (il percorso si può dare con la variabile `BROWSER`) e `puppeteer-core`, che non è fra le dipendenze del progetto.

```bash
npm i --no-save puppeteer-core
npm run build
npm run immagini   # rifà le immagini di questa pagina e le copertine
npm run prove      # tastiera, movimento ridotto e altre prove a schermo
```

## Licenze

Codice MIT. Caratteri Source Sans 3 e Source Serif 4, licenza OFL (testi in [`pagina/font`](pagina/font)).

Scritto da [Francesco Mortillaro](https://mp-software.org). Vuoi il tuo? [mp-software.org](https://mp-software.org)
