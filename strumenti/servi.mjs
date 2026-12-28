// Server statico minimo per provare la pagina in locale (i moduli non si aprono da file).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = fileURLToPath(new URL('../pagina/', import.meta.url));
const tipi = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const porta = Number(process.env.PORTA ?? 4173);

createServer(async (richiesta, risposta) => {
  const percorso = decodeURIComponent(new URL(richiesta.url, 'http://x').pathname);
  const file = join(radice, normalize(percorso.endsWith('/') ? `${percorso}index.html` : percorso));
  if (!file.startsWith(radice)) return risposta.writeHead(403).end();
  try {
    const contenuto = await readFile(file);
    risposta.writeHead(200, { 'Content-Type': tipi[extname(file)] ?? 'application/octet-stream' }).end(contenuto);
  } catch {
    risposta.writeHead(404).end('Non trovato');
  }
}).listen(porta, '127.0.0.1', () => console.log(`Apri http://127.0.0.1:${porta}`));
