import http from 'node:http'; import https from 'node:https'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
// Only public/ is served (and deployed); notes, this server and the local certificate stay outside it
const root = path.join(here, 'public');
const port = +process.env.PORT || 5210;
const httpsPort = port + 1;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function handler(req, res) {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  // Never serve dotfiles or dot-folders (the local certificate lives in .cert)
  if (p.split('/').some((seg) => seg.startsWith('.'))) { res.writeHead(404).end('Not found'); return; }
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': (types[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' }).end(d);
  });
}

const ip = Object.values(os.networkInterfaces()).flat().find((i) => i.family === 'IPv4' && !i.internal)?.address;
http.createServer(handler).listen(port, '0.0.0.0', () => {
  console.log(`Portfolio concept: http://localhost:${port}` + (ip ? `  |  same Wi-Fi: http://${ip}:${port}` : ''));
});

// Optional HTTPS for phone testing. The certificate is self-signed, so the phone shows a one-time warning.
const key = path.join(here, '.cert', 'key.pem');
const cert = path.join(here, '.cert', 'cert.pem');
if (fs.existsSync(key) && fs.existsSync(cert)) {
  https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, handler).listen(httpsPort, '0.0.0.0', () => {
    console.log(`HTTPS: https://${ip ?? 'localhost'}:${httpsPort}`);
  });
}
