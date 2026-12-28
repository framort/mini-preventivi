// Gli importi sono sempre centesimi interi, le quantità millesimi interi:
// così le somme tornano e non compaiono gli errori dei numeri con la virgola.

/** Divisione fra interi non negativi, arrotondata per eccesso dalla metà. */
const dividi = (n: number, d: number) => Math.floor((n + d / 2) / d);

export const importoRiga = (prezzoCent: number, quantitaMillesimi: number) =>
  dividi(prezzoCent * quantitaMillesimi, 1000);

/** La percentuale è in centesimi di punto: 500 = 5%, 2200 = 22%. */
export const percentoDi = (cent: number, percentuale: number) => dividi(cent * percentuale, 10000);

/** Divide `totale` in proporzione ai pesi senza perdere né inventare centesimi. */
export function ripartisci(totale: number, pesi: number[]): number[] {
  const somma = pesi.reduce((a, b) => a + b, 0);
  if (somma === 0) return pesi.map(() => 0);
  const quote = pesi.map((p) => Math.floor((totale * p) / somma));
  const resti = pesi.map((p, i) => ({ i, resto: (totale * p) % somma }));
  resti.sort((a, b) => b.resto - a.resto || a.i - b.i);
  let avanzo = totale - quote.reduce((a, b) => a + b, 0);
  for (const { i } of resti) {
    if (avanzo <= 0) break;
    quote[i] = quote[i]! + 1;
    avanzo--;
  }
  return quote;
}

const migliaia = (intero: number) => String(intero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function scriviNumero(cent: number): string {
  const v = Math.abs(cent);
  const testo = `${migliaia(Math.floor(v / 100))},${String(v % 100).padStart(2, '0')}`;
  return cent < 0 ? `−${testo}` : testo;
}

export const scriviEuro = (cent: number) => `${scriviNumero(cent)} €`;

export function scriviQuantita(millesimi: number): string {
  const decimali = String(millesimi % 1000).padStart(3, '0').replace(/0+$/, '');
  return migliaia(Math.floor(millesimi / 1000)) + (decimali && `,${decimali}`);
}

/**
 * Legge un numero scritto da una persona («1.234,56», «12.5», «45 €») e lo
 * restituisce moltiplicato per 10^decimali. `null` se non è un numero valido.
 */
export function leggiNumero(testo: string, decimali: number): number | null {
  let t = testo.replace(/[\s€%]/g, '');
  if (t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  const parti = /^(\d{1,7})(?:\.(\d*))?$/.exec(t);
  if (!parti || (parti[2] ?? '').length > decimali) return null;
  return Number(parti[1]) * 10 ** decimali + Number((parti[2] ?? '').padEnd(decimali, '0'));
}
