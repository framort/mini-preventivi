import { describe, expect, test } from 'vitest';
import { avviso, cambiaStato, crea, duplica, etichettaNumero, passiPossibili, modificabile, type Archivio } from '../src/preventivo.js';

const vuoto = (): Archivio => ({ preventivi: [], ultimoNumero: {} });
const bozza = { cliente: 'Marta Bassi', oggetto: 'Bagno', voci: [], sconto: 0, note: '' };

describe('numerazione per anno', () => {
  test('parte da 1 e riparte a ogni anno', () => {
    const a = crea(vuoto(), bozza, '2026-11-26');
    const b = crea(a.archivio, bozza, '2026-12-01');
    const c = crea(b.archivio, bozza, '2027-01-04');
    expect([a, b, c].map((x) => etichettaNumero(x.nuovo))).toEqual(['2026/001', '2026/002', '2027/001']);
  });
  test('un numero non si riusa neppure se il preventivo sparisce', () => {
    const a = crea(vuoto(), bozza, '2026-11-26');
    const senza: Archivio = { ...a.archivio, preventivi: [] };
    expect(crea(senza, bozza, '2026-11-26').nuovo.numero).toBe(2);
  });
  test('se il contatore è rimasto indietro vale il numero più alto presente', () => {
    const a = crea(vuoto(), bozza, '2026-11-26');
    const b = crea({ preventivi: a.archivio.preventivi, ultimoNumero: {} }, bozza, '2026-11-26');
    expect(b.nuovo.numero).toBe(2);
  });
  test('la copia ha numero nuovo, è in bozza e non condivide le voci', () => {
    const a = crea(vuoto(), { ...bozza, voci: [{ codice: 'X', categoria: 'c', descrizione: 'd', um: 'mq', prezzo: 1, quantita: 1000, iva: 1000 }] }, '2026-03-02');
    const inviato = cambiaStato(a.nuovo, 'inviato', '2026-03-03');
    const b = duplica({ ...a.archivio, preventivi: [inviato] }, inviato.id, '2026-11-26');
    expect(b.nuovo.stato).toBe('bozza');
    expect(b.nuovo.numero).toBe(2);
    expect(b.nuovo.data).toBe('2026-11-26');
    expect(b.nuovo.inviatoIl).toBeUndefined();
    b.nuovo.voci[0]!.prezzo = 999;
    expect(b.archivio.preventivi.find((p) => p.id === a.nuovo.id)!.voci[0]!.prezzo).toBe(1);
  });
});

describe('stati', () => {
  const nuovo = () => crea(vuoto(), bozza, '2026-10-05').nuovo;
  test('il giro normale', () => {
    const inviato = cambiaStato(nuovo(), 'inviato', '2026-10-06');
    expect(inviato.inviatoIl).toBe('2026-10-06');
    expect(cambiaStato(inviato, 'accettato', '2026-10-09').stato).toBe('accettato');
    expect(cambiaStato(inviato, 'rifiutato', '2026-10-09').stato).toBe('rifiutato');
  });
  test('non si salta e non si torna indietro', () => {
    expect(() => cambiaStato(nuovo(), 'accettato', '2026-10-06')).toThrow();
    const chiuso = cambiaStato(cambiaStato(nuovo(), 'inviato', '2026-10-06'), 'rifiutato', '2026-10-07');
    expect(passiPossibili(chiuso.stato)).toEqual([]);
  });
  test('si modifica solo la bozza', () => {
    expect(modificabile(nuovo())).toBe(true);
    expect(modificabile(cambiaStato(nuovo(), 'inviato', '2026-10-06'))).toBe(false);
  });
});

describe('avvisi', () => {
  const inviato = (il: string) => cambiaStato(crea(vuoto(), bozza, il).nuovo, 'inviato', il);
  test('dopo 15 giorni senza risposta si richiama', () => {
    expect(avviso(inviato('2026-11-12'), '2026-11-26')).toBeNull();
    expect(avviso(inviato('2026-11-11'), '2026-11-26')).toEqual({ tipo: 'richiamare', giorni: 15 });
  });
  test('dopo 30 giorni dalla data l’offerta è scaduta', () => {
    expect(avviso(inviato('2026-10-27'), '2026-11-26')).toEqual({ tipo: 'richiamare', giorni: 30 });
    expect(avviso(inviato('2026-10-26'), '2026-11-26')).toEqual({ tipo: 'scaduto', giorni: 31 });
  });
  test('bozze e chiusi non danno avvisi', () => {
    expect(avviso(crea(vuoto(), bozza, '2026-01-05').nuovo, '2026-11-26')).toBeNull();
  });
});
