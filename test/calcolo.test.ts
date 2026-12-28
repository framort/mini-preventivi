import { describe, expect, test } from 'vitest';
import { calcola, type Voce } from '../src/calcolo.js';

const voce = (prezzo: number, quantita: number, iva = 1000): Voce => ({
  codice: 'X', categoria: 'Muratura', descrizione: 'prova', um: 'mq', prezzo, quantita, iva,
});

describe('totali del preventivo', () => {
  test('una voce, una aliquota', () => {
    const t = calcola([voce(2500, 10000)], 0);
    expect(t).toMatchObject({ parziale: 25000, sconto: 0, imponibile: 25000, iva: 2500, totale: 27500 });
  });
  test('due aliquote con sconto: le basi scontate tornano al centesimo', () => {
    const t = calcola([voce(3333, 3000, 1000), voce(1999, 1000, 2200)], 500);
    expect(t.parziale).toBe(11998);
    expect(t.sconto).toBe(600);
    expect(t.imponibile).toBe(11398);
    expect(t.aliquote.map((a) => a.aliquota)).toEqual([1000, 2200]);
    expect(t.aliquote.reduce((s, a) => s + a.imponibile, 0)).toBe(t.imponibile);
    expect(t.iva).toBe(t.aliquote.reduce((s, a) => s + a.imposta, 0));
    expect(t.totale).toBe(t.imponibile + t.iva);
  });
  test('IVA arrotondata una volta per aliquota, non riga per riga', () => {
    // tre righe da 0,05 al 10%: riga per riga farebbe 3 centesimi, sul totale 2
    const t = calcola([voce(5, 1000), voce(5, 1000), voce(5, 1000)], 0);
    expect(t.iva).toBe(2);
  });
  test('foglio vuoto e sconto pieno', () => {
    expect(calcola([], 1000).totale).toBe(0);
    expect(calcola([voce(1000, 1000)], 10000).totale).toBe(0);
  });
  test('lo sconto resta fra 0 e 100%', () => {
    expect(calcola([voce(1000, 1000)], 20000).imponibile).toBe(0);
    expect(calcola([voce(1000, 1000)], -5).sconto).toBe(0);
  });
});
