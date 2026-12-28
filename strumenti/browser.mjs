// Server di prova e browser senza finestra, per le immagini e le prove a schermo.
// Serve puppeteer-core (npm i --no-save puppeteer-core) e un Chrome o Edge già installato:
// il percorso si può dare con la variabile BROWSER.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RADICE = fileURLToPath(new URL('..', import.meta.url));

function puppeteer() {
  for (const da of [join(RADICE, 'x.js'), join(RADICE, '..', 'strumenti', 'x.js')]) {
    try { return createRequire(da)('puppeteer-core'); } catch { /* si prova il prossimo */ }
  }
  throw new Error('Manca puppeteer-core: npm i --no-save puppeteer-core');
}

function eseguibile() {
  const trovato = [
    process.env.BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => p && existsSync(p));
  if (!trovato) throw new Error('Nessun browser trovato: indicalo con la variabile BROWSER.');
  return trovato;
}

const TIPI = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

/** Apre server e browser, li passa a `lavoro` e li chiude comunque vada. */
export async function conBrowser(lavoro) {
  const cartella = join(RADICE, 'pagina');
  const server = createServer(async (richiesta, risposta) => {
    const p = new URL(richiesta.url, 'http://x').pathname;
    const file = p.endsWith('/') ? `${p}index.html` : p;
    try {
      const corpo = await readFile(join(cartella, file));
      risposta.writeHead(200, { 'Content-Type': TIPI[extname(file)] ?? 'application/octet-stream' }).end(corpo);
    } catch {
      risposta.writeHead(404).end();
    }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await puppeteer().launch({ executablePath: eseguibile(), headless: true });
  const base = `http://127.0.0.1:${server.address().port}/`;

  /** Una pagina pulita: larghezza, tema, movimento ridotto; `prima` gira prima del caricamento. */
  async function apri({ w, h = w < 700 ? 844 : 900, dpr = 1, tema = 'light', fermo = true, prima } = {}) {
    const contesto = await browser.createBrowserContext();
    const page = await contesto.newPage();
    page.errori = [];
    page.on('pageerror', (e) => page.errori.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') page.errori.push(m.text()); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: tema }, { name: 'prefers-reduced-motion', value: fermo ? 'reduce' : 'no-preference' }]);
    if (prima) await prima(page);
    await page.goto(base, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await aspetta(150);
    return page;
  }

  try {
    return await lavoro({ browser, apri, base });
  } finally {
    await browser.close();
    server.close();
  }
}

export const aspetta = (ms) => new Promise((ok) => setTimeout(ok, ms));
