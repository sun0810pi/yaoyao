// Máy chủ nhỏ để xem thử trên máy: npm run dev
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const D = path.join(import.meta.dirname, 'dist');
const M = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const cong = process.env.PORT || 3000;
createServer(async (q, r) => {
  const u = path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/[\\/]$/, '');
  for (const f of [u, u + '.html', u + '/index.html']) {
    const dd = path.join(D, f);
    if (!dd.startsWith(D)) break;
    try { const b = await readFile(dd); r.writeHead(200, { 'content-type': M[path.extname(dd)] || 'application/octet-stream' }); return r.end(b); } catch {}
  }
  r.writeHead(404, { 'content-type': M['.html'] }); r.end(await readFile(path.join(D, '404.html')));
}).listen(cong, () => console.log(`Mở http://localhost:${cong}`));
