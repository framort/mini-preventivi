export type EsitoPartitaIva = 'ok' | 'vuota' | 'caratteri' | 'lunghezza' | 'controllo';

/** Controllo formale della partita IVA italiana (cifra di controllo). Non dice se esiste. */
export function controllaPartitaIva(testo: string): EsitoPartitaIva {
  const t = testo.replace(/\s/g, '').replace(/^IT/i, '');
  if (!t) return 'vuota';
  if (!/^\d+$/.test(t)) return 'caratteri';
  if (t.length !== 11) return 'lunghezza';
  if (t === '00000000000') return 'controllo';
  let somma = 0;
  for (let i = 0; i < 11; i++) {
    let cifra = Number(t[i]);
    if (i % 2 === 1) {
      cifra *= 2;
      if (cifra > 9) cifra -= 9;
    }
    somma += cifra;
  }
  return somma % 10 === 0 ? 'ok' : 'controllo';
}
