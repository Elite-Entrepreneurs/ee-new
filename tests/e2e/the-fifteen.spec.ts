import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PATH = '/events/the-fifteen';

test.describe('The Fifteen page', () => {
  test('states who it is for, the seats, the price and the place in the server HTML', async ({ request }) => {
    const html = await (await request.get(PATH)).text();
    for (const text of ['7 to 8 figure businesses', 'Fifteen, at one table', '$200 CAD per approved guest', 'Toronto'])
      expect(html).toContain(text);
  });

  test('is linked from the homepage and Events, and listed in the sitemap', async ({ page, request }) => {
    for (const from of ['/', '/events']) {
      await page.goto(from);
      expect(await page.locator(`a[href="${PATH}"]`).count(), from).toBeGreaterThan(0);
    }
    expect(await (await request.get('/sitemap.xml')).text()).toContain(PATH);
  });

  test('the button opens the invite form', async ({ page }) => {
    await page.goto(PATH);
    await page.locator('main').getByRole('link', { name: 'Request an invite' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('no WCAG 2.2 A/AA violations (axe)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PATH);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});
