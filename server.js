const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendFile(res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const isAsset = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.css', '.js'].includes(ext);
  const headers = {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
  };
  if (isAsset) {
    headers['Cache-Control'] = ext === '.css' || ext === '.js' ? 'no-cache, must-revalidate' : 'public, max-age=300';
  }
  res.writeHead(statusCode, headers);
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const rawUrl = (req.url || '/').split('?')[0];
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(rawUrl);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidate = path.resolve(ROOT, relativePath);

  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidate, (err, stats) => {
    if (!err && stats.isFile()) {
      sendFile(res, candidate, 200);
      return;
    }

    if (!err && stats.isDirectory()) {
      const dirIndex = path.join(candidate, 'index.html');
      fs.stat(dirIndex, (idxErr, idxStats) => {
        if (!idxErr && idxStats.isFile()) {
          sendFile(res, dirIndex, 200);
        } else {
          serveNotFound(res);
        }
      });
      return;
    }

    const htmlCandidate = `${candidate}.html`;
    fs.stat(htmlCandidate, (htmlErr, htmlStats) => {
      if (!htmlErr && htmlStats.isFile()) {
        sendFile(res, htmlCandidate, 200);
      } else {
        serveNotFound(res);
      }
    });
  });
});

function serveNotFound(res) {
  const notFoundPage = path.join(ROOT, '404.html');
  fs.stat(notFoundPage, (err, stats) => {
    if (!err && stats.isFile()) {
      sendFile(res, notFoundPage, 404);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
  });
}

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
