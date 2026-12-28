import { describe, expect, test } from 'vitest';
import { daTesto } from '../src/memoria.js';
import { archivioDiEsempio } from '../src/dati/esempi.js';

describe('quello che resta nel browser', () => {
  test('andata e ritorno senza perdite', () => {
    const a = archivioDiEsempio();
    expect(daTesto(JSON.stringify(a))).toEqual(JSON.parse(JSON.stringify(a)));
  });
  test('dati guasti o manomessi si scartano', () => {
    for (const guasto of [null, '', '{', '{}', '{"preventivi":[{}],"ultimoNumero":{}}', '{"preventivi":"x","ultimoNumero":{}}'])
      expect(daTesto(guasto)).toBeNull();
    const a = archivioDiEsempio();
    (a.preventivi[0]!.voci[0] as { prezzo: unknown }).prezzo = 'gratis';
    expect(daTesto(JSON.stringify(a))).toBeNull();
  });
});
