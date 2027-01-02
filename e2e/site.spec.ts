import { expect, test } from '@playwright/test';

test('landing is static, indexable and leads to the app', async ({ page, request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('<h1');
  await page.goto('/');
  for (const selector of ['meta[name=description]', 'meta[property="og:image"]', 'link[rel=canonical]']) {
    await expect(page.locator(selector)).toHaveCount(1);
  }
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = schemas.flatMap((s) => JSON.parse(s)['@graph'].map((n: { '@type': string }) => n['@type']));
  expect(types).toEqual(expect.arrayContaining(['WebApplication', 'FAQPage', 'HowTo']));
  for (const path of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/og.png']) {
    expect((await request.get(path)).ok(), path).toBe(true);
  }
  // no sideways scroll on a phone
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page
    .getByRole('link', { name: /ابدأ القعدة/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'فورة' })).toBeVisible();
});

test('app works offline, including a deep link', async ({ page, context }) => {
  await page.goto('/app/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto('/app/history');
  await expect(page.getByRole('heading', { name: 'السجل' })).toBeVisible();
});

test('every tab stays inside the installed app, so Chrome shows no address bar', async ({ page }) => {
  await page.goto('/app/');
  const { scope } = await (await page.request.get('/manifest.webmanifest')).json();
  const paths = await page
    .locator('nav a')
    .evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  expect(paths.length).toBeGreaterThan(0);
  for (const path of paths) expect(path.startsWith(scope), path).toBe(true);
});

test('landing tour moves between steps and marks the install card', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^خطوة 3/ }).click();
  await expect(page.locator('#step-3')).toBeVisible();
  await expect(page.locator('#step-1')).toBeHidden();
  await expect(page.locator('.cards [data-os="android"]')).toHaveClass('mine');
  await expect(page.locator('.cards article').first()).toHaveClass('mine');
});
