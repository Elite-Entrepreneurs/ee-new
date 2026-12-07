import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';

const ENDPOINT = '**/api/invite-request';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Clicks the answer chip with exactly this text. */
const chip = (form: Locator, text: string) =>
  form
    .locator('label.fm-chip')
    .filter({ hasText: new RegExp(`^${escape(text)}$`) })
    .click();

/** Fills every required question with a valid answer. */
async function fillRequired(form: Locator) {
  await form.getByLabel('Full name').fill('Alex Founder');
  await form.getByLabel('Email').fill('Alex@Example.com');
  await form.getByRole('textbox', { name: 'LinkedIn' }).fill('linkedin.com/in/alexfounder');
  await form.getByLabel('City').fill('Toronto');
  await form.getByRole('textbox', { name: 'Company', exact: true }).fill('Acme');
  await form.getByLabel('Your role').fill('Founder');
  await chip(form, 'E-commerce');
  await chip(form, '$1M to $5M');
  await chip(form, '2 to 10');
  await chip(form, 'Getting customers');
  await chip(form, 'Investors');
  await chip(form, 'Instagram');
}

test.describe('invite page', () => {
  test('the navigation and homepage buttons lead to the form', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.nav__cta')).toHaveAttribute('href', '/invite');
    await expect(page.locator('.hm-hero').getByRole('link', { name: 'Request an Invite' })).toHaveAttribute(
      'href',
      '/invite',
    );
    await page.goto('/invite');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Get in the');
  });

  test('validates required questions before sending', async ({ page }) => {
    let calls = 0;
    await page.route(ENDPOINT, (route) => {
      calls++;
      return route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto('/invite');
    const form = page.locator('form.iv-form');
    await form.getByRole('textbox', { name: 'LinkedIn' }).fill('not a link');
    await form.getByRole('button', { name: 'Request an Invite' }).click();
    await expect(form.getByText('Enter your LinkedIn profile link', { exact: false })).toBeVisible();
    await expect(form.getByText('Choose a revenue range.')).toBeVisible();
    expect(calls).toBe(0);
  });

  test('limits the obstacles to three', async ({ page }) => {
    await page.goto('/invite');
    const form = page.locator('form.iv-form');
    for (const label of ['Getting customers', 'Hiring the right people', 'Cash flow']) {
      await chip(form, label);
    }
    await expect(form.getByRole('checkbox', { name: 'Product', exact: true })).toBeDisabled();
  });

  test('shows success only after the server accepts it, and sends once', async ({ page }) => {
    const bodies: unknown[] = [];
    await page.route(ENDPOINT, async (route) => {
      bodies.push(route.request().postDataJSON());
      await new Promise((resolve) => setTimeout(resolve, 300));
      return route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto('/invite');
    const form = page.locator('form.iv-form');
    await fillRequired(form);
    await form.getByRole('button', { name: 'Request an Invite' }).click();
    await expect(form.getByRole('button', { name: 'Sending' })).toBeDisabled();
    await expect(page.getByRole('status')).toContainText('You’re on the list.');
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({
      email: 'alex@example.com',
      revenue: '1m-5m',
      obstacles: ['customers'],
      meet: ['investors'],
      partnerConsent: false,
    });
  });

  test('reports an unconfigured destination as an error, not a success', async ({ page }) => {
    await page.route(ENDPOINT, (route) => route.fulfill({ status: 503, json: { ok: false, error: 'unavailable' } }));
    await page.goto('/invite');
    const form = page.locator('form.iv-form');
    await fillRequired(form);
    await form.getByRole('button', { name: 'Request an Invite' }).click();
    await expect(form.getByRole('alert')).toContainText('Invite requests are not open right now.');
    await expect(page.getByRole('status')).toHaveCount(0);
  });

  test('the API refuses malformed and cross-site requests', async ({ request }) => {
    const bad = await request.post('/api/invite-request', { data: { email: 'nope' } });
    expect(bad.status()).toBe(422);
    const cross = await request.post('/api/invite-request', {
      data: { email: 'a@b.co', submissionId: crypto.randomUUID() },
      headers: { Origin: 'https://example.org' },
    });
    expect(cross.status()).toBe(403);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.goto('/invite');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('no WCAG 2.2 A/AA violations (axe)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/invite');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
    expect(summary).toEqual([]);
  });
});
