import { importoRiga, percentoDi, ripartisci } from './denaro.js';

export type Voce = {
  codice: string;
  categoria: string;
  descrizione: string;
  um: string;
  /** Centesimi per unità. */
  prezzo: number;
  /** Millesimi: 2,5 mq = 2500. */
  quantita: number;
  /** Centesimi di punto: 1000 = 10%. Valore di esempio, modificabile. */
  iva: number;
};

export type Aliquota = { aliquota: number; imponibile: number; imposta: number };

export type Totali = {
  parziale: number;
  sconto: number;
  imponibile: number;
  aliquote: Aliquota[];
  iva: number;
  totale: number;
};

/**
 * Totali del preventivo. Lo sconto vale su tutto il foglio e si divide fra le
 * aliquote in proporzione; l'IVA si arrotonda una volta sola per aliquota.
 */
export function calcola(voci: Voce[], scontoPercento: number): Totali {
  const basi = new Map<number, number>();
  for (const v of voci) basi.set(v.iva, (basi.get(v.iva) ?? 0) + importoRiga(v.prezzo, v.quantita));
  const chiavi = [...basi.keys()].sort((a, b) => a - b);
  const pesi = chiavi.map((k) => basi.get(k)!);
  const parziale = pesi.reduce((a, b) => a + b, 0);
  const sconto = percentoDi(parziale, Math.min(10000, Math.max(0, scontoPercento)));
  const quote = ripartisci(sconto, pesi);
  const aliquote = chiavi.map((aliquota, i) => {
    const imponibile = pesi[i]! - quote[i]!;
    return { aliquota, imponibile, imposta: percentoDi(imponibile, aliquota) };
  });
  const imponibile = parziale - sconto;
  const iva = aliquote.reduce((a, b) => a + b.imposta, 0);
  return { parziale, sconto, imponibile, aliquote, iva, totale: imponibile + iva };
}
