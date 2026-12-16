const {test, expect} = require('@playwright/test');

const tinyPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2cAAAAASUVORK5CYII=';

test.beforeEach(async ({page}) => {
  await page.route('https://cdn.jsdelivr.net/**', (route) => route.fulfill({status: 200, body: ''}));
});

test('loads in English and switches interface language and theme', async ({page}) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', {name: 'Get text out of images. Make it editable.'})).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Waiting for an image');

  await page.getByRole('combobox', {name: 'Interface language'}).selectOption('de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', {name: '1. Bild hinzufügen'})).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Warte auf ein Bild');

  await page.getByRole('combobox', {name: 'Sprache der Benutzeroberfläche'}).selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', {name: '1. Добавьте изображение'})).toBeVisible();

  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', {name: 'Сменить тему'}).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
});

test('shows image-ready state after selecting a file', async ({page}) => {
  await page.goto('/');
  await page.locator('#fileInput').setInputFiles({
    name: 'pixel.png',
    mimeType: 'image/png',
    buffer: Buffer.from(tinyPng, 'base64'),
  });

  await expect(page.getByRole('status')).toHaveText('Image ready');
  await expect(page.locator('#preview')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Recognize'})).toBeEnabled();
});
