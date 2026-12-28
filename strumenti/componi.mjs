// Cornici e testi comuni alle immagini composte (copertina, «coppia», telefoni).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { RADICE } from './browser.mjs';

const FONT = [['S', 700, 'serif-700'], ['T', 400, 'sans-400'], ['T', 600, 'sans-600']];

async function testa() {
  const facce = await Promise.all(FONT.map(async ([nome, peso, file]) =>
    `@font-face{font-family:${nome};font-weight:${peso};src:url(data:font/woff2;base64,${(await readFile(join(RADICE, `pagina/font/${file}.woff2`))).toString('base64')})}`));
  return `<meta charset="utf-8"><style>${facce.join('')}
*{margin:0;box-sizing:border-box}body{font-family:T;color:#12211b;overflow:hidden;position:relative}h1{font:700 68px/1.05 S;letter-spacing:-.015em}p{font-size:34px;line-height:1.3;color:#5d675f}
.tel{position:absolute;border-radius:54px;background:linear-gradient(135deg,#d9dce1,#6b7079 30%,#c9ccd2 70%,#555a63);padding:5px;box-shadow:0 40px 60px -30px rgba(0,0,0,.55)}
.tel>div{border-radius:50px;background:#07090d;padding:10px}.tel img{display:block;width:100%;border-radius:40px}
.pc{position:absolute;border-radius:18px;background:#1b1e24;padding:12px;box-shadow:0 50px 70px -40px rgba(0,0,0,.6)}.pc img{display:block;width:100%;border-radius:6px}
.et{position:absolute;right:24px;bottom:24px;background:rgba(8,12,24,.72);color:#fff;border-radius:99px;padding:8px 20px;font:600 22px T}</style>`;
}

export const uri = (png) => `data:image/png;base64,${Buffer.from(png).toString('base64')}`;
export const telefono = (png, stile) => `<div class="tel" style="${stile}"><div><img src="${uri(png)}"></div></div>`;
export const portatile = (png, stile) => `<div class="pc" style="${stile}"><img src="${uri(png)}"></div>`;
export const etichetta = '<span class="et">Codice vero · dati inventati</span>';
export const filo = '<svg width="440" height="24" style="margin-top:36px"><path d="M10 12H430" stroke="#e8301a" stroke-width="3"/><circle cx="10" cy="12" r="7" fill="#12211b"/><circle cx="430" cy="12" r="7" fill="#12211b"/></svg>';

/** Disegna `html` in una tela di misura data e la salva in immagini/. */
export async function componi(browser, nome, w, h, html, stileCorpo = '') {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  await page.setContent(`${await testa()}<body style="width:${w}px;height:${h}px;${stileCorpo}">${html}</body>`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(RADICE, 'immagini', `${nome}.png`), omitBackground: true });
  await page.close();
  console.log(`immagini/${nome}.png`);
}
