// La pagina: tiene l'archivio, disegna le tre viste e traduce i tocchi.
import { calcola, type Voce } from '../calcolo.js';
import { importoRiga, leggiNumero, scriviEuro, scriviNumero, scriviQuantita } from '../denaro.js';
import { foglio, percento } from '../foglio.js';
import { daTesto } from '../memoria.js';
import { controllaPartitaIva } from '../partitaIva.js';
import {
  avviso, cambiaStato, crea, duplica, etichettaNumero, modificabile,
  type Archivio, type Preventivo, type Stato,
} from '../preventivo.js';
import { dataBreve, dataLunga, pulisci } from '../testo.js';
import { archivioDiEsempio, OGGI } from '../dati/esempi.js';
import { LAVORI, vociDiLavoro } from '../dati/lavori.js';
import { CATEGORIE, LISTINO, perCategoria } from '../dati/listino.js';

const CHIAVE = 'mini-preventivi:archivio';
const TEMA = 'mini-preventivi:tema';

type Vista = 'componi' | 'archivio' | 'listino';

const leggi = (k: string) => {
  try { return localStorage.getItem(k); } catch { return null; }
};
const scrivi = (k: string, v: string) => {
  try { localStorage.setItem(k, v); } catch { /* finestra privata: si continua senza salvare */ }
};

let archivio: Archivio = daTesto(leggi(CHIAVE)) ?? archivioDiEsempio();
let apertoId = '';
let filtro: Stato | 'tutti' = 'tutti';
let cerca = '';
let sulFoglio = false;

const $ = <T extends HTMLElement = HTMLElement>(s: string, dentro: ParentNode = document) => dentro.querySelector<T>(s)!;
const principale = $('#principale');
const salva = () => scrivi(CHIAVE, JSON.stringify(archivio));

const aperto = (): Preventivo =>
  archivio.preventivi.find((p) => p.id === apertoId) ??
  [...archivio.preventivi].reverse().find((p) => p.stato === 'bozza') ??
  archivio.preventivi.at(-1) ??
  nuovoVuoto();

function nuovoVuoto(): Preventivo {
  const r = crea(archivio, { cliente: '', oggetto: '', voci: [], sconto: 0, note: '' }, OGGI);
  archivio = r.archivio;
  salva();
  return r.nuovo;
}

const NOMI_STATO: Record<Stato, string> = { bozza: 'Bozza', inviato: 'Inviato', accettato: 'Accettato', rifiutato: 'Rifiutato' };
const pillola = (s: Stato) => `<span class="stato stato-${s}">${NOMI_STATO[s]}</span>`;
const iniziali = (nome: string) =>
  nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || '?';
const tondo = (nome: string) => {
  const tinta = [...nome].reduce((s, c) => s + c.charCodeAt(0), 0) % 5;
  return `<span class="tondo t${tinta}" aria-hidden="true">${pulisci(iniziali(nome))}</span>`;
};

// ---------- Preventivo ----------

const messaggioPiva = (testo: string) => {
  const e = controllaPartitaIva(testo);
  if (e === 'vuota') return { classe: '', testo: 'Solo per le aziende' };
  if (e === 'ok') return { classe: 'bene', testo: '✓ Cifra di controllo corretta' };
  const perche = { caratteri: 'Solo cifre', lunghezza: 'Servono 11 cifre', controllo: 'La cifra di controllo non torna' }[e];
  return { classe: 'male', testo: perche };
};

function riga(v: Voce, i: number, fermo: boolean) {
  const d = fermo ? 'disabled' : '';
  const nome = pulisci(v.descrizione);
  const aliquote = [...new Set([400, 1000, 2200, v.iva])].sort((a, b) => a - b);
  return `<li class="riga" data-i="${i}">
  <span class="riga-nome">${nome}</span>
  <output class="riga-importo">${scriviNumero(importoRiga(v.prezzo, v.quantita))}</output>
  <div class="riga-campi">
    <label class="c-q"><span class="solo-lettore">Quantità di ${nome}</span><input ${d} inputmode="decimal" data-campo="quantita" value="${scriviQuantita(v.quantita)}"><i>${pulisci(v.um)}</i></label>
    <span class="per" aria-hidden="true">×</span>
    <label class="c-p"><span class="solo-lettore">Prezzo unitario di ${nome}</span><input ${d} inputmode="decimal" data-campo="prezzo" value="${scriviNumero(v.prezzo)}"><i>€</i></label>
    <label class="c-iva"><span class="solo-lettore">Aliquota IVA di esempio per ${nome}</span><select ${d} data-campo="iva">${aliquote.map((a) => `<option value="${a}"${a === v.iva ? ' selected' : ''}>${percento(a)}</option>`).join('')}</select></label>
    ${fermo ? '' : `<button type="button" class="togli" data-azione="togli" aria-label="Togli ${nome}">×</button>`}
  </div>
</li>`;
}

