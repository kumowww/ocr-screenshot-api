const { createWorker } = require('tesseract.js');
<<<<<<< HEAD
const { validateRequest, MAX_IMAGE_BYTES } = require('../lib/validate');
const { detectLanguage } = require('../lib/detectLanguage');

const FETCH_TIMEOUT_MS = 10000;

// One warm worker per language inside a serverless instance.
const workers = new Map();

function getWorker(lang) {
  if (!workers.has(lang)) {
    const created = createWorker(lang).catch((err) => {
      workers.delete(lang);
      throw err;
    });
    workers.set(lang, created);
  }
  return workers.get(lang);
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function loadImage(source) {
  if (source.type === 'base64') {
    return Buffer.from(source.value, 'base64');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    let response;
    try {
      response = await fetch(source.value, { signal: controller.signal, redirect: 'error' });
    } catch (err) {
      if (err.name === 'AbortError') throw httpError(408, 'Image download timed out');
      throw httpError(400, 'Could not download the image (redirects are not allowed)');
    }

    if (!response.ok) throw httpError(400, `Failed to fetch image: ${response.status}`);

    const type = response.headers.get('content-type') || '';
    if (!type.startsWith('image/')) throw httpError(400, 'URL does not point to an image');

    const declared = Number(response.headers.get('content-length') || 0);
    if (declared > MAX_IMAGE_BYTES) throw httpError(413, 'Image is larger than 5 MB');

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > MAX_IMAGE_BYTES) throw httpError(413, 'Image is larger than 5 MB');
    return buffer;
  } catch (err) {
    if (err.name === 'AbortError') throw httpError(408, 'Image download timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
=======
>>>>>>> a6f3039934b905934e5606ed235deb165bc46d0e

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

<<<<<<< HEAD
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Only POST is allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({ success: false, error: 'Body must be valid JSON' });
    }
  }

  const check = validateRequest(body);
  if (!check.ok) {
    return res.status(check.status).json({ success: false, error: check.error });
  }

  const startedAt = Date.now();
  try {
    const image = await loadImage(check.source);
    const worker = await getWorker(check.lang);
    const { data } = await worker.recognize(image);
    const text = (data.text || '').trim();

    return res.status(200).json({
      success: true,
      language: detectLanguage(text),
      confidence: Math.round(data.confidence || 0),
      processing_ms: Date.now() - startedAt,
      text,
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, error: err.message });
    }
    console.error('OCR failed:', err);
    return res.status(500).json({ success: false, error: 'OCR failed' });
  }
};
=======
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST requests are allowed' });
  }

  try {
    const { image_url, image_base64, lang = 'eng+deu+rus' } = req.body || {};
    let imageSource = null;

    if (image_base64) {
      imageSource = image_base64.startsWith('data:')
        ? image_base64
        : `data:image/png;base64,${image_base64}`;
    } else if (image_url) {
      const response = await fetch(image_url);
      if (!response.ok) {
        return res.status(400).json({ error: `Failed to fetch image: ${response.status}` });
      }
      const arrayBuffer = await response.arrayBuffer();
      imageSource = Buffer.from(arrayBuffer);
    } else {
      return res.status(400).json({ error: 'Provide image_url or image_base64 in JSON body' });
    }

    const startTime = Date.now();
    const worker = await createWorker(lang);
    const { data } = await worker.recognize(imageSource);
    await worker.terminate();

    const text = (data.text || '').trim();
    const detectedLanguage = detectLanguage(text);

    return res.status(200).json({
      success: true,
      language: detectedLanguage,
      confidence: Math.round(data.confidence || 0),
      processing_ms: Date.now() - startTime,
      text
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

function detectLanguage(text) {
  if (!text) return 'unknown';
  const cyrillic = (text.match(/[а-яА-ЯёЁ]/g) || []).length;
  const germanSpecial = (text.match(/[äöüßÄÖÜ]/g) || []).length;
  const germanWords = (text.match(/\b(und|der|die|das|für|mit|bei|als|ausbildung|bewerbung)\b/gi) || []).length;

  if (cyrillic > 3) return 'ru';
  if (germanSpecial > 0 || germanWords >= 2) return 'de';
  return 'en';
}
>>>>>>> a6f3039934b905934e5606ed235deb165bc46d0e
