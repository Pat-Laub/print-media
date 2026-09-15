const { test, expect } = require('@playwright/test');

const deck = '/docs/index.slides.html';

async function open(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => document.documentElement.classList.contains('print-media-ready'));
}

test.describe('live deck', () => {
  test('shows the live media and hides every still', async ({ page }) => {
    await open(page, deck);
    await expect(page.locator('.print-media-live')).toHaveCount(5);
    for (const still of await page.locator('.print-media-static').all()) {
      await expect(still).toBeHidden();
    }
    await expect(page.locator('#live-chart')).toHaveAttribute('src', /chart\.png$/);
  });

  test('leaves an opted-out image alone', async ({ page }) => {
    await open(page, deck);
    await expect(page.locator('#opted-out')).toHaveCount(1);
    await expect(page.locator('#opted-out').locator('xpath=ancestor::*[contains(concat(" ",@class," ")," print-media ")]')).toHaveCount(0);
  });
});

test.describe('print view', () => {
  test('swaps in the still for every route', async ({ page }) => {
    await open(page, deck + '?print-pdf');
    const stills = page.locator('.print-media-static img');
    await expect(stills).toHaveCount(5);
    for (const live of await page.locator('.print-media-live').all()) {
      await expect(live).toBeHidden();
    }
    await expect(page.locator('.print-media-static img[src$="chart-print.png"]')).toHaveCount(1);
    await expect(page.locator('.print-media-static img[src$="spinner.print.png"]')).toHaveCount(1);
    await expect(page.locator('.print-media-static img[src$="demo-print.png"]')).toHaveCount(1);
    await expect(page.locator('.print-media-static img[src$="badge-print.png"]')).toHaveCount(1);
  });

  test('keeps the alt text the author supplied', async ({ page }) => {
    await open(page, deck + '?print-pdf');
    await expect(page.locator('.print-media-static img[src$="chart-print.png"]'))
      .toHaveAttribute('alt', 'A still of the chart');
    await expect(page.locator('.print-media-static img[src$="demo-print.png"]'))
      .toHaveAttribute('alt', 'A still of the demo');
  });

  test('links a YouTube still to the video at its start time', async ({ page }) => {
    await open(page, deck + '?print-pdf');
    const link = page.locator('.print-media-youtube a');
    await expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s');
    await expect(link.locator('img')).toHaveAttribute('src', /i\.ytimg\.com\/vi\/dQw4w9WgXcQ\//);
  });
});

test.describe('sidecars', () => {
  test('replace an image with no attributes in the qmd', async ({ page }) => {
    await open(page, '/docs/sidecar.slides.html?print-pdf');
    await expect(page.locator('.print-media-static img[src$="spinner.print.png"]')).toHaveCount(1);
  });

  test('leave an image with no sidecar alone', async ({ page }) => {
    await open(page, '/docs/sidecar.slides.html?print-pdf');
    await expect(page.locator('#no-sidecar').locator('xpath=ancestor::*[contains(concat(" ",@class," ")," print-media ")]')).toHaveCount(0);
  });
});
