const { createWorker } = require('tesseract.js');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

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
