import { describe, expect, test } from 'vitest';
import { importoRiga, percentoDi, ripartisci, scriviEuro, leggiNumero, scriviQuantita } from '../src/denaro.js';

describe('importi in centesimi', () => {
  test('quantità in millesimi, mezzo centesimo per eccesso', () => {
    expect(importoRiga(1999, 1500)).toBe(2999); // 29,985 -> 29,99
    expect(importoRiga(333, 3000)).toBe(999);
    expect(importoRiga(1, 500)).toBe(1); // 0,005 -> 0,01
    expect(importoRiga(1, 499)).toBe(0);
  });
  test('percentuale in centesimi di punto', () => {
    expect(percentoDi(10005, 500)).toBe(500); // 5% di 100,05 = 5,0025
    expect(percentoDi(10010, 500)).toBe(501); // 5,005 -> 5,01
    expect(percentoDi(123456, 2200)).toBe(27160);
  });
  test('la ripartizione non perde né inventa centesimi', () => {
    expect(ripartisci(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(ripartisci(1000, [70000, 30000])).toEqual([700, 300]);
    const quote = ripartisci(9999, [12345, 678, 90123]);
    expect(quote.reduce((a, b) => a + b, 0)).toBe(9999);
  });
  test('ripartire su importi tutti nulli dà zero', () => {
    expect(ripartisci(0, [0, 0])).toEqual([0, 0]);
  });
  test('scrittura all’italiana', () => {
    expect(scriviEuro(123456789)).toBe('1.234.567,89 €');
    expect(scriviEuro(5)).toBe('0,05 €');
    expect(scriviEuro(100000)).toBe('1.000,00 €');
    expect(scriviEuro(-2550)).toBe('−25,50 €');
    expect(scriviQuantita(12500)).toBe('12,5');
    expect(scriviQuantita(1000)).toBe('1');
    expect(scriviQuantita(1250000)).toBe('1.250');
  });
  test('lettura di quello che scrive una persona', () => {
    expect(leggiNumero('1.234,56', 2)).toBe(123456);
    expect(leggiNumero('12,5', 3)).toBe(12500);
    expect(leggiNumero(' 45 € ', 2)).toBe(4500);
    expect(leggiNumero('12.5', 2)).toBe(1250);
    expect(leggiNumero('1.200', 2)).toBe(120000);
    expect(leggiNumero('', 2)).toBeNull();
    expect(leggiNumero('abc', 2)).toBeNull();
    expect(leggiNumero('-4', 2)).toBeNull();
    expect(leggiNumero('1,2345', 2)).toBeNull();
    expect(leggiNumero('99999999999', 2)).toBeNull();
  });
});
