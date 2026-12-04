const test = require('node:test');
const assert = require('node:assert/strict');
const { detectLanguage } = require('../lib/detectLanguage');

test('detects Russian text', () => {
  assert.equal(detectLanguage('Привет, это тест распознавания текста на экране.'), 'ru');
});

test('detects German text', () => {
  assert.equal(detectLanguage('Die Bewerbung für die Stelle ist nicht mehr aktuell und wir bitten um Antwort.'), 'de');
});

test('detects English text', () => {
  assert.equal(detectLanguage('The quick brown fox jumps over the lazy dog and it is fast.'), 'en');
});

test('returns unknown for empty or digit-only input', () => {
  assert.equal(detectLanguage(''), 'unknown');
  assert.equal(detectLanguage('   '), 'unknown');
  assert.equal(detectLanguage('12345 67890'), 'unknown');
});
