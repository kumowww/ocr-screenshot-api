# OCR Screenshot & Image Scanner + REST API (`kumowww`)

Web application and serverless REST API for extracting text from screenshots and images with automatic language detection (EN / DE / RU).

## Features
- **Three image input methods**:
  1. File upload (`Drag & Drop` or file picker).
  2. Clipboard paste (`Ctrl + V` / `Cmd + V`).
  3. Direct image URL loading.
- **Automatic language detection**: detects English, German, and Russian text.
- **REST API (`/api/ocr`)**: accepts JSON (`image_url` or `image_base64`) and returns extracted text, detected language, confidence score, and processing time.

## Quick Start
```bash
npm install
npm run dev
```

## Deploy on Vercel
Configured for Vercel (`vercel.json` + `/api/ocr.js`):
1. Push the repository to GitHub (`github.com/kumowww/ocr-screenshot-api`).
2. Import the repository into [Vercel](https://vercel.com) and deploy.

## API Example
```bash
curl -X POST https://your-app.vercel.app/api/ocr \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://example.com/screenshot.png", "lang": "eng+deu+rus"}'
```
