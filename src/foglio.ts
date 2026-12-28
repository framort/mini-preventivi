// Il documento che riceve il cliente. Restituisce HTML: lo usano la pagina e la stampa.
import { calcola, type Voce } from './calcolo.js';
import { importoRiga, scriviEuro, scriviNumero, scriviQuantita } from './denaro.js';
import { etichettaNumero, VALIDITA_GIORNI, type Preventivo } from './preventivo.js';
import { dataLunga, piuGiorni, pulisci } from './testo.js';
import { IMPRESA } from './dati/esempi.js';
import { perCategoria } from './dati/listino.js';

/** Monogramma dell'impresa inventata: tre file di mattoni sfalsati. */
export const MARCHIO = `<svg viewBox="0 0 48 48" aria-hidden="true" class="marchio"><rect width="48" height="48" rx="10"/><g><path d="M9 12h13v7H9zM25 12h14v7H25zM9 22h6v7H9zM18 22h13v7H18zM34 22h5v7h-5zM9 32h13v7H9z"/><path class="ultimo" d="M25 32h14v7H25z"/></g></svg>`;

export const percento = (v: number) => `${String(v / 100).replace('.', ',')}%`;

function righe(voci: Voce[]) {
  return perCategoria(voci)
    .map(([categoria, del]) => {
      const totale = del.reduce((s, v) => s + importoRiga(v.prezzo, v.quantita), 0);
      return `<tbody><tr class="f-gruppo"><th colspan="4" scope="rowgroup">${pulisci(categoria)}</th><td>${scriviNumero(totale)}</td></tr>${del
        .map(
          (v) => `<tr><td class="f-desc">${pulisci(v.descrizione)}</td><td class="f-q">${scriviQuantita(v.quantita)} <i>${pulisci(v.um)}</i></td><td class="f-pr">${scriviNumero(v.prezzo)}</td><td class="f-iva">${percento(v.iva)}</td><td class="f-imp">${scriviNumero(importoRiga(v.prezzo, v.quantita))}</td></tr>`,
        )
        .join('')}</tbody>`;
    })
    .join('');
}

export function foglio(p: Preventivo): string {
  const t = calcola(p.voci, p.sconto);
  return `<article class="foglio" aria-label="Preventivo ${etichettaNumero(p)}">
<header class="f-testa">
  <div class="f-impresa">${MARCHIO}<div><strong>${IMPRESA.nome}</strong><span>${IMPRESA.mestiere}</span><span>P. IVA ${IMPRESA.partitaIva} (di esempio)</span></div></div>
  <div class="f-numero"><span>Preventivo</span><strong>${etichettaNumero(p)}</strong><span>${dataLunga(p.data)}</span></div>
</header>
<section class="f-a">
  <div><span class="f-voce">Per</span><strong>${pulisci(p.cliente) || '<em>cliente da indicare</em>'}</strong>${p.partitaIva ? `<span>P. IVA ${pulisci(p.partitaIva)}</span>` : ''}</div>
  <div><span class="f-voce">Lavoro</span><strong>${pulisci(p.oggetto) || '<em>da descrivere</em>'}</strong></div>
</section>
${
  p.voci.length
    ? `<table class="f-tabella"><thead><tr><th scope="col" class="f-desc">Descrizione</th><th scope="col" class="f-q">Quantità</th><th scope="col" class="f-pr">Prezzo</th><th scope="col" class="f-iva">IVA</th><th scope="col" class="f-imp">Importo €</th></tr></thead>${righe(p.voci)}</table>`
    : '<p class="f-vuoto">Nessuna voce. Parti da un lavoro pronto o aggiungine una dal listino.</p>'
}
<section class="f-conti">
  <div class="f-patti">
    ${p.note ? `<p class="f-note">${pulisci(p.note)}</p>` : ''}
    <dl>
      <div><dt>Validità</dt><dd>${VALIDITA_GIORNI} giorni, fino al ${dataLunga(piuGiorni(p.data, VALIDITA_GIORNI))}</dd></div>
      ${p.durata ? `<div><dt>Tempi</dt><dd>circa ${p.durata} giorni lavorativi</dd></div>` : ''}
      <div><dt>Pagamento</dt><dd>30% alla conferma, 40% a metà lavori, saldo alla consegna</dd></div>
    </dl>
  </div>
  <table class="f-totali"><tbody>
    <tr><th scope="row">Totale voci</th><td>${scriviEuro(t.parziale)}</td></tr>
    ${t.sconto ? `<tr><th scope="row">Sconto ${percento(p.sconto)}</th><td>${scriviEuro(-t.sconto)}</td></tr>` : ''}
    <tr class="f-imponibile"><th scope="row">Imponibile</th><td>${scriviEuro(t.imponibile)}</td></tr>
    ${t.aliquote.map((a) => `<tr><th scope="row">IVA ${percento(a.aliquota)} <small>su ${scriviNumero(a.imponibile)}</small></th><td>${scriviEuro(a.imposta)}</td></tr>`).join('')}
    <tr class="f-totale"><th scope="row">Totale</th><td>${scriviEuro(t.totale)}</td></tr>
  </tbody></table>
</section>
<section class="f-firme"><div><span>${IMPRESA.nome}</span></div><div><span>Per accettazione</span></div></section>
<footer class="f-piede"><strong>Esempio, non valido come offerta.</strong> Impresa, clienti e prezzi sono inventati; le aliquote IVA sono solo di esempio.</footer>
</article>`;
}
