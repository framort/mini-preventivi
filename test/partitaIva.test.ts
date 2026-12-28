import { describe, expect, test } from 'vitest';
import { controllaPartitaIva } from '../src/partitaIva.js';

describe('partita IVA', () => {
  test('cifra di controllo giusta', () => {
    expect(controllaPartitaIva('12345678903')).toBe('ok');
    expect(controllaPartitaIva('IT 0123456 7897')).toBe('ok');
  });
  test('dice cosa non va', () => {
    expect(controllaPartitaIva('12345678901')).toBe('controllo');
    expect(controllaPartitaIva('1234567890')).toBe('lunghezza');
    expect(controllaPartitaIva('1234567890A')).toBe('caratteri');
    expect(controllaPartitaIva('')).toBe('vuota');
    expect(controllaPartitaIva('00000000000')).toBe('controllo');
  });
  test('una sola cifra sbagliata si scopre sempre', () => {
    const giusta = '12345678903';
    for (let i = 0; i < 11; i++)
      for (let d = 0; d < 10; d++) {
        if (Number(giusta[i]) === d) continue;
        const sbagliata = giusta.slice(0, i) + d + giusta.slice(i + 1);
        expect(controllaPartitaIva(sbagliata)).toBe('controllo');
      }
  });
});
