# Textlens — OCR Screenshot & Image Scanner

Textlens extracts text from screenshots and images. Use it in your browser or send an image to the Vercel API.

The interface is available in English, German, and Russian. OCR supports 12 languages.

## Features

- Upload, drag and drop, or paste an image from the clipboard.
- Recognize an image from a public HTTP(S) URL.
- Run OCR in the browser for local images or through the API for image URLs.
- Choose an OCR language or use automatic detection for English, German, and Russian.
- View the recognized text, detected language, and confidence; copy the result.
- Switch between dark and light themes. Your theme and interface language preferences are saved locally.
- Image uploads are limited to 5 MB.

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npx vercel dev
```

Open http://localhost:3000. Run the tests with:

```bash
npm test
```

## Tests

Run the unit tests with `npm test`. Browser integration checks use Playwright; HTTP API checks use Node.js's built-in test runner and `fetch`:

```bash
npm install
npx playwright install chromium
npm run test:integration
```

The integration command starts a local test server that serves the page and invokes the actual `/api/ocr` handler, then runs browser and HTTP contract checks. API tests cover method handling, CORS preflight, and request validation without making external image requests. Newman was intentionally omitted because its dependency tree included critical and high-severity audit findings; the API tests use built-in Node.js instead.

## Deploy to Vercel

Import this repository into Vercel and set the framework preset to **Other**. The `vercel.json` configuration serves the app from `public/` and configures the `/api/ocr` function.

## API

Send a `POST` request to `/api/ocr` with a JSON body containing an image URL:

```json
{
  "image_url": "https://example.com/image.png",
  "lang": "eng+deu+rus"
}
```

Alternatively, provide `image_base64` as a base64 string or a `data:image/...;base64,...` value.

Supported OCR language codes: `eng`, `rus`, `deu`, `spa`, `fra`, `ita`, `por`, `pol`, `ukr`, `tur`, `jpn`, and `chi_sim`. Combine codes with `+` to recognize multiple languages.

The API returns `language`, `confidence`, `processing_ms`, and `text`.

## Notes

- The browser downloads Tesseract language data on first use; the first scan may take longer.
- Interface translations are in `public/locales/languages.js`.
- The site icon is `public/favicon.svg`.
- URL OCR rejects private or local addresses and redirects. Vercel function limits depend on your plan.
- OCR results may vary with image quality and text size.

## Author

[github.com/kumowww](https://github.com/kumowww)
