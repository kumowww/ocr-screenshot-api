const SUPPORTED_LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'rus', label: 'Russian (Русский)' },
  { code: 'deu', label: 'German (Deutsch)' },
  { code: 'spa', label: 'Spanish (Español)' },
  { code: 'fra', label: 'French (Français)' },
  { code: 'ita', label: 'Italian (Italiano)' },
  { code: 'por', label: 'Portuguese (Português)' },
  { code: 'pol', label: 'Polish (Polski)' },
  { code: 'ukr', label: 'Ukrainian (Українська)' },
  { code: 'tur', label: 'Turkish (Türkçe)' },
  { code: 'jpn', label: 'Japanese (日本語)' },
  { code: 'chi_sim', label: 'Chinese Simplified (中文 简体)' },
];

const ALLOWED_LANGS = SUPPORTED_LANGUAGES.map((l) => l.code);
const DEFAULT_LANG = 'eng+deu+rus';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// 'eng+deu' -> 'eng+deu'. Unknown codes return null.
function normalizeLang(lang) {
  if (lang === undefined || lang === null || lang === '') return DEFAULT_LANG;
  if (typeof lang !== 'string') return null;
  const parts = [...new Set(lang.split('+').map((p) => p.trim()).filter(Boolean))];
  if (parts.length === 0 || parts.some((p) => !ALLOWED_LANGS.includes(p))) return null;
  return parts.join('+');
}

// Only public http(s) URLs. Blocks localhost, private networks, link-local and file: URLs.
function isSafeImageUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch (_) {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  const host = url.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.includes(':')) return false;
  if (host === '0.0.0.0') return false;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
  return true;
}

// Approximate decoded size of a base64 string in bytes.
function estimateBase64Bytes(b64) {
  const clean = b64.replace(/\s/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - padding;
}

function fail(status, error) {
  return { ok: false, status, error };
}

function validateRequest(body) {
  const input = body || {};

  const lang = normalizeLang(input.lang);
  if (!lang) {
    return fail(400, `Unsupported lang. Use ${ALLOWED_LANGS.join(', ')} joined with "+", e.g. "eng+deu"`);
  }

  if (input.image_base64 !== undefined) {
    if (typeof input.image_base64 !== 'string') return fail(400, 'image_base64 must be a string');
    const payload = input.image_base64.startsWith('data:')
      ? input.image_base64.split(',')[1] || ''
      : input.image_base64;
    if (!payload) return fail(400, 'image_base64 is empty');
    if (estimateBase64Bytes(payload) > MAX_IMAGE_BYTES) return fail(413, 'Image is larger than 5 MB');
    return { ok: true, lang, source: { type: 'base64', value: payload } };
  }

  if (input.image_url !== undefined) {
    if (typeof input.image_url !== 'string' || !isSafeImageUrl(input.image_url)) {
      return fail(400, 'image_url must be a public http(s) URL');
    }
    return { ok: true, lang, source: { type: 'url', value: input.image_url } };
  }

  return fail(400, 'Provide image_url or image_base64 in the JSON body');
}

module.exports = {
  SUPPORTED_LANGUAGES,
  ALLOWED_LANGS,
  DEFAULT_LANG,
  MAX_IMAGE_BYTES,
  normalizeLang,
  isSafeImageUrl,
  estimateBase64Bytes,
  validateRequest,
};
