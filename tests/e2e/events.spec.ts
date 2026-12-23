import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('events page', () => {
  test('renders the sections in order in the server HTML', async ({ request }) => {
    const html = await (await request.get('/events')).text();
    const markers = [
      'We host the events people actually want to',
      'And keep coming back to.',
      'We don’t do networking events.',
      'The guest list comes first.',
      'One table. Fifteen people. One long dinner.',
      'By application.',
      'Something different every month.',
      'Learn it in a room, not from a thread.',
      'Close the laptop. Come have a drink.',
      'Coming up.',
      'Good to know.',
    ];
    const positions = markers.map((marker) => html.indexOf(marker));
    positions.forEach((pos, i) => expect(pos, markers[i]).toBeGreaterThan(-1));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  test('the FAQ given to search engines matches the page', async ({ page }) => {
    await page.goto('/events');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faq = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'FAQPage');
    const asked = await page.locator('#faq h3').allTextContents();
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(asked);
    await page.locator('#faq summary').first().click();
    await expect(page.locator('#faq .ev-faq__a').first()).toBeVisible();
  });

  test('hero button scrolls to the calendar', async ({ page }) => {
    await page.goto('/events');
    await page.getByRole('link', { name: 'See the calendar' }).click();
    await expect(page.locator('#calendar')).toBeInViewport();
  });

  test('anchors from the homepage ecosystem resolve', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('#the-fifteen')).toHaveCount(1);
    await expect(page.locator('#sidequests')).toHaveCount(1);
  });

  test('each series shows its next date from Luma, or no ticket at all', async ({ page }) => {
    await page.goto('/events');
    for (const id of ['#sidequests', '#workshops', '#founders-after-five']) {
      const ticket = page.locator(`${id} .ev-ticket`);
      // A Luma event links out; without one nothing is shown, so a date is never made up.
      if ((await ticket.count()) === 0) continue;
      await expect(ticket).toHaveAttribute('href', /^https:\/\/luma\.com\//);
      expect((await ticket.locator('.ev-ticket__text').textContent()) ?? '').not.toContain('[');
    }
  });

  test('marks Events as the current page in the navigation', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('.nav__links a[aria-current="page"]')).toHaveText('Events');
  });

  test('no WCAG 2.2 A/AA violations (axe)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // all content in its final, visible state
    await page.goto('/events');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
    expect(summary).toEqual([]);
  });
});