function elencoVoci(p: Preventivo) {
  if (!p.voci.length) return '<p class="vuoto">Il foglio è ancora bianco. Scegli un lavoro pronto qui sopra, oppure aggiungi le voci una a una.</p>';
  const fermo = !modificabile(p);
  return perCategoria(p.voci)
    .map(([c, del]) => `<h3>${pulisci(c)}</h3><ul class="righe">${del.map((v) => riga(v, p.voci.indexOf(v), fermo)).join('')}</ul>`)
    .join('');
}

function azioniStato(p: Preventivo) {
  if (p.stato === 'bozza') return '<button type="button" class="secondo" data-azione="stato" data-stato="inviato">Segna come inviato</button>';
  if (p.stato === 'inviato')
    return '<button type="button" class="secondo" data-azione="stato" data-stato="accettato">Accettato</button><button type="button" class="secondo" data-azione="stato" data-stato="rifiutato">Rifiutato</button>';
  return '';
}

function fascia(p: Preventivo) {
  const a = avviso(p, OGGI);
  if (a?.tipo === 'richiamare') return `<p class="fascia ambra">Inviato ${a.giorni} giorni fa e ancora senza risposta: vale una telefonata.</p>`;
  if (a?.tipo === 'scaduto') return `<p class="fascia ambra">Scaduto: ha ${a.giorni} giorni e l’offerta ne vale 30. Duplicalo per rifarlo con i prezzi di oggi.</p>`;
  if (p.stato === 'bozza') return '';
  const quando = p.stato === 'inviato' ? `inviato il ${dataLunga(p.inviatoIl!)}` : `${p.stato} il ${dataLunga(p.chiusoIl!)}`;
  return `<p class="fascia">Questo preventivo è stato ${quando}: non si tocca più. Per cambiarlo, duplicalo.</p>`;
}

function vistaComponi() {
  const p = aperto();
  apertoId = p.id;
  const fermo = !modificabile(p);
  const d = fermo ? 'disabled' : '';
  const piva = messaggioPiva(p.partitaIva ?? '');
  return `<div class="componi${sulFoglio ? ' sul-foglio' : ''}">
  <div class="titolo">
    <div><h1>Preventivo <span class="num">${etichettaNumero(p)}</span></h1><p>${pillola(p.stato)} <span>${dataLunga(p.data)}</span></p></div>
    <div class="azioni">
      <button type="button" class="primo" data-azione="stampa">Stampa o PDF</button>
      ${azioniStato(p)}
      <span class="piani"><button type="button" class="piano" data-azione="duplica">Duplica</button><button type="button" class="piano" data-azione="nuovo">Nuovo</button></span>
    </div>
    ${fascia(p)}
  </div>
  <div class="lavoro">
    ${fermo ? '' : `<section class="pronti" aria-labelledby="t-pronti"><h2 id="t-pronti">Parti da un lavoro pronto</h2><div>${LAVORI.map(
      (l) => {
        const t = calcola(vociDiLavoro(l.id), 0).totale;
        return `<button type="button" data-azione="lavoro" data-id="${l.id}" aria-pressed="${p.oggetto === l.oggetto}"><strong>${l.nome}</strong><span>${l.descrizione}</span><em>circa ${scriviEuro(Math.round(t / 100) * 100).replace(',00', '')}</em></button>`;
      },
    ).join('')}</div></section>`}
    <section class="chi" aria-label="Cliente e lavoro">
      <label><span>Cliente</span><input ${d} data-testa="cliente" value="${pulisci(p.cliente)}" autocomplete="off" placeholder="Nome e cognome, o ragione sociale"></label>
      <label><span>Partita IVA</span><input ${d} data-testa="partitaIva" value="${pulisci(p.partitaIva ?? '')}" inputmode="numeric" autocomplete="off" aria-describedby="esito-piva"><small id="esito-piva" class="${piva.classe}">${piva.testo}</small></label>
      <label class="largo"><span>Lavoro</span><input ${d} data-testa="oggetto" value="${pulisci(p.oggetto)}" autocomplete="off" placeholder="Cosa si fa"></label>
    </section>
    <section aria-labelledby="t-voci" class="voci">
      <div class="voci-testa"><h2 id="t-voci">Voci</h2>${fermo ? '' : '<button type="button" class="secondo" data-azione="scegli">+ Dal listino</button>'}</div>
      ${elencoVoci(p)}
    </section>
    <section class="coda" aria-label="Sconto e note">
      <label class="c-sconto"><span>Sconto sul totale</span><span class="con-unita"><input ${d} data-testa="sconto" inputmode="decimal" value="${String(p.sconto / 100).replace('.', ',')}"><i>%</i></span></label>
      <label class="largo"><span>Nota per il cliente</span><textarea ${d} data-testa="note" rows="3">${pulisci(p.note)}</textarea></label>
    </section>
  </div>
  <div class="destra">
    <div class="tavolo"><div id="foglio">${foglio(p)}</div></div>
    <div class="conto">
      <p class="conto-parti" id="parti">${parti(p)}</p>
      <p class="conto-totale"><span>Totale con IVA</span><strong id="totale">${scriviEuro(calcola(p.voci, p.sconto).totale)}</strong></p>
      <button type="button" data-azione="mostra" data-cosa="${sulFoglio ? 'voci' : 'foglio'}">${sulFoglio ? 'Torna alle voci' : 'Vedi il foglio'}</button>
    </div>
  </div>
</div>`;
}

