# OCR Screenshot & Image Scanner

A small browser-based OCR app and Vercel serverless API for extracting text from screenshots and images. English, German, and Russian are supported.

## Features

- Choose an image file, drag and drop it, paste a screenshot with Ctrl+V / Cmd+V, or enter an image URL.
- Recognize local files and clipboard images in the browser with Tesseract.js; image URLs are processed by `/api/ocr`.
- Show the detected language, confidence, and extracted text, with a copy button.
- Dark-first interface, responsive layout, and a moon/sun theme switch whose preference is saved locally.
- Image uploads are limited to 5 MB. URL inputs must be public HTTP(S) image URLs.

## Run locally

```bash
npm install
npx vercel dev
```

Open http://localhost:3000. You can also run the unit tests with `npm test`.

## Tests

Run the unit tests with `npm test`. Browser integration checks use Playwright; HTTP API checks use Node.js's built-in test runner and `fetch`:

```bash
npm install
npx playwright install chromium
npm run test:integration
```

The integration command starts a local test server that serves the page and invokes the actual `/api/ocr` handler, then runs browser and HTTP contract checks. API tests cover method handling, CORS preflight, and request validation without making external image requests. Newman was intentionally omitted because its dependency tree included critical and high-severity audit findings; the API tests use built-in Node.js instead.

## Deploy to Vercel

Import this repository into Vercel with the framework preset set to **Other**. The `vercel.json` configuration serves the app from `public/` and exposes the function at `/api/ocr`.

## API

`POST /api/ocr`, JSON body:

```json
{ "image_url": "https://example.com/image.png", "lang": "eng+deu+rus" }
```

Alternatively, send `image_base64` with a base64 string or `data:image/...;base64,...` value. Supported OCR language codes are `eng`, `deu`, and `rus` (combine with `+`). The API returns `language`, `confidence`, `processing_ms`, and `text`.

## Notes

- Browser OCR downloads the selected Tesseract language data on first use, so that first scan can take a little longer.
- URL OCR runs on Vercel and rejects private/local addresses and redirects. Serverless duration and memory limits depend on your Vercel plan.
- Results are approximate; image quality and text size affect accuracy.

## Author

[github.com/kumowww](https://github.com/kumowww)
