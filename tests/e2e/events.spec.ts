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
    ];
    const positions = markers.map((marker) => html.indexOf(marker));
    positions.forEach((pos, i) => expect(pos, markers[i]).toBeGreaterThan(-1));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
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

  test('each series shows its next date from Luma, or says it is to be announced', async ({ page }) => {
    await page.goto('/events');
    for (const id of ['#sidequests', '#workshops', '#founders-after-five']) {
      const ticket = page.locator(`${id} .ev-ticket`);
      await expect(ticket).toHaveCount(1);
      const text = (await ticket.locator('.ev-ticket__text').textContent()) ?? '';
      // A Luma event links out; without one the ticket never shows a made-up date.
      if ((await ticket.evaluate((el) => el.tagName)) === 'A') {
        await expect(ticket).toHaveAttribute('href', /^https:\/\/luma\.com\//);
      } else {
        expect(text).toBe('To be announced soon.');
      }
      expect(text).not.toContain('[');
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
