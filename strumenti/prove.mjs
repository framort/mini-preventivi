// Prove a schermo: tastiera su tutta la pagina e movimento ridotto.
//   npm run build && node strumenti/prove.mjs [cartella per gli scatti]
import { join } from 'node:path';
import { aspetta, conBrowser } from './browser.mjs';

const scatti = process.argv[2];
let guasti = 0;
const esito = (ok, cosa, dettaglio = '') => {
  if (!ok) guasti++;
  console.log(`${ok ? 'ok  ' : 'KO  '} ${cosa}${dettaglio ? `  ${dettaglio}` : ''}`);
};

const fuoco = () => {
  const e = document.activeElement;
  if (!e || e === document.body) return { chi: 'nessuno', visibile: false, coperto: false };
  const nome = (e.getAttribute('aria-label') ?? (e.labels?.[0]?.textContent || e.textContent) ?? '').trim().replace(/\s+/g, ' ').slice(0, 40) || e.id;
  const r = e.getBoundingClientRect();
  const sopra = r.height < innerHeight / 2 ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : e;
  return { chi: `${e.tagName.toLowerCase()} ${nome}`, visibile: getComputedStyle(e).outlineStyle !== 'none', coperto: !(e === sopra || e.contains(sopra) || sopra?.closest('label')?.contains(e)) };
};

await conBrowser(async ({ apri, base }) => {
  for (const w of [1440, 390]) {
    for (const vista of ['componi', 'archivio', 'listino']) {
      const page = await apri({ w });
      await page.goto(`${base}#${vista}`, { waitUntil: 'networkidle0' });
      const giro = [];
      for (let i = 0; i < 220; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(fuoco);
        if (giro.length > 3 && f.chi === giro[0].chi) break;
        giro.push(f);
      }
      const senza = giro.filter((f) => !f.visibile && f.chi !== 'nessuno');
      const coperti = giro.filter((f) => f.coperto && f.chi !== 'nessuno');
      esito(!senza.length, `${w} ${vista}: ${giro.length} tappe col Tab, fuoco sempre disegnato`, senza.slice(0, 4).map((f) => f.chi).join(' | '));
      esito(!coperti.length, `${w} ${vista}: il fuoco non finisce sotto le barre`, coperti.slice(0, 4).map((f) => f.chi).join(' | '));
      await page.browserContext().close();
    }
  }

  const page = await apri({ w: 1440 });
  const su = async (selettore, tasto = 'Enter') => {
    await page.$eval(selettore, (e) => e.focus());
    await page.keyboard.press(tasto);
    await aspetta(150);
    return (await page.evaluate(fuoco)).chi;
  };
  const nonPerso = async (selettore, cosa) => {
    const chi = await su(selettore);
    esito(chi !== 'nessuno', `${cosa}: il fuoco non si perde`, chi);
    return chi;
  };

  await nonPerso('[data-azione=lavoro][data-id=tinta]', 'lavoro pronto');
  await nonPerso('.riga .togli', 'togli una voce');
  await nonPerso('#avviso button', 'annulla');
  await nonPerso('[data-azione=scegli]', 'apri il listino');
  esito(await page.evaluate(() => !!document.activeElement.closest('#scelta')), 'il listino si apre col fuoco dentro');
  await page.keyboard.press('Escape');
  await aspetta(150);
  esito(await page.$eval('[data-azione=scegli]', (e) => e === document.activeElement), 'Esc chiude il listino e torna al pulsante');
  await su('[data-azione=scegli]');
  await nonPerso('#scelta [data-azione=aggiungi]', 'voce dal listino');
  await nonPerso('[data-azione=duplica]', 'duplica');
  await nonPerso('[data-azione=nuovo]', 'nuovo');
  await nonPerso('[data-azione=stato]', 'segna come inviato');
  await nonPerso('#tema', 'tema');
  await nonPerso('#azzera', 'ricomincia');
  await nonPerso('[data-vista=archivio]', 'vai all’archivio');
  await nonPerso('[data-azione=filtro][data-stato=inviato]', 'filtro');
  await nonPerso('[data-azione=apri]', 'apri un preventivo');
  esito(!page.errori.length, 'nessun errore in console', page.errori.slice(0, 3).join(' | '));
  await page.browserContext().close();

  const stretta = await apri({ w: 390 });
  await stretta.$eval('[data-azione=mostra]', (e) => e.focus());
  await stretta.keyboard.press('Enter');
  await aspetta(150);
  esito((await stretta.evaluate(fuoco)).chi.includes('Torna alle voci'), 'telefono: da «Vedi il foglio» il fuoco va su «Torna alle voci»');
  await stretta.browserContext().close();

  for (const fermo of [true, false]) {
    const p = await apri({ w: 1440, fermo });
    await p.click('[data-azione=lavoro][data-id=tinta]');
    const quante = await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getAnimations().length))));
    esito(fermo ? quante === 0 : quante > 0, `${fermo ? 'movimento ridotto' : 'movimento normale'}: ${quante} animazioni`);
    if (scatti) await p.screenshot({ path: join(scatti, fermo ? 'movimento-ridotto.png' : 'movimento-normale.png') });
    await p.browserContext().close();
  }
});

console.log(guasti ? `${guasti} prove non superate` : 'Tutte le prove superate.');
process.exitCode = guasti ? 1 : 0;