function parti(p: Preventivo) {
  const t = calcola(p.voci, p.sconto);
  return `<span>${p.voci.length === 1 ? '1 voce' : `${p.voci.length} voci`}</span><span>Imponibile ${scriviEuro(t.imponibile)}</span><span>IVA ${scriviEuro(t.iva)}</span>`;
}

/** Ridisegna solo quello che cambia mentre si scrive, senza togliere il cursore. */
function aggiornaFoglio() {
  const p = aperto();
  $('#foglio').innerHTML = foglio(p);
  $('#parti').innerHTML = parti(p);
  $('#totale').textContent = scriviEuro(calcola(p.voci, p.sconto).totale);
  principale.querySelectorAll<HTMLElement>('.riga').forEach((li) => {
    const v = p.voci[Number(li.dataset.i)]!;
    $('.riga-importo', li).textContent = scriviNumero(importoRiga(v.prezzo, v.quantita));
  });
}

function sostituisci(p: Preventivo) {
  archivio = { ...archivio, preventivi: archivio.preventivi.map((x) => (x.id === p.id ? p : x)) };
  salva();
}

// ---------- Archivio ----------

const totaleDi = (p: Preventivo) => calcola(p.voci, p.sconto).totale;

function elencoArchivio() {
  const q = cerca.trim().toLowerCase();
  const scelti = [...archivio.preventivi]
    .reverse()
    .filter((p) => (filtro === 'tutti' || p.stato === filtro) && (!q || `${p.cliente} ${p.oggetto} ${etichettaNumero(p)} ${p.partitaIva ?? ''}`.toLowerCase().includes(q)));
  if (!scelti.length) return '<p class="vuoto">Nessun preventivo così. Togli il filtro o cambia la ricerca.</p>';
  return `<ul class="archivio">${scelti
    .map((p) => {
      const a = avviso(p, OGGI);
      return `<li><button type="button" data-azione="apri" data-id="${p.id}">
      ${tondo(p.cliente)}
      <span class="a-chi"><strong>${pulisci(p.cliente) || 'Senza cliente'}</strong><span>${pulisci(p.oggetto) || 'Da descrivere'}</span></span>
      <span class="a-num"><span>${etichettaNumero(p)}</span><span>${dataBreve(p.data)}</span></span>
      <span class="a-stato">${pillola(p.stato)}${a ? `<em>${a.tipo === 'scaduto' ? 'scaduto' : `fermo da ${a.giorni} giorni`}</em>` : ''}</span>
      <span class="a-tot">${scriviEuro(totaleDi(p))}</span>
    </button></li>`;
    })
    .join('')}</ul>`;
}

