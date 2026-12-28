// Rifà le immagini del README e le copertine, con scatti veri della pagina.
//   npm run build && npm run immagini
import { join } from 'node:path';
import { aspetta, conBrowser, RADICE } from './browser.mjs';
import { componi, etichetta, filo, portatile, telefono } from './componi.mjs';

await conBrowser(async ({ browser, apri, base }) => {
  const prepara = async (opzioni, fai, ancora = '') => {
    const page = await apri(opzioni);
    if (ancora) await page.goto(`${base}${ancora}`, { waitUntil: 'networkidle0' });
    for (const passo of fai ?? []) { await page.evaluate(passo); await aspetta(200); }
    return page;
  };
  const scatto = async (...a) => {
    const page = await prepara(...a);
    const png = await page.screenshot();
    await page.browserContext().close();
    return png;
  };
  const salva = async (nome, ...a) => {
    const page = await prepara(...a);
    await page.screenshot({ path: join(RADICE, 'immagini', `${nome}.png`) });
    await page.browserContext().close();
    console.log(`immagini/${nome}.png`);
  };

  await salva('preventivo', { w: 1440, dpr: 1.5 });
  await salva('archivio', { w: 1440, dpr: 1.5, tema: 'dark' }, [], '#archivio');

  const pc = await scatto({ w: 1440, dpr: 1.5 });
  const giorno = await scatto({ w: 390, dpr: 2 });
  const voci = await scatto({ w: 390, dpr: 2 }, ["window.scrollTo(0, document.querySelector('.voci').offsetTop - 12)"]);
  const foglio = await scatto({ w: 390, dpr: 2, tema: 'dark' }, [
    "document.querySelector('[data-azione=mostra][data-cosa=foglio]').click()",
    "window.scrollTo(0, document.querySelector('#foglio').getBoundingClientRect().top + window.scrollY - 10)",
  ]);
  const pagina = await apri({ w: 1440 });
  const totale = await pagina.$eval('#totale', (e) => e.textContent);
  await pagina.browserContext().close();

  await componi(browser, 'telefono', 900, 900, telefono(voci, 'left:40px;top:20px;width:390px') + telefono(foglio, 'left:470px;top:20px;width:390px'));

  await componi(browser, 'copertina', 1600, 900, `
    <div style="position:absolute;left:80px;top:96px;width:520px"><h1>Preventivi<br>edili</h1><p style="margin-top:24px">Un preventivo in un minuto.<br>Il foglio si compila da solo.</p>${filo}
    <p style="margin-top:20px;font:700 56px S;color:#12211b">${totale}</p><p style="font-size:26px">un bagno, sconto e IVA compresi</p></div>
    ${portatile(pc, 'left:640px;top:100px;width:920px')}${telefono(giorno, 'left:540px;top:380px;width:270px')}${etichetta}`, 'background:#f6f3ed');

  await componi(browser, 'coppia', 820, 900, `
    <div style="position:absolute;left:56px;top:56px;right:56px"><h1>Preventivi edili</h1><p style="margin-top:12px">Si compila da solo, pronto da stampare.<br>Conti esatti al centesimo.</p></div>
    ${portatile(pc, 'left:-190px;top:330px;width:980px')}${telefono(giorno, 'left:56px;top:500px;width:270px')}${etichetta}`, 'background:#f6f3ed;border-radius:36px');
});
