import { expect, test } from '@playwright/test';
import registry from '../../data/product-registry.json';

const apps: Record<string, string> = { 'creator-economy-products': 'http://127.0.0.1:3001', 'strange-little-tools': 'http://127.0.0.1:3002' };
for (const product of registry.entries) {
  const base = apps[product.collectionId];
  test(`${product.id}: route loads and a sample produces output`, async ({ page }) => {
    await page.goto(`${base}${product.localPath}`);
    await expect(page.getByRole('heading', { name: product.title, exact: true })).toBeVisible();
    const form = page.locator('form').first();
    await form.locator('textarea').fill('A specific user needs a clear outcome from this useful test idea.');
    await form.locator('button[type=submit]').click();
    await expect(page.locator('.output')).toContainText('YOUR RESULT');
  });
}

test('hub search filters products and creator collection links open the right app', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000');
  await page.getByRole('textbox', { name: 'Search tools' }).fill('sponsorship');
  await expect(page.getByRole('link', { name: /Creator Sponsorship Rate Calculator/ })).toHaveAttribute('href', /3001\/tools\/creator-sponsorship-rate-calculator/);
  await expect(page.locator('.product-card')).toHaveCount(1);
});

test('catalog fits a narrow mobile viewport and keeps primary navigation reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:3000');
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test('creator revenue CSV import returns local metrics', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/fan-revenue-intelligence');
  await page.getByLabel('Import revenue CSV').setInputFiles({ name: 'sample.csv', mimeType: 'text/csv', buffer: Buffer.from('member_id,revenue,plan,status\n1,12,monthly,active\n2,24,monthly,cancelled\n') });
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await expect(page.locator('.output')).toContainText('$36');
});
