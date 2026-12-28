// I «lavori pronti»: da qui si parte e poi si cambia quello che serve.
import type { Voce } from '../calcolo.js';
import { LISTINO } from './listino.js';

export type Lavoro = {
  id: string;
  nome: string;
  descrizione: string;
  oggetto: string;
  /** Giorni lavorativi. */
  durata: number;
  /** [codice del listino, quantità in millesimi] */
  voci: [string, number][];
};

export const LAVORI: Lavoro[] = [
  {
    id: 'bagno', nome: 'Rifare un bagno', descrizione: 'Circa 6 mq, con doccia al posto della vasca',
    oggetto: 'Rifacimento completo del bagno', durata: 12,
    voci: [['CAN01', 1000], ['DEM01', 4000], ['DEM04', 1000], ['DEM02', 22000], ['DEM03', 6000], ['DEM05', 2000],
      ['IDR01', 5000], ['IDR03', 1000], ['IDR05', 1000], ['IDR06', 1000], ['ELE01', 4000], ['ELE04', 1000],
      ['PAV01', 6000], ['PAV02', 9500], ['PAV04', 7000], ['PAV03', 6000], ['RIV02', 24000], ['RIV01', 22000],
      ['RIV04', 1000], ['IDR04', 3000], ['CAN04', 1000], ['CAN02', 1000]],
  },
  {
    id: 'tinta', nome: 'Tinteggiare casa', descrizione: 'Un appartamento di tre locali',
    oggetto: 'Tinteggiatura di appartamento', durata: 5,
    voci: [['TIN01', 1000], ['TIN02', 180000], ['TIN03', 180000], ['TIN04', 245000], ['TIN05', 8500], ['TIN06', 5000],
      ['TIN07', 4000], ['CAN03', 3000], ['CAN02', 1000]],
  },
  {
    id: 'muretto', nome: 'Un muretto', descrizione: '18 metri di recinzione, alto un metro',
    oggetto: 'Muretto di recinzione in blocchi', durata: 8,
    voci: [['CAN01', 1000], ['MUR01', 4500], ['MUR02', 3200], ['MUR03', 18000], ['MUR05', 36000], ['MUR06', 18000],
      ['DEM05', 3000], ['CAN02', 1000]],
  },
  {
    id: 'pavimento', nome: 'Cambiare il pavimento', descrizione: 'Soggiorno e corridoio, 38 mq',
    oggetto: 'Sostituzione del pavimento di soggiorno e corridoio', durata: 7,
    voci: [['CAN01', 1000], ['DEM03', 38000], ['DEM05', 3500], ['PAV01', 38000], ['PAV04', 42000], ['PAV03', 38000],
      ['PAV05', 34000], ['CAN02', 1000]],
  },
];

export function vociDiLavoro(id: string): Voce[] {
  const lavoro = LAVORI.find((l) => l.id === id);
  if (!lavoro) throw new Error(`lavoro sconosciuto: ${id}`);
  return lavoro.voci.map(([codice, quantita]) => {
    const v = LISTINO.find((x) => x.codice === codice);
    if (!v) throw new Error(`codice sconosciuto: ${codice}`);
    return { ...v, quantita };
  });
}
