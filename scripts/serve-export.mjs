import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = resolve('out');
const types = { '.mp4': 'video/mp4', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf' };
// Match Pages for native media controls. Browsers request a single range when seeking.
function serveVideo(file, size, req, res) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  const partial = match && (match[1] || match[2]);
  let start = 0;
  let end = size - 1;
  res.setHeader('Accept-Ranges', 'bytes');
  if (partial) {
    start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  res.writeHead(partial ? 206 : 200, { 'Content-Type': types['.mp4'], 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file, { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy()).pipe(res);
}

createServer(async (req, res) => {
  try {
    let file = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    // Next on Windows writes nested page segments where Pages uses a dotted filename.
    // Prefer the real export and only translate a missing page segment on Windows.
    if (process.platform === 'win32' && file.endsWith('.__PAGE__.txt')) {
      const nested = file.replace(/(__next\.[\w-]+)((?:\.[\w$-]+)*)\.__PAGE__\.txt$/,
        (_, prefix, segments) => prefix + segments.replaceAll('.', sep) + sep + '__PAGE__.txt');
      if (nested !== file && !(await stat(file).catch(() => undefined))) file = nested;
    }
    const info = await stat(file);
    if (info.isDirectory()) file = resolve(file, 'index.html');
    else if (extname(file) === '.mp4') return serveVideo(file, info.size, req, res);
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(resolve(root, '404.html')));
  }
}).listen(4173, '127.0.0.1');
