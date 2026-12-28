// Legge l'archivio salvato nel browser. Se qualcosa non torna si riparte dagli esempi.
import type { Archivio } from './preventivo.js';

const testo = (v: unknown) => typeof v === 'string';
const intero = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0;
type Oggetto = Record<string, unknown>;
const oggetto = (v: unknown): v is Oggetto => typeof v === 'object' && v !== null && !Array.isArray(v);

const voceValida = (v: unknown) =>
  oggetto(v) && ['codice', 'categoria', 'descrizione', 'um'].every((k) => testo(v[k])) &&
  ['prezzo', 'quantita', 'iva'].every((k) => intero(v[k]));

const preventivoValido = (p: unknown) =>
  oggetto(p) && ['id', 'cliente', 'oggetto', 'note', 'data'].every((k) => testo(p[k])) &&
  /^\d{4}-\d{2}-\d{2}$/.test(p.data as string) &&
  ['anno', 'numero', 'sconto'].every((k) => intero(p[k])) &&
  ['bozza', 'inviato', 'accettato', 'rifiutato'].includes(p.stato as string) &&
  Array.isArray(p.voci) && p.voci.every(voceValida);

export function daTesto(salvato: string | null): Archivio | null {
  try {
    const a: unknown = JSON.parse(salvato ?? '');
    const buono = oggetto(a) && Array.isArray(a.preventivi) && a.preventivi.every(preventivoValido) &&
      oggetto(a.ultimoNumero) && Object.values(a.ultimoNumero).every(intero);
    return buono ? (a as Archivio) : null;
  } catch {
    return null;
  }
}
