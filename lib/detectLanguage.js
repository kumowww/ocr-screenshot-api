const DE_WORDS = new Set([
  'und', 'der', 'die', 'das', 'für', 'mit', 'bei', 'als', 'ist', 'nicht', 'von', 'zu',
  'ein', 'eine', 'sie', 'wir', 'auch', 'oder', 'dem', 'den', 'des', 'im', 'auf', 'werden', 'sich'
]);

const EN_WORDS = new Set([
  'the', 'and', 'of', 'to', 'is', 'are', 'for', 'with', 'that', 'this', 'you',
  'your', 'be', 'on', 'at', 'or', 'by', 'from', 'it', 'not', 'have', 'was'
]);

// Returns 'ru', 'de', 'en' or 'unknown'. A simple heuristic, good enough for clean text.
function detectLanguage(text) {
  if (!text || !text.trim()) return 'unknown';

  const cyrillic = (text.match(/[а-яё]/gi) || []).length;
  const latin = (text.match(/[a-zäöüß]/gi) || []).length;
  if (cyrillic > 3 && cyrillic >= latin) return 'ru';

  const words = text.toLowerCase().match(/[a-zäöüß]+/g) || [];
  let de = (text.match(/[äöüß]/gi) || []).length;
  let en = 0;
  for (const word of words) {
    if (DE_WORDS.has(word)) de += 1;
    if (EN_WORDS.has(word)) en += 1;
  }

  if (de === 0 && en === 0) return cyrillic > 0 ? 'ru' : 'unknown';
  return de > en ? 'de' : 'en';
}

module.exports = { detectLanguage };
