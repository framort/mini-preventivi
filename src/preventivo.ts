// Numerazione, stati, copie e avvisi. Tutte funzioni pure: la data di oggi arriva da fuori.
import type { Voce } from './calcolo.js';

export type Stato = 'bozza' | 'inviato' | 'accettato' | 'rifiutato';

export type Contenuto = {
  cliente: string;
  partitaIva?: string;
  oggetto: string;
  voci: Voce[];
  /** Centesimi di punto sul totale delle voci. */
  sconto: number;
  note: string;
  /** Giorni lavorativi previsti. */
  durata?: number;
};

export type Preventivo = Contenuto & {
  id: string;
  anno: number;
  numero: number;
  /** AAAA-MM-GG */
  data: string;
  stato: Stato;
  inviatoIl?: string;
  chiusoIl?: string;
};

export type Archivio = { preventivi: Preventivo[]; ultimoNumero: Record<string, number> };

export const VALIDITA_GIORNI = 30;
export const RICHIAMO_GIORNI = 15;

export const etichettaNumero = (p: Pick<Preventivo, 'anno' | 'numero'>) =>
  `${p.anno}/${String(p.numero).padStart(3, '0')}`;

/** Aggiunge una bozza con il numero successivo dell'anno. Un numero non si riusa mai. */
export function crea(archivio: Archivio, contenuto: Contenuto, oggi: string): { archivio: Archivio; nuovo: Preventivo } {
  const anno = Number(oggi.slice(0, 4));
  const numero = 1 + archivio.preventivi.reduce(
    (max, p) => (p.anno === anno ? Math.max(max, p.numero) : max),
    archivio.ultimoNumero[anno] ?? 0,
  );
  const nuovo: Preventivo = {
    ...contenuto,
    voci: contenuto.voci.map((v) => ({ ...v })),
    id: `${anno}-${numero}`,
    anno,
    numero,
    data: oggi,
    stato: 'bozza',
  };
  return {
    nuovo,
    archivio: {
      preventivi: [...archivio.preventivi, nuovo],
      ultimoNumero: { ...archivio.ultimoNumero, [anno]: numero },
    },
  };
}

export function duplica(archivio: Archivio, id: string, oggi: string) {
  const p = archivio.preventivi.find((x) => x.id === id);
  if (!p) throw new Error(`preventivo inesistente: ${id}`);
  const { cliente, partitaIva, oggetto, voci, sconto, note, durata } = p;
  return crea(archivio, { cliente, partitaIva, oggetto, voci, sconto, note, durata }, oggi);
}

const PASSI: Record<Stato, Stato[]> = {
  bozza: ['inviato'],
  inviato: ['accettato', 'rifiutato'],
  accettato: [],
  rifiutato: [],
};

export const passiPossibili = (stato: Stato) => PASSI[stato];

/** Quello che il cliente ha già in mano non si cambia: si duplica. */
export const modificabile = (p: Preventivo) => p.stato === 'bozza';

export function cambiaStato(p: Preventivo, stato: Stato, oggi: string): Preventivo {
  if (!PASSI[p.stato].includes(stato)) throw new Error(`da «${p.stato}» non si passa a «${stato}»`);
  return stato === 'inviato' ? { ...p, stato, inviatoIl: oggi } : { ...p, stato, chiusoIl: oggi };
}

export const giorniFra = (da: string, a: string) =>
  Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${da}T12:00:00Z`)) / 86_400_000);

export type Avviso = { tipo: 'richiamare' | 'scaduto'; giorni: number };

/** Un preventivo inviato e senza risposta va richiamato; dopo 30 giorni è scaduto. */
export function avviso(p: Preventivo, oggi: string): Avviso | null {
  if (p.stato !== 'inviato' || !p.inviatoIl) return null;
  const eta = giorniFra(p.data, oggi);
  if (eta > VALIDITA_GIORNI) return { tipo: 'scaduto', giorni: eta };
  const attesa = giorniFra(p.inviatoIl, oggi);
  return attesa >= RICHIAMO_GIORNI ? { tipo: 'richiamare', giorni: attesa } : null;
}
