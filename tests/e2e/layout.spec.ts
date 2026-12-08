import { expect, test } from '@playwright/test';

test.describe('responsive layout', () => {
  test('has no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    // The page must not scroll sideways either (wheel/trackpad on desktop, swipe on touch).
    await page.mouse.wheel(500, 0);
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });

  test('renders every section in the server HTML', async ({ request }) => {
    const html = await (await request.get('/')).text();
    for (const text of [
      'Relationships drive',
      'Businesses in the room',
      'Most business events are a',
      'waste of a night.',
      'So I started hosting events with one rule: the right people, or no event.',
      'Who you’ll meet.',
      'People who show up to pitch, not to connect.',
      'Coming up.',
      'luma.com',
      'What it feels like.',
      'Max Sturtevant',
      'Put your brand in the rooms where business actually happens.',
      'Join our newsletter.',
      'Join the list',
      'pb@mintaveinc.com',
    ]) {
      expect(html, text).toContain(text);
    }
  });
});
