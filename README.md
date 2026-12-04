<<<<<<< HEAD
# OCR Screenshot & Image Scanner + REST API

Web app and serverless REST API for extracting text from screenshots and images.
Languages: English, German and Russian, detected automatically.

## Features

- Three ways to add an image: file upload (drag & drop or file picker), clipboard paste (Ctrl+V / Cmd+V), image URL.
- Files and pasted images are scanned in the browser with Tesseract.js (no server needed).
- Image URLs are scanned on the server (`POST /api/ocr`), so the browser does not need CORS access to the image.
- Language detection: `de`, `en`, `ru` or `unknown`.
- Input checks: allowed languages only, images up to 5 MB, public http(s) URLs only.

## Project structure

```
api/ocr.js              Serverless function, POST /api/ocr
lib/validate.js         Request validation and URL safety checks
lib/detectLanguage.js   Language detection heuristic
public/index.html       Web interface (served at /)
test/                   Unit tests (node:test)
vercel.json             Output directory and function limits
.github/workflows/      CI: runs the unit tests on every push
```

## Tests

```bash
npm install
npm test
```

## Run locally

```bash
npm install
npm i -g vercel
vercel dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. Push the repository to GitHub.
2. In Vercel: "Add New Project", import the repository, keep the framework as "Other", deploy.
3. `vercel.json` sets `outputDirectory` to `public`, so the web UI is served at `/` and the API at `/api/ocr`.

## API

`POST /api/ocr` with `Content-Type: application/json`.

Body, one of:
- `image_url`: public http(s) URL of a PNG, JPEG or other image
- `image_base64`: base64 image data, with or without a `data:image/...;base64,` prefix

Optional `lang`: any combination of `eng`, `deu`, `rus` joined with `+`. Default: `eng+deu+rus`.

```bash
curl -X POST https://YOUR_DOMAIN/api/ocr \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://example.com/screenshot.png", "lang": "eng+deu"}'
```

Success (200):

```json
{ "success": true, "language": "de", "confidence": 91, "processing_ms": 2350, "text": "..." }
```

Errors: 400 invalid input, 405 wrong method, 408 image download timed out, 413 image larger than 5 MB, 500 OCR failed.

## Limits

- Serverless functions have a time limit. `vercel.json` sets 60 seconds; check the limit of your Vercel plan.
- Language data is downloaded on the first request of a new instance, so the first call can be slow.
- Recognition quality depends on resolution and font. Clean screenshots work best.
- URLs that point to localhost or private networks are refused.

## Author

[github.com/kumowww](https://github.com/kumowww)
=======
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
>>>>>>> a6f3039934b905934e5606ed235deb165bc46d0e
