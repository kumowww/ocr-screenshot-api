const {test, expect} = require('@playwright/test');

const tinyPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2cAAAAASUVORK5CYII=';

test.beforeEach(async ({page}) => {
  await page.route('https://cdn.jsdelivr.net/**', (route) => route.fulfill({status: 200, body: ''}));
});

test('loads in English and switches interface language and theme', async ({page}) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#heroTitle')).toHaveText(/Get text out of images\.\s*Make it editable\./);
  await expect(page.locator('#statusPill')).toHaveText('Waiting for an image');

  const languageSelect = page.locator('#uiLangSelect');
  await languageSelect.selectOption('de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#heroTag')).toHaveText('BILD ZU TEXT');
  await expect(page.locator('#statusPill')).toHaveText('Warte auf ein Bild');

  await languageSelect.selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('#heroTag')).toHaveText('ИЗОБРАЖЕНИЕ В ТЕКСТ');

  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.locator('#themeToggle').click();
  await expect(root).toHaveAttribute('data-theme', 'light');
});

test('shows image-ready state after selecting a file', async ({page}) => {
  await page.goto('/');
  await page.locator('#fileInput').setInputFiles({
    name: 'pixel.png',
    mimeType: 'image/png',
    buffer: Buffer.from(tinyPng, 'base64'),
  });

  await expect(page.locator('#statusPill')).toHaveText('Ready');
  await expect(page.locator('#previewImg')).toBeVisible();
  await expect(page.locator('#recognizeBtn')).toBeEnabled();
});
