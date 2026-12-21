import { test, expect } from 'playwright/test';

const AXE = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.3/axe.min.js';
const found = []; // axe violations from every test, checked by the last one

test.beforeEach(async ({ page }) => {
  // The Agent Keyboard bar is a third-party embed served from elsewhere: keep it out of this site's tests.
  await page.route('**/widget.js', r => r.abort());
});

async function axe(page, where) {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // check final colours, not mid-fade
  await page.addScriptTag({ url: AXE });
  const { violations } = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }));
  for (const v of violations) found.push({ where, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' ')) });
}

test('home: hero, nav and projects', async ({ page }, info) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Lingxiao Xia, Aspiring builder, ex-founder, not a real doctor');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lingxiao Xia');
  const header = page.getByRole('navigation', { name: 'Links', exact: true });
  await expect(header.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/xialingxiao');
  await expect(header.getByRole('link', { name: 'CV' })).toHaveAttribute('href', 'https://cv.lingxiao.io');
  await expect(header.getByRole('link', { name: 'CV' })).not.toHaveAttribute('target', '_blank');
  await expect(page.locator('.project')).toHaveCount(6);
  for (const host of ['anymcp.chat', 'onionskin.studio', 'minmax.page', 'agentkeyboard.com']) {
    await expect(page.locator(`.project a[href^="https://${host}"]`).first()).toBeVisible();
  }
  // Every preview image loads.
  for (const img of await page.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(i => i.complete && i.naturalWidth)).toBeGreaterThan(0);
  }
  // Nothing overflows sideways.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(info.project.use.viewport.width);
  await axe(page, `home (dark, ${info.project.name})`);
});

test('theme toggle switches and persists', async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html'), toggle = page.getByRole('button', { name: 'Light theme' });
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#fafafa');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await axe(page, `home (light, ${info.project.name})`);
});

test('keyboard: links and toggle are reachable', async ({ page }, info) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('href', '/');
  await page.keyboard.press('Tab');
  // The text "Projects" link is hidden on phones.
  await expect(page.locator(':focus')).toHaveAccessibleName(info.project.name === 'phone' ? 'GitHub' : 'Projects');
});

test('404 page', async ({ page }, info) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to lingxiao.io' })).toHaveAttribute('href', '/');
  await axe(page, `404 (${info.project.name})`);
});

test('accessibility', async () => {
  const minor = found.filter(v => !['serious', 'critical'].includes(v.impact));
  for (const v of minor) console.log(`  [${v.impact}] ${v.where}: ${v.id} – ${v.help} (${v.nodes.join(', ')})`);
  const bad = found.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(bad, bad.map(v => `[${v.impact}] ${v.where}: ${v.id} – ${v.help}\n    ${v.nodes.join('\n    ')}`).join('\n')).toEqual([]);
});
