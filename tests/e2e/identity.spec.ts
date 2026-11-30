import { expect, test } from '@playwright/test';
import registry from '../../data/product-registry.json';
import { mkdir, writeFile } from 'node:fs/promises';

const sites = [
  { name: 'lab', url: 'http://127.0.0.1:3000', hero: '.lab-hero', grid: '.lab-tool-grid', card: '.lab-tool-card' },
  { name: 'creator', url: 'http://127.0.0.1:3001', hero: '.studio-hero-v14', grid: '.studio-groups-v14', card: '.studio-tool-v14' },
  { name: 'strange', url: 'http://127.0.0.1:3002', hero: '.strange-hero-v14', grid: '.strange-grid-v14', card: '.strange-tool-v14' },
];
const sizes = [
  { width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 720 },
  { width: 768, height: 1024 }, { width: 390, height: 844 },
];

test('homepage identities, viewport layouts, and before/after evidence', async ({ page }) => {
  const root = 'artifacts/v1.4/after';
  await mkdir(root, { recursive: true });
  const metrics: Record<string, unknown> = {};
  for (const site of sites) {
    await page.goto(site.url);
    await expect(page.locator(site.hero)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    const views = [];
    for (const size of sizes) {
      await page.setViewportSize(size);
      await page.waitForTimeout(100);
      const viewport = `${size.width}x${size.height}`;
      await page.screenshot({ path: `${root}/${site.name}/${viewport}-viewport.png` });
      await page.screenshot({ path: `${root}/${site.name}/${viewport}-full.png`, fullPage: true });
      const measured = await page.evaluate(({ heroSelector, gridSelector, cardSelector }) => {
        const hero = document.querySelector(heroSelector)!.getBoundingClientRect();
        const grid = document.querySelector(gridSelector)!;
        const card = document.querySelector(cardSelector);
        const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        const firstCard = card?.getBoundingClientRect();
        return {
          heroTop: Math.round(hero.top + window.scrollY), heroBottom: Math.round(hero.bottom + window.scrollY),
          heroHeight: Math.round(hero.height), firstCardTop: firstCard ? Math.round(firstCard.top + window.scrollY) : null,
          cardHeight: firstCard ? Math.round(firstCard.height) : null, columns,
          pageHeight: document.documentElement.scrollHeight,
          viewportWidth: window.innerWidth, documentWidth: document.documentElement.scrollWidth,
        };
      }, { heroSelector: site.hero, gridSelector: site.grid, cardSelector: site.card });
      expect(measured.documentWidth).toBeLessThanOrEqual(size.width);
      if (size.width >= 1280) expect(measured.heroBottom).toBeLessThanOrEqual(size.height);
      if (site.name === 'lab') expect(measured.columns).toBe(size.width >= 1440 ? 5 : size.width >= 1100 ? 4 : size.width >= 800 ? 3 : size.width >= 520 ? 2 : 1);
      if (site.name === 'strange') expect(measured.columns).toBe(size.width >= 1100 ? 4 : size.width >= 800 ? 3 : size.width >= 520 ? 2 : 1);
      views.push({ ...size, ...measured });
    }
    metrics[site.name] = views;
  }
  await writeFile(`${root}/metrics.json`, JSON.stringify(metrics, null, 2));

  await page.goto(sites[0].url);
  await expect(page.locator('.lab-tool-card')).toHaveCount(15);
  await page.getByRole('button', { name: /Creator Studio/ }).click();
  await expect(page.locator('.lab-tool-card')).toHaveCount(7);
  await page.getByRole('button', { name: /Strange tools/ }).click();
  await expect(page.locator('.lab-tool-card')).toHaveCount(8);
  await page.getByRole('button', { name: /All tools/ }).click();
  await page.getByLabel('Preview audience').fill('50000');
  await expect(page.locator('.lab-preview-metric strong')).not.toHaveText('$0');
  await page.goto(sites[1].url);
  await expect(page.locator('.studio-tool-v14')).toHaveCount(7);
  const studioMetric = page.locator('.studio-insight-main strong');
  const initialMetric = await studioMetric.textContent();
  await page.getByLabel('Paid conversion').fill('5');
  await expect(studioMetric).not.toHaveText(initialMetric || '');
  await page.goto(sites[2].url);
  await expect(page.locator('.strange-tool-v14')).toHaveCount(8);
  await page.getByLabel('Paste a line of homepage copy').fill('Our innovative solution leverages synergies.');
  await page.getByRole('button', { name: 'Roast this line' }).click();
  await expect(page.getByRole('status')).toBeVisible();
});

test('all existing tools, privacy routes, embeds, and tool result flows remain functional', async ({ page }) => {
  expect(registry.entries).toHaveLength(15);
  for (const product of registry.entries) {
    const creator = product.collectionId === 'creator-economy-products';
    const base = creator ? sites[1].url : sites[2].url;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${base}${product.localPath}`);
    const bg = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
    expect(bg).toBe(creator ? 'rgb(16, 16, 20)' : 'rgb(243, 236, 216)');
    await page.locator('form').first().locator('button[type=submit]').click();
    await page.locator('form').first().locator('textarea[name=description]').fill('A specific useful scenario for a visible result.');
    await page.locator('form').first().locator('button[type=submit]').click();
    await expect(page.locator('.output')).toContainText('YOUR RESULT');
  }
  for (const site of sites.slice(1)) {
    await page.goto(`${site.url}/privacy`);
    expect(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe(site.name === 'creator' ? 'rgb(16, 16, 20)' : 'rgb(243, 236, 216)');
  }
  for (const product of registry.entries.filter(p => ['creator-sponsorship-rate-calculator', 'membership-churn-predictor', 'side-hustle-reality-checker', 'website-roast-machine', 'is-this-saas-worth-paying-for'].includes(p.id))) {
    const base = product.collectionId === 'creator-economy-products' ? sites[1].url : sites[2].url;
    await page.goto(`${base}${product.localPath}?embed=1`);
    await expect(page.locator('form')).toBeVisible();
  }
});

test('tool forms maintain WCAG AA text contrast', async ({ page }) => {
  for (const [site, path] of [[sites[1], '/tools/fan-revenue-intelligence'], [sites[2], '/tools/website-roast-machine']] as const) {
    await page.goto(`${site.url}${path}`);
    const ratios = await page.evaluate(() => {
      const luminance = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      return ['body', 'input[name=name]', '.form-actions button[type=submit]'].map(selector => { const style = getComputedStyle(document.querySelector(selector)!); return contrast(style.color, style.backgroundColor); });
    });
    for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});
