const test = require('node:test');
const assert = require('node:assert/strict');
const {
  MAX_IMAGE_BYTES,
  normalizeLang,
  isSafeImageUrl,
  estimateBase64Bytes,
  validateRequest,
} = require('../lib/validate');

test('normalizeLang uses the default and removes duplicates', () => {
  assert.equal(normalizeLang(undefined), 'eng+deu+rus');
  assert.equal(normalizeLang('deu+eng+deu'), 'deu+eng');
});

test('normalizeLang rejects unknown codes and wrong types', () => {
  assert.equal(normalizeLang('fra'), null);
  assert.equal(normalizeLang(42), null);
});

test('isSafeImageUrl accepts public http(s) URLs', () => {
  assert.equal(isSafeImageUrl('https://example.com/a.png'), true);
  assert.equal(isSafeImageUrl('http://example.org/shot.jpg'), true);
});

test('isSafeImageUrl rejects local, private and non-http URLs', () => {
  const unsafe = [
    'http://localhost/a.png',
    'http://127.0.0.1/a.png',
    'http://192.168.1.5/a.png',
    'http://10.0.0.2/a.png',
    'http://172.20.0.1/a.png',
    'http://169.254.169.254/latest',
    'http://[::1]/a.png',
    'file:///etc/passwd',
    'not a url',
  ];
  for (const url of unsafe) {
    assert.equal(isSafeImageUrl(url), false, url);
  }
});

test('estimateBase64Bytes returns the decoded size', () => {
  assert.equal(estimateBase64Bytes('AAAA'), 3);
  assert.equal(estimateBase64Bytes('AAA='), 2);
  assert.equal(estimateBase64Bytes('AA=='), 1);
});

test('validateRequest requires image_url or image_base64', () => {
  const result = validateRequest({});
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test('validateRequest rejects unsupported languages', () => {
  const result = validateRequest({ image_url: 'https://example.com/a.png', lang: 'xxx' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test('validateRequest accepts base64 and strips the data URL prefix', () => {
  const result = validateRequest({ image_base64: 'data:image/png;base64,AAAA', lang: 'deu' });
  assert.equal(result.ok, true);
  assert.equal(result.source.type, 'base64');
  assert.equal(result.source.value, 'AAAA');
  assert.equal(result.lang, 'deu');
});

test('validateRequest rejects oversized base64 images', () => {
  const big = 'A'.repeat(Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 8);
  const result = validateRequest({ image_base64: big });
  assert.equal(result.ok, false);
  assert.equal(result.status, 413);
});

test('validateRequest refuses private URLs', () => {
  const result = validateRequest({ image_url: 'http://192.168.0.10/a.png' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});
