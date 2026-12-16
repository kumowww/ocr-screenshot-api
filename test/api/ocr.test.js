const test = require('node:test');
const assert = require('node:assert/strict');

const endpoint = `${process.env.TEST_BASE_URL || 'http://127.0.0.1:3000'}/api/ocr`;

async function post(body) {
  return fetch(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
}

test('rejects a request without image input', async () => {
  const response = await post({lang: 'eng'});
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(typeof body.error, 'string');
});

test('rejects an unsupported OCR language', async () => {
  const response = await post({image_url: 'https://example.com/image.png', lang: 'unsupported'});
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test('rejects a private image URL', async () => {
  const response = await post({image_url: 'http://127.0.0.1/image.png', lang: 'eng'});
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test('rejects unsupported methods', async () => {
  const response = await fetch(endpoint);
  const body = await response.json();

  assert.equal(response.status, 405);
  assert.equal(body.success, false);
});

test('allows CORS preflight requests', async () => {
  const response = await fetch(endpoint, {method: 'OPTIONS'});

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});