function vistaArchivio() {
  const tutti = archivio.preventivi;
  const somma = (s: Stato) => tutti.filter((p) => p.stato === s).reduce((t, p) => t + totaleDi(p), 0);
  const quanti = (s: Stato) => tutti.filter((p) => p.stato === s).length;
  const fermi = tutti.filter((p) => avviso(p, OGGI));
  const chiusi = quanti('accettato') + quanti('rifiutato');
  return `<div class="pagina">
  <div class="titolo"><div><h1>Archivio</h1><p>${tutti.length} preventivi nel 2026. Oggi è giovedì ${dataLunga(OGGI)}.</p></div>
    <div class="azioni"><button type="button" class="primo" data-azione="nuovo">Nuovo preventivo</button></div></div>
  <dl class="somme">
    <div><dt>Accettati</dt><dd>${scriviEuro(somma('accettato'))}</dd><dd class="sotto">${quanti('accettato')} lavori su ${chiusi} risposte</dd></div>
    <div><dt>In attesa di risposta</dt><dd>${scriviEuro(somma('inviato'))}</dd><dd class="sotto">${quanti('inviato')} preventivi inviati</dd></div>
    <div><dt>Ancora in bozza</dt><dd>${scriviEuro(somma('bozza'))}</dd><dd class="sotto">${quanti('bozza') === 1 ? '1 foglio da finire' : `${quanti('bozza')} fogli da finire`}</dd></div>
  </dl>
  ${fermi.length ? `<p class="fascia ambra"><strong>Da riprendere in mano:</strong> ${fermi.map((p) => `<button type="button" class="collega" data-azione="apri" data-id="${p.id}">${pulisci(p.cliente)}, ${avviso(p, OGGI)!.tipo === 'scaduto' ? 'offerta scaduta' : 'nessuna risposta'}</button>`).join(' · ')}</p>` : ''}
  <div class="filtri">
    <div role="group" aria-label="Filtra per stato">${(['tutti', 'bozza', 'inviato', 'accettato', 'rifiutato'] as const)
      .map((s) => `<button type="button" data-azione="filtro" data-stato="${s}" aria-pressed="${filtro === s}">${s === 'tutti' ? 'Tutti' : NOMI_STATO[s]}</button>`)
      .join('')}</div>
    <label><span class="solo-lettore">Cerca per cliente, lavoro, numero o partita IVA</span><input type="search" id="cerca" placeholder="Cerca cliente, lavoro, numero" value="${pulisci(cerca)}"></label>
  </div>
  <div id="elenco">${elencoArchivio()}</div>
</div>`;
}

// ---------- Listino ----------

function vociListino(q: string, azione: boolean) {
  const cerco = q.trim().toLowerCase();
  const gruppi = CATEGORIE.map((c) => {
    const voci = LISTINO.filter((v) => v.categoria === c && (!cerco || `${v.codice} ${v.descrizione} ${c}`.toLowerCase().includes(cerco)));
    if (!voci.length) return '';
    return `<section class="gruppo"><h2>${c}</h2><ul>${voci
      .map((v) => {
        const dentro = `<span class="l-cod">${v.codice}</span><span class="l-desc">${v.descrizione}</span><span class="l-um">${v.um}</span><span class="l-pr">${scriviEuro(v.prezzo)}</span>`;
        return azione
          ? `<li><button type="button" data-azione="aggiungi" data-codice="${v.codice}">${dentro}</button></li>`
          : `<li><div>${dentro}</div></li>`;
      })
      .join('')}</ul></section>`;
  }).join('');
  return gruppi || '<p class="vuoto">Nessuna voce con queste parole.</p>';
}

const vistaListino = () => `<div class="pagina">
  <div class="titolo"><div><h1>Listino</h1><p>${LISTINO.length} voci in ${CATEGORIE.length} categorie. Prezzi inventati, IVA esclusa.</p></div></div>
  <label class="cerca-listino"><span class="solo-lettore">Cerca nel listino</span><input type="search" id="cerca-listino" placeholder="Cerca: gres, traccia, pittura…"></label>
  <div id="listino" class="listino">${vociListino('', false)}</div>
</div>`;

// ---------- Cambio di vista e azioni ----------

const vista = (): Vista => (['archivio', 'listino'].includes(location.hash.slice(1)) ? (location.hash.slice(1) as Vista) : 'componi');

