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
  const root = 'artifacts/v1.5/after';
  await mkdir(root, { recursive: true });
  const metrics: Record<string, unknown> = {};
  for (const site of sites) {
    await page.goto(site.url);
    await expect(page.locator(site.hero)).toBeVisible();
    const views = [];
    for (const size of sizes) {
      await page.setViewportSize(size);
      await page.waitForTimeout(100);
      if (site.name === 'lab' && size.width < 1100) {
        await expect(page.locator('.mobile-menu')).toBeVisible();
        await page.locator('.mobile-menu summary').click();
        await expect(page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'All tools' })).toBeVisible();
        await page.screenshot({ path: `${root}/${site.name}/${size.width}x${size.height}-menu.png` });
        await page.locator('.mobile-menu summary').click();
      } else if (size.width >= 1100) await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      if (site.name === 'lab' && size.width >= 1440) {
        const buttons = await page.locator('.lab-hero-actions>a,.lab-hero-actions>button').evaluateAll(nodes => nodes.map(node => { const rect = node.getBoundingClientRect(); const style = getComputedStyle(node); return { top: rect.top, height: rect.height, marginTop: style.marginTop, lineHeight: style.lineHeight, transform: style.transform }; }));
        expect(buttons[0].height).toBe(buttons[1].height);
        expect(buttons[0].top).toBe(buttons[1].top);
        expect(buttons[0].marginTop).toBe(buttons[1].marginTop);
        expect(buttons[0].lineHeight).toBe(buttons[1].lineHeight);
        expect(buttons[0].transform).toBe('none');
      }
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
  await expect(page.locator('.lab-tool-card .product-artwork')).toHaveCount(15);
  await page.locator('.lab-tool-card .product-artwork').evaluateAll(images => images.forEach(image => { (image as HTMLImageElement).loading = 'eager'; }));
  await expect.poll(() => page.locator('.lab-tool-card .product-artwork').evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await expect(page.getByRole('heading', { name: 'What are you trying to do?' })).toBeVisible();
  await page.getByRole('button', { name: 'Improve my website' }).click();
  await expect(page.locator('.lab-tool-card')).toHaveCount(2);
  await page.getByRole('button', { name: /Clear:/ }).click();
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
  await page.locator('.strange-tool-v14 .product-artwork').evaluateAll(images => images.forEach(image => { (image as HTMLImageElement).loading = 'eager'; }));
  await expect.poll(() => page.locator('.strange-tool-v14 .product-artwork').evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  expect(await page.locator('.strange-tool-v14 p').first().evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(13);
  expect(await page.locator('.strange-tool-v14>b').first().evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12);
  const cardContrast = await page.locator('.strange-tool-v14').evaluateAll(cards => {
    const luminance = (value: string) => value.match(/[\d.]+/g)!.slice(0,3).map(Number).map(v => { const s=v/255; return s<=.04045?s/12.92:((s+.055)/1.055)**2.4; }).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    return cards.map(card => { const background=getComputedStyle(card).backgroundColor; return [...card.querySelectorAll('h3,p,b')].map(node => { const color=getComputedStyle(node).color; const a=luminance(color),b=luminance(background); return (Math.max(a,b)+.05)/(Math.min(a,b)+.05); }); }).flat();
  });
  expect(Math.min(...cardContrast)).toBeGreaterThanOrEqual(4.5);
  await page.getByLabel('Paste a line of homepage copy').fill('Our innovative solution leverages synergies.');
  await page.getByRole('button', { name: 'Roast this line' }).click();
  await expect(page.getByRole('status')).toBeVisible();
});

test('public resource pages and machine-readable catalogs reflect the registry', async ({ page, request }) => {
  const root = 'artifacts/v1.5/after/resources';
  await mkdir(root, { recursive: true });
  for (const route of ['/tools','/collections','/use-cases','/embed','/examples','/resources','/changelog']) {
    await page.goto(`http://127.0.0.1:3000${route}`);
    await expect(page.locator('h1')).toBeVisible();
    if (['/tools','/use-cases','/embed'].includes(route)) await page.screenshot({ path: `${root}/${route.slice(1)}-1440.png`, fullPage: true });
    if (route === '/embed') {
      const firstEmbed = page.locator('.embed-directory-card').first();
      await firstEmbed.locator('summary').click();
      await expect(firstEmbed.locator('textarea')).toHaveValue(/<iframe/);
      await page.context().grantPermissions(['clipboard-write']);
      await firstEmbed.getByRole('button', { name: 'Copy embed code' }).click();
      await expect(firstEmbed.getByRole('button', { name: 'Embed code copied' })).toBeVisible();
    }
  }
  const tools = await request.get('http://127.0.0.1:3000/tools.json');
  expect((await tools.json()).tools).toHaveLength(15);
  const embeds = await request.get('http://127.0.0.1:3000/embeds.json');
  expect((await embeds.json()).embeds).toHaveLength(5);
  const collections = await request.get('http://127.0.0.1:3000/collections.json');
  expect((await collections.json()).collections).toHaveLength(2);
  const llms = await request.get('http://127.0.0.1:3000/llms.txt');
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain('/embeds.json');
  expect((await request.get('http://127.0.0.1:3000/robots.txt')).status()).toBe(200);
  const sitemap = await request.get('http://127.0.0.1:3000/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('/tools/website-roast-machine');
});

test('captures populated result, exports, saved scenarios, and expanded embed details', async ({ page }) => {
  const root = 'artifacts/v1.5/after/website-roast-machine';
  await mkdir(root, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3002/tools/website-roast-machine');
  await page.screenshot({ path: `${root}/form-1440.png`, fullPage: true });
  await page.getByLabel('Paste hero copy or page messaging').fill('We help busy founders launch a useful website in a weekend.');
  await page.getByRole('button', { name: 'Run the tool' }).click();
  await expect(page.locator('.output')).toContainText('Explicitly mentioned');
  await page.screenshot({ path: `${root}/result-1440.png`, fullPage: true });
  await page.locator('.export-options summary').click();
  await page.getByLabel('Scenario name').fill('Homepage first pass');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByLabel('Saved scenarios')).toHaveValue(/.+/);
  await page.getByText('View embed code and setup instructions').click();
  await page.screenshot({ path: `${root}/sharing-scenarios-embed-1440.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${root}/result-mobile-390.png`, fullPage: true });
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
