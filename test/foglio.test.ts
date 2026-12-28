import { describe, expect, test } from 'vitest';
import { foglio } from '../src/foglio.js';
import { archivioDiEsempio } from '../src/dati/esempi.js';
import { calcola } from '../src/calcolo.js';
import { scriviEuro } from '../src/denaro.js';
import { dataLunga, piuGiorni } from '../src/testo.js';

const p = archivioDiEsempio().preventivi.at(-1)!;

describe('il foglio stampato', () => {
  test('porta numero, date, totale giusto e la dicitura di esempio', () => {
    const f = foglio(p);
    expect(f).toContain('2026/023');
    expect(f).toContain('26 novembre 2026');
    expect(f).toContain('26 dicembre 2026');
    expect(f).toContain(scriviEuro(calcola(p.voci, p.sconto).totale));
    expect(f).toContain('Esempio, non valido come offerta');
  });
  test('quello che scrive il visitatore non diventa codice', () => {
    const f = foglio({ ...p, cliente: '<img src=x onerror=alert(1)>', note: '"><script>x</script>', oggetto: 'a & b' });
    expect(f).not.toContain('<img');
    expect(f).not.toContain('<script');
    expect(f).toContain('a &amp; b');
  });
  test('date in italiano', () => {
    expect(dataLunga('2026-11-01')).toBe('1 novembre 2026');
    expect(piuGiorni('2026-11-26', 30)).toBe('2026-12-26');
  });
});
