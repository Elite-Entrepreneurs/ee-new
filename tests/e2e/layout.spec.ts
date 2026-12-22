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
      'Invite-only events for founders',
      'From people who’ve been.',
      'Eddie Maalouf',
      'What you’ll be invited to.',
      'Who you’ll meet.',
      'E-commerce founders',
      'Not for people who show up to pitch',
      'Coming up.',
      'luma.com',
      'What it feels',
      'Get invited to the next one.',
      'Put your brand in the rooms where business actually happens.',
      'Join our newsletter.',
      'Join the list',
      'pb@mintaveinc.com',
    ]) {
      expect(html, text).toContain(text);
    }
  });
});