/** Dove ritrovare il fuoco dopo aver ridisegnato: il primo selettore che esiste ancora. */
function doveEraIlFuoco(): string[] | null {
  const e = document.activeElement as HTMLElement | null;
  if (!e || !principale.contains(e) || e === principale) return null;
  const { azione, id, stato } = e.dataset;
  // tolta una riga, il fuoco passa a quella che ne prende il posto
  if (azione === 'togli') return [`.riga[data-i="${e.closest<HTMLElement>('.riga')!.dataset.i}"] .togli`, '[data-azione="scegli"]'];
  if (!azione) return [];
  return [`[data-azione="${azione}"]${id ? `[data-id="${id}"]` : ''}${stato ? `[data-stato="${stato}"]` : ''}`];
}

function disegna() {
  const fuoco = doveEraIlFuoco();
  const v = vista();
  principale.innerHTML = v === 'archivio' ? vistaArchivio() : v === 'listino' ? vistaListino() : vistaComponi();
  document.querySelectorAll<HTMLAnchorElement>('[data-vista]').forEach((a) => {
    if (a.dataset.vista === v) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const fermi = archivio.preventivi.filter((p) => avviso(p, OGGI)).length;
  const conta = $('#conta-avvisi');
  conta.textContent = fermi ? String(fermi) : '';
  conta.title = fermi ? `${fermi} da riprendere in mano` : '';
  if (fuoco) (fuoco.map((s) => principale.querySelector<HTMLElement>(s)).find(Boolean) ?? principale).focus({ preventScroll: true });
}

let timer = 0;
function diAvviso(testo: string, annulla?: Archivio) {
  const box = $('#avviso');
  box.innerHTML = `<p>${pulisci(testo)}${annulla ? ' <button type="button">Annulla</button>' : ''}</p>`;
  if (annulla)
    $('button', box).onclick = () => {
      archivio = annulla;
      salva();
      box.innerHTML = '';
      disegna();
      principale.focus({ preventScroll: true });
    };
  clearTimeout(timer);
  timer = window.setTimeout(() => (box.innerHTML = ''), 7000);
}

function apri(id: string) {
  apertoId = id;
  // quello che è già partito si guarda, non si compila: si apre dal foglio
  sulFoglio = !modificabile(aperto());
  if (vista() === 'componi') disegna();
  else location.hash = 'componi';
  window.scrollTo(0, 0);
}

function apriScelta() {
  const scelta = $<HTMLDialogElement>('#scelta');
  scelta.innerHTML = `<div class="scelta-testa"><h2 id="scelta-titolo">Dal listino</h2><button type="button" class="piano" data-azione="chiudi">Chiudi</button></div>
  <label><span class="solo-lettore">Cerca nel listino</span><input type="search" id="cerca-scelta" placeholder="Cerca: gres, traccia, pittura…"></label>
  <div id="scelta-voci" class="listino">${vociListino('', true)}</div>`;
  scelta.showModal();
}

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-azione]');
  if (!b) return;
  const { azione, id = '', stato, codice, cosa } = b.dataset;
  const prima = archivio;

  if (azione === 'apri') apri(id);
  else if (azione === 'nuovo') apri(nuovoVuoto().id);
  else if (azione === 'filtro') {
    filtro = stato as typeof filtro;
    disegna();
  } else if (azione === 'mostra') {
    sulFoglio = cosa === 'foglio';
    disegna();
    window.scrollTo(0, 0);
  } else if (azione === 'stampa') window.print();
  else if (azione === 'duplica') {
    const r = duplica(archivio, apertoId, OGGI);
    archivio = r.archivio;
    salva();
    apri(r.nuovo.id);
    diAvviso(`Copia creata con il numero ${etichettaNumero(r.nuovo)}.`, prima);
  } else if (azione === 'stato') {
    const p = cambiaStato(aperto(), stato as Stato, OGGI);
    sostituisci(p);
    disegna();
    diAvviso(`${etichettaNumero(p)} segnato come ${stato}.`, prima);
  } else if (azione === 'lavoro') {
    const l = LAVORI.find((x) => x.id === id)!;
    const p = aperto();
    sostituisci({ ...p, oggetto: l.oggetto, voci: vociDiLavoro(l.id), durata: l.durata, note: '' });
    disegna();
    diAvviso(`Voci di «${l.nome}» sul foglio.`, p.voci.length ? prima : undefined);
  } else if (azione === 'togli') {
    const i = Number(b.closest<HTMLElement>('.riga')!.dataset.i);
    const p = aperto();
    sostituisci({ ...p, voci: p.voci.filter((_, k) => k !== i) });
    disegna();
    diAvviso(`Tolta: ${p.voci[i]!.descrizione}.`, prima);
  } else if (azione === 'scegli') apriScelta();
  else if (azione === 'chiudi') $<HTMLDialogElement>('#scelta').close();
  else if (azione === 'aggiungi') {
    const v = LISTINO.find((x) => x.codice === codice)!;
    const p = aperto();
    const c = p.voci.findIndex((x) => x.codice === v.codice);
    const voci = c >= 0
      ? p.voci.map((x, k) => (k === c ? { ...x, quantita: x.quantita + 1000 } : x))
      : [...p.voci, { ...v, quantita: 1000 }];
    sostituisci({ ...p, voci });
    disegna();
    diAvviso(`${c >= 0 ? 'Una in più' : 'Aggiunta'}: ${v.descrizione}.`);
    $<HTMLDialogElement>('#scelta').close();
    $('[data-azione="scegli"]').focus({ preventScroll: true });
  }
});

