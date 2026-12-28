import { describe, expect, test } from 'vitest';
import { LISTINO } from '../src/dati/listino.js';
import { LAVORI, vociDiLavoro } from '../src/dati/lavori.js';
import { archivioDiEsempio, OGGI } from '../src/dati/esempi.js';
import { calcola } from '../src/calcolo.js';
import { avviso, etichettaNumero } from '../src/preventivo.js';
import { controllaPartitaIva } from '../src/partitaIva.js';

describe('dati inventati: coerenti come quelli veri', () => {
  test('codici del listino unici e prezzi positivi', () => {
    expect(new Set(LISTINO.map((v) => v.codice)).size).toBe(LISTINO.length);
    expect(LISTINO.every((v) => v.prezzo > 0 && Number.isInteger(v.prezzo))).toBe(true);
    expect(LISTINO.length).toBeGreaterThan(40);
  });
  test('ogni lavoro pronto usa solo codici del listino', () => {
    expect(LAVORI.length).toBeGreaterThanOrEqual(3);
    for (const l of LAVORI) expect(vociDiLavoro(l.id).length).toBe(l.voci.length);
  });
  const archivio = archivioDiEsempio();
  test('mesi di lavoro, tutti gli stati, almeno un avviso', () => {
    expect(archivio.preventivi.length).toBeGreaterThan(20);
    expect(new Set(archivio.preventivi.map((p) => p.stato)).size).toBe(4);
    expect(archivio.preventivi.some((p) => avviso(p, OGGI))).toBe(true);
  });
  test('numeri in ordine di data, senza ripetizioni, mai di domenica né nel futuro', () => {
    const perNumero = [...archivio.preventivi].sort((a, b) => a.numero - b.numero);
    expect(new Set(perNumero.map(etichettaNumero)).size).toBe(perNumero.length);
    for (let i = 1; i < perNumero.length; i++) expect(perNumero[i]!.data >= perNumero[i - 1]!.data).toBe(true);
    for (const p of perNumero) {
      expect(new Date(p.data + 'T12:00:00Z').getUTCDay()).not.toBe(0);
      expect(p.data <= OGGI).toBe(true);
      if (p.inviatoIl) {
        expect(p.inviatoIl >= p.data && p.inviatoIl <= OGGI).toBe(true);
        expect(new Date(p.inviatoIl + 'T12:00:00Z').getUTCDay()).not.toBe(0);
      }
      expect(calcola(p.voci, p.sconto).totale).toBeGreaterThan(0);
    }
    expect(archivio.ultimoNumero['2026']).toBe(perNumero.at(-1)!.numero);
  });
  test('le partite IVA degli esempi passano il controllo', () => {
    for (const p of archivio.preventivi) if (p.partitaIva) expect(controllaPartitaIva(p.partitaIva)).toBe('ok');
  });
});
