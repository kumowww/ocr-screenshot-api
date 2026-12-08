const { createWorker } = require('tesseract.js');
const { validateRequest, MAX_IMAGE_BYTES } = require('../lib/validate');
const { detectLanguage } = require('../lib/detectLanguage');

const FETCH_TIMEOUT_MS = 10000;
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
  const error = new Error(message);
  error.status = status;
  return error;
}

async function loadImage(source) {
  if (source.type === 'base64') return Buffer.from(source.value, 'base64');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    let response;
    try {
      response = await fetch(source.value, { signal: controller.signal, redirect: 'error' });
    } catch (error) {
      if (error.name === 'AbortError') throw httpError(408, 'Image download timed out');
      throw httpError(400, 'Could not download the image (redirects are not allowed)');
    }
    if (!response.ok) throw httpError(400, `Failed to fetch image: ${response.status}`);
    if (!(response.headers.get('content-type') || '').startsWith('image/')) {
      throw httpError(400, 'URL does not point to an image');
    }
    const declaredSize = Number(response.headers.get('content-length') || 0);
    if (declaredSize > MAX_IMAGE_BYTES) throw httpError(413, 'Image is larger than 5 MB');
    const image = Buffer.from(await response.arrayBuffer());
    if (image.length > MAX_IMAGE_BYTES) throw httpError(413, 'Image is larger than 5 MB');
    return image;
  } catch (error) {
    if (error.name === 'AbortError') throw httpError(408, 'Image download timed out');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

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
  if (!check.ok) return res.status(check.status).json({ success: false, error: check.error });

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
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, error: error.message });
    console.error('OCR failed:', error);
    return res.status(500).json({ success: false, error: 'OCR failed' });
  }
};