principale.addEventListener('input', (e) => {
  const campo = e.target as HTMLInputElement;
  if (campo.id === 'cerca') {
    cerca = campo.value;
    $('#elenco').innerHTML = elencoArchivio();
    return;
  }
  if (campo.id === 'cerca-listino') {
    $('#listino').innerHTML = vociListino(campo.value, false);
    return;
  }
  const testa = campo.dataset.testa as 'cliente' | 'partitaIva' | 'oggetto' | 'sconto' | 'note' | undefined;
  const chiave = campo.dataset.campo as 'quantita' | 'prezzo' | 'iva' | undefined;
  if (!testa && !chiave) return;
  const p = aperto();
  if (!modificabile(p)) return;

  if (chiave) {
    const i = Number(campo.closest<HTMLElement>('.riga')!.dataset.i);
    const n = chiave === 'iva' ? Number(campo.value) : leggiNumero(campo.value, chiave === 'quantita' ? 3 : 2);
    campo.setAttribute('aria-invalid', String(n === null));
    if (n === null) return;
    sostituisci({ ...p, voci: p.voci.map((v, k) => (k === i ? { ...v, [chiave]: n } : v)) });
  } else if (testa === 'sconto') {
    const n = campo.value.trim() === '' ? 0 : leggiNumero(campo.value, 2);
    campo.setAttribute('aria-invalid', String(n === null || n > 10000));
    if (n === null || n > 10000) return;
    sostituisci({ ...p, sconto: n });
  } else {
    sostituisci({ ...p, [testa!]: campo.value });
    if (testa === 'partitaIva') {
      const m = messaggioPiva(campo.value);
      const esito = $('#esito-piva');
      esito.className = m.classe;
      esito.textContent = m.testo;
    }
  }
  aggiornaFoglio();
});

document.addEventListener('input', (e) => {
  const campo = e.target as HTMLInputElement;
  if (campo.id === 'cerca-scelta') $('#scelta-voci').innerHTML = vociListino(campo.value, true);
});

// ---------- Tema, azzeramento, stampa ----------

const scuro = window.matchMedia('(prefers-color-scheme: dark)');
const temaAttuale = () => document.documentElement.dataset.tema ?? (scuro.matches ? 'notte' : 'giorno');
function scriviTema() {
  const t = temaAttuale();
  const b = $('#tema');
  $('span', b).textContent = t === 'notte' ? 'Passa al giorno' : 'Passa alla notte';
  b.dataset.ora = t;
}
$('#tema').addEventListener('click', () => {
  const t = temaAttuale() === 'notte' ? 'giorno' : 'notte';
  document.documentElement.dataset.tema = t;
  scrivi(TEMA, t);
  scriviTema();
});
scuro.addEventListener('change', scriviTema);

$('#azzera').addEventListener('click', () => {
  const prima = archivio;
  archivio = archivioDiEsempio();
  apertoId = '';
  filtro = 'tutti';
  cerca = '';
  salva();
  disegna();
  diAvviso('Tornati gli esempi di partenza.', prima);
});

// Il nome del file PDF proposto dal browser è il titolo della pagina.
const titolo = document.title;
window.addEventListener('beforeprint', () => {
  if (vista() !== 'componi') return;
  const p = aperto();
  document.title = `Preventivo ${p.anno}-${String(p.numero).padStart(3, '0')} ${p.cliente}`.trim();
});
window.addEventListener('afterprint', () => (document.title = titolo));

window.addEventListener('hashchange', () => {
  disegna();
  principale.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
scriviTema();
disegna();
