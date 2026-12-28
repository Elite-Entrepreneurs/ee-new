import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Clicks the answer chip with exactly this text. */
const chip = (form: Locator, text: string) =>
  form
    .locator('label.fm-chip')
    .filter({ hasText: new RegExp(`^${escape(text)}$`) })
    .click();

/** Fills every required field of the partnership inquiry form with test values. */
async function fillInquiry(page: Page) {
  const form = page.locator('#inquiry form');
  await form.getByRole('textbox', { name: 'Name', exact: true }).fill('Test Person');
  await form.getByRole('textbox', { name: 'Company', exact: true }).fill('Test Co');
  await form.getByLabel('Work email').fill('test@example.test');
  await form.getByLabel(/why you’re reaching out/).fill('We want to sponsor a dinner for founders next spring.');
  await chip(form, '$10K to $25K');
  return form;
}

async function openInquiry(page: Page) {
  await page.goto('/partners');
}

test.describe('partners page', () => {
  test('renders the sections in order in the server HTML', async ({ request }) => {
    const html = await (await request.get('/partners')).text();
    const markers = [
      'Partner with the network',
      'What partners say.',
      'Decision makers with the capital to invest.',
      'Business moves faster when people trust each other.',
      'More than a logo on a banner.',
      'Past partners.',
      'Start the conversation.',
    ];
    let last = -1;
    for (const marker of markers) {
      const at = html.indexOf(marker, last + 1);
      expect(at, marker).toBeGreaterThan(last);
      last = at;
    }
  });

  test('metadata, one h1, no horizontal overflow', async ({ page }) => {
    await page.goto('/partners');
    await expect(page).toHaveTitle('Partner with Elite Entrepreneurs');
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toMatch(/\/partners$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('shared navigation leads back to homepage sections', async ({ page }) => {
    await page.goto('/partners');
    const hrefs = await page.locator('.nav__links a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['/events', '/partners', '/about']);
    await expect(page.locator('.nav__links a[aria-current="page"]')).toHaveText('Partners');
    await expect(page.locator('.nav__cta')).toHaveAttribute('href', '/invite');
  });

  test('partner testimonials switch with the keyboard and only show partners with a quote', async ({ page }) => {
    await page.goto('/partners');
    const tabs = page.getByRole('tablist', { name: 'Partners' }).getByRole('tab');
    await expect(tabs).toHaveText(['Omnisend', 'Commas', 'CreoSocial']);
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toContainText('Skar');
  });

  test('inquiry form validates required fields', async ({ page }) => {
    await openInquiry(page);
    await page.locator('#inquiry').getByRole('button', { name: 'Send inquiry' }).click();
    await expect(page.locator('#inquiry .fm-error')).toHaveCount(5);
    await expect(page.locator('#inquiry form').getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
  });

  test('asking for the audience breakdown starts the message', async ({ page }) => {
    await openInquiry(page);
    await page.getByRole('link', { name: 'Ask for the breakdown' }).click();
    await expect(page.locator('#inquiry form').getByLabel(/why you’re reaching out/)).toHaveValue(
      /breakdown of your audience/,
    );
  });

  test('inquiry form shows the confirmation only after the server accepts it', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/partner-inquiry', async (route) => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({ status: 200, json: { ok: true } });
    });
    await openInquiry(page);
    const form = await fillInquiry(page);
    const submit = form.getByRole('button', { name: 'Send inquiry' });
    await submit.click();
    await expect(form.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    await expect(page.locator('#inquiry').getByRole('status')).toContainText('Thanks. We’ll be in touch within');
    expect(calls).toBe(1);
  });

  test('inquiry form reports a delivery failure instead of succeeding', async ({ page }) => {
    await page.route('**/api/partner-inquiry', (route) =>
      route.fulfill({ status: 503, json: { ok: false, error: 'unavailable' } }),
    );
    await openInquiry(page);
    const form = await fillInquiry(page);
    await form.getByRole('button', { name: 'Send inquiry' }).click();
    const inquiry = page.locator('#inquiry');
    await expect(inquiry.getByRole('alert')).toContainText('We couldn’t send your inquiry');
    await expect(inquiry.getByRole('link', { name: 'Email us these answers' })).toHaveAttribute('href', /Test%20Co/);
    await expect(inquiry.getByRole('status')).toHaveCount(0);
  });

  test('no WCAG 2.2 A/AA violations (axe)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/partners');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
    expect(summary).toEqual([]);
  });
});

test.describe('partner inquiry API', () => {
  test('rejects invalid and automated submissions', async ({ request }) => {
    const invalid = await request.post('/api/partner-inquiry', { data: { name: 'x' } });
    expect(invalid.status()).toBe(422);
    const honeypot = await request.post('/api/partner-inquiry', {
      data: {
        name: 'Bot',
        company: 'Bot Co',
        email: 'bot@example.test',
        reason: 'A reason long enough to be accepted.',
        budget: '10k-25k',
        submissionId: '00000000-0000-4000-8000-000000000000',
        website: 'https://spam.example',
      },
    });
    expect(honeypot.status()).toBe(422);
  });
});
