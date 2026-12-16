const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ocr = require('../../api/ocr');

const port = Number(process.env.PORT || 3000);
const publicDirectory = path.resolve(__dirname, '../../public');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function servePublicFile(pathname, response) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch (_) {
    return false;
  }
  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^[/\\]+/, '');
  const filePath = path.resolve(publicDirectory, relativePath);
  const relative = path.relative(publicDirectory, filePath);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return false;

  let stats;
  try {
    stats = fs.statSync(filePath);
  } catch (_) {
    return false;
  }
  if (!stats.isFile()) return false;

  response.writeHead(200, {
    'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
  });
  response.end(fs.readFileSync(filePath));
  return true;
}

function createResponse(response) {
  let statusCode = 200;
  return {
    setHeader(name, value) {
      response.setHeader(name, value);
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      response.statusCode = statusCode;
      response.setHeader('Content-Type', 'application/json; charset=utf-8');
      response.end(JSON.stringify(body));
      return this;
    },
    end() {
      response.statusCode = statusCode;
      response.end();
    },
  };
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (request.method === 'GET' && servePublicFile(url.pathname, response)) {
    return;
  }
  if (url.pathname !== '/api/ocr') {
    response.writeHead(404);
    response.end();
    return;
  }

  const chunks = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString();
    let body;
    if (rawBody) {
      try {
        body = JSON.parse(rawBody);
      } catch (_) {
        response.writeHead(400, {'Content-Type': 'application/json; charset=utf-8'});
        response.end(JSON.stringify({success: false, error: 'Body must be valid JSON'}));
        return;
      }
    }
    ocr({...request, body}, createResponse(response));
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Integration test server listening on http://127.0.0.1:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
