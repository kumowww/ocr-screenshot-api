# OCR Screenshot & Image Scanner

A browser-based OCR app and Vercel serverless API for extracting text from screenshots and images. The interface is available in English, German, and Russian; OCR supports 12 languages.

## Features

- Choose an image file, drag and drop it, paste a screenshot with Ctrl+V / Cmd+V, or enter an image URL.
- Recognize local files and clipboard images in the browser with Tesseract.js; image URLs are processed by `/api/ocr`.
- Select a language for OCR or use automatic detection across English, German, and Russian.
- Show the detected language, confidence, and extracted text, with a copy button.
- Dark-first interface, responsive layout, and a moon/sun theme switch whose preference is saved locally.
- Image uploads are limited to 5 MB. URL inputs must be public HTTP(S) image URLs.

## Run locally

```bash
npm install
npx vercel dev
```

Open http://localhost:3000. You can also run the unit tests with `npm test`.

## Deploy to Vercel

Import this repository into Vercel with the framework preset set to **Other**. The `vercel.json` configuration serves the app from `public/` and exposes the function at `/api/ocr`.

## API

`POST /api/ocr`, JSON body:

```json
{ "image_url": "https://example.com/image.png", "lang": "eng+deu+rus" }
```

Alternatively, send `image_base64` with a base64 string or `data:image/...;base64,...` value. Supported OCR language codes are `eng`, `rus`, `deu`, `spa`, `fra`, `ita`, `por`, `pol`, `ukr`, `tur`, `jpn`, and `chi_sim`; combine codes with `+` to recognize multiple languages. The API returns `language`, `confidence`, `processing_ms`, and `text`.

## Notes

- Browser OCR downloads the selected Tesseract language data on first use, so that first scan can take a little longer.
- Interface translations are maintained in `public/locales/languages.js`.
- URL OCR runs on Vercel and rejects private/local addresses and redirects. Serverless duration and memory limits depend on your Vercel plan.
- Results are approximate; image quality and text size affect accuracy.

## Author

[github.com/kumowww](https://github.com/kumowww)
