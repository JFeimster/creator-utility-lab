import { expect, test } from '@playwright/test';
import registry from '../../data/product-registry.json';

const apps: Record<string, string> = { 'creator-economy-products': 'http://127.0.0.1:3001', 'strange-little-tools': 'http://127.0.0.1:3002' };
for (const product of registry.entries) {
  const base = apps[product.collectionId];
  test(`${product.id}: route loads and a sample produces output`, async ({ page }) => {
    await page.goto(`${base}${product.localPath}`);
    await expect.poll(() => page.locator('.tool-intro-art').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole('heading', { name: product.title, exact: true })).toBeVisible();
    const form = page.locator('form').first();
    await form.locator('textarea[name="description"]').fill('A specific user needs a clear outcome from this useful test idea.');
    await form.locator('button[type=submit]').click();
    await expect(page.locator('.output')).toContainText('YOUR RESULT');
  });
}

test('hub search filters products and creator collection links open the right app', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000');
  await expect.poll(() => page.locator('.lab-tool-card .product-artwork').evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.getByRole('textbox', { name: 'Search tools' }).fill('sponsorship');
  await expect(page.getByRole('link', { name: /Creator Sponsorship Rate Calculator/ })).toHaveAttribute('href', /3001\/tools\/creator-sponsorship-rate-calculator/);
  await expect(page.locator('.lab-tool-card')).toHaveCount(1);
});

test('catalog fits a narrow mobile viewport and keeps primary navigation reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:3000');
  await page.locator('.mobile-menu summary').click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav.getByRole('link', { name: 'All tools' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'About' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Strange Little Tools' })).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test('creator revenue CSV import returns local metrics', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/fan-revenue-intelligence');
  await page.getByLabel('Import revenue CSV').setInputFiles({ name: 'sample.csv', mimeType: 'text/csv', buffer: Buffer.from('member_id,revenue,plan,status\n1,12,monthly,active\n2,24,monthly,cancelled\n') });
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await expect(page.locator('.output')).toContainText('$36');
});

test('revenue CSV mapping shows aggregate previews without displaying member identifiers', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/fan-revenue-intelligence');
  await page.getByLabel('Import revenue CSV').setInputFiles({ name: 'members.csv', mimeType: 'text/csv', buffer: Buffer.from('email,monthly_revenue,plan,status\nprivate.member@example.test,12,monthly,active\nsecond@example.test,24,annual,cancelled\n') });
  await expect(page.getByText('Import preview · 2 valid of 2 rows')).toBeVisible();
  await expect(page.getByText('Aggregate mapped revenue: $36.')).toBeVisible();
  await expect(page.locator('.csv-import')).not.toContainText('private.member@example.test');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await expect(page.locator('.output')).toContainText('Plan: annual');
});

test('sponsorship quote exposes itemized usage and exclusivity assumptions', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/creator-sponsorship-rate-calculator');
  await page.getByLabel('Category exclusivity (months)').fill('2');
  await page.getByLabel('Usage-rights premium (%)').fill('25');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await expect(page.locator('.output')).toContainText('Base media value');
  await expect(page.locator('.output')).toContainText('Usage rights');
  await expect(page.locator('.output')).toContainText('Exclusivity');
  await expect(page.locator('.output')).toContainText('2 month(s)');
});

test('portfolio preview updates as fields change and exports a standalone HTML draft', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/creator-portfolio-builder');
  await page.getByLabel('Creator / brand name').fill('Northstar Studio');
  await expect(page.locator('.portfolio-cover')).toContainText('Northstar Studio');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await page.locator('.export-options summary').click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download HTML portfolio' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('creator-portfolio.html');
});

test('saved scenarios can be named, reloaded, and deleted locally', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/tools/membership-churn-predictor');
  await page.getByLabel('Baseline churn rate (%)').fill('6');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await page.getByLabel('Scenario name').fill('Six percent baseline');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByLabel('Saved scenarios')).toHaveValue(/.+/);
  await page.getByLabel('Baseline churn rate (%)').fill('9');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await page.getByLabel('Saved scenarios').selectOption({ label: 'Six percent baseline' });
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(page.getByLabel('Baseline churn rate (%)')).toHaveValue('6');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByLabel('Saved scenarios')).toHaveCount(0);
});

test('share-safe summaries omit user-entered text and embed mode keeps attribution', async ({ page }) => {
  await page.goto('http://127.0.0.1:3002/tools/website-roast-machine');
  await page.getByLabel('Paste hero copy or page messaging').fill('Private client launch note: Q4 project Orion.');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy share-safe' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Website Roast Machine');
  expect(copied).not.toContain('Private client launch note');
  expect(copied).toContain('/tools/website-roast-machine');
  await page.goto('http://127.0.0.1:3002/tools/website-roast-machine?embed=1');
  await expect(page.getByText('A local utility from')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
});

test('product pages publish canonical URLs, product social cards, and targeted embed headers', async ({ page, request }) => {
  await page.goto('http://127.0.0.1:3001/tools/creator-sponsorship-rate-calculator');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'http://localhost:3001/tools/creator-sponsorship-rate-calculator');
  const card = await request.get('http://127.0.0.1:3001/tools/creator-sponsorship-rate-calculator/opengraph-image');
  expect(card.status()).toBe(200);
  expect(card.headers()['content-type']).toContain('image/png');
  const framePage = await request.get('http://127.0.0.1:3001/tools/creator-sponsorship-rate-calculator');
  expect(framePage.headers()['content-security-policy']).toContain("frame-ancestors 'self' https:");
  const nonEmbeddable = await request.get('http://127.0.0.1:3001/tools/fan-revenue-intelligence');
  expect(nonEmbeddable.headers()['content-security-policy'] ?? '').not.toContain('frame-ancestors');
});
