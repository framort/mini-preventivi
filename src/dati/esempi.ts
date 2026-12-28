// L'archivio di un'impresa INVENTATA, come se l'app fosse in uso da febbraio.
import type { Archivio, Preventivo, Stato } from '../preventivo.js';
import { LAVORI, vociDiLavoro } from './lavori.js';

/** Il «oggi» degli esempi: giovedì 26 novembre 2026. */
export const OGGI = '2026-11-26';

export const IMPRESA = {
  nome: 'Impresa Ferri',
  mestiere: 'Edilizia e ristrutturazioni',
  partitaIva: '12345678903',
};

type Riga = [
  data: string, cliente: string, lavoro: string, oggetto: string, percentoQuantita: number,
  stato: Stato, inviato?: string, chiuso?: string, altro?: { sconto?: number; note?: string; partitaIva?: string },
];

const S = '01234567897';

// prettier-ignore
const RIGHE: Riga[] = [
  ['2026-02-04', 'Paolo Rossi', 'tinta', 'Tinteggiatura di camera e studio', 55, 'accettato', '2026-02-05', '2026-02-11'],
  ['2026-02-18', 'Anna Colombo', 'bagno', 'Rifacimento del bagno di servizio', 70, 'rifiutato', '2026-02-20', '2026-03-09'],
  ['2026-03-03', 'Studio Gallo', 'tinta', 'Tinteggiatura degli uffici al piano terra', 140, 'accettato', '2026-03-04', '2026-03-10', { partitaIva: S, sconto: 500 }],
  ['2026-03-19', 'Giulia Greco', 'pavimento', 'Nuovo pavimento in cucina', 40, 'accettato', '2026-03-20', '2026-03-27'],
  ['2026-04-01', 'Marco Fontana', 'muretto', 'Muretto lungo il vialetto', 60, 'accettato', '2026-04-02', '2026-04-14'],
  ['2026-04-16', 'Laura Moretti', 'bagno', 'Rifacimento completo del bagno', 100, 'accettato', '2026-04-17', '2026-05-04', { sconto: 300 }],
  ['2026-05-07', 'Davide Riva', 'tinta', 'Tinteggiatura dell’appartamento prima del trasloco', 100, 'rifiutato', '2026-05-08', '2026-05-21'],
  ['2026-05-25', 'Condominio Ippocastani', 'tinta', 'Vano scale e androne', 210, 'accettato', '2026-05-27', '2026-06-18', { sconto: 700 }],
  ['2026-06-10', 'Sara Villa', 'pavimento', 'Pavimento di soggiorno e corridoio', 100, 'accettato', '2026-06-11', '2026-06-24'],
  ['2026-06-29', 'Luigi Sala', 'muretto', 'Recinzione sul lato del giardino', 130, 'rifiutato', '2026-07-01', '2026-07-17'],
  ['2026-07-14', 'Elena Marino', 'bagno', 'Doccia al posto della vasca', 85, 'accettato', '2026-07-15', '2026-07-22'],
  ['2026-07-28', 'Roberto Conte', 'tinta', 'Soffitti di soggiorno e camere', 65, 'accettato', '2026-07-29', '2026-08-03'],
  ['2026-09-02', 'Chiara Leone', 'bagno', 'Bagno del piano mansardato', 110, 'accettato', '2026-09-03', '2026-09-15', { sconto: 400 }],
  ['2026-09-15', 'Studio Gallo', 'pavimento', 'Pavimento della sala riunioni', 75, 'accettato', '2026-09-16', '2026-09-22', { partitaIva: S }],
  ['2026-09-30', 'Franco Barbieri', 'muretto', 'Muretto e zoccolo del cancelletto', 45, 'rifiutato', '2026-10-01', '2026-10-19'],
  ['2026-10-13', 'Silvia Ferrara', 'tinta', 'Tinteggiatura di tre stanze con muffa a nord', 90, 'inviato', '2026-10-14', undefined,
    { note: 'Sulla parete a nord conviene il trattamento antimuffa prima della pittura.' }],
  ['2026-10-22', 'Condominio Ippocastani', 'muretto', 'Ripristino del muretto sul fronte strada', 150, 'accettato', '2026-10-23', '2026-11-11'],
  ['2026-11-04', 'Giorgio De Luca', 'bagno', 'Rifacimento del bagno al piano terra', 95, 'inviato', '2026-11-05'],
  ['2026-11-10', 'Paolo Rossi', 'pavimento', 'Pavimento delle due camere', 80, 'accettato', '2026-11-11', '2026-11-19'],
  ['2026-11-16', 'Marta Bassi', 'tinta', 'Cameretta e corridoio', 35, 'accettato', '2026-11-16', '2026-11-18'],
  ['2026-11-19', 'Anna Colombo', 'muretto', 'Muretto con copertina in pietra', 100, 'inviato', '2026-11-20'],
  ['2026-11-24', 'Studio Gallo', 'tinta', 'Sala d’attesa e ingresso', 50, 'inviato', '2026-11-25', undefined, { partitaIva: S }],
  ['2026-11-26', 'Marta Bassi', 'bagno', 'Rifacimento del bagno al primo piano', 100, 'bozza', undefined, undefined,
    { sconto: 300, note: 'Piastrelle da scegliere insieme in magazzino. L’acqua resta chiusa solo il secondo e il terzo giorno, poi il lavandino in cantina è utilizzabile.' }],
];

/** Scala le quantità; i pezzi e i lavori a corpo restano interi, le misure al mezzo. */
function scala(millesimi: number, um: string, percento: number) {
  if (um === 'a corpo') return millesimi;
  const passo = um === 'mq' || um === 'm' || um === 'mc' ? 500 : 1000;
  return Math.max(passo, Math.round((millesimi * percento) / 100 / passo) * passo);
}

export function archivioDiEsempio(): Archivio {
  const preventivi: Preventivo[] = RIGHE.map(([data, cliente, lavoro, oggetto, percento, stato, inviatoIl, chiusoIl, altro], i) => ({
    id: `2026-${i + 1}`,
    anno: 2026,
    numero: i + 1,
    data,
    cliente,
    oggetto,
    voci: vociDiLavoro(lavoro).map((v) => ({ ...v, quantita: scala(v.quantita, v.um, percento) })),
    sconto: altro?.sconto ?? 0,
    note: altro?.note ?? '',
    partitaIva: altro?.partitaIva,
    durata: Math.max(2, Math.round((LAVORI.find((l) => l.id === lavoro)!.durata * percento) / 100)),
    stato,
    inviatoIl,
    chiusoIl,
  }));
  return { preventivi, ultimoNumero: { 2026: preventivi.length } };
}
