import { expect, test } from '@playwright/test';

test.describe('homepage interactions', () => {
  test('testimonials switch with the people list and arrow keys', async ({ page }) => {
    await page.goto('/');
    const stage = page.getByRole('region', { name: 'Testimonials' });
    const name = stage.locator('.tst__name');
    await expect(name).toHaveText('Max Sturtevant');

    const second = stage.getByRole('button', { name: 'Tarun Kamath' });
    await second.click();
    await expect(name).toHaveText('Tarun Kamath');
    await expect(second).toHaveAttribute('aria-current', 'true');

    await page.keyboard.press('ArrowUp');
    await expect(name).toHaveText('Max Sturtevant');
    await page.keyboard.press('ArrowUp');
    await expect(stage.getByRole('button', { name: 'Brandon Carter' })).toBeFocused();
  });

  test('newsletter form validates and confirms', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('#newsletter');
    const email = form.getByLabel('Email address');
    await email.fill('not-an-email');
    await form.getByRole('button', { name: 'Join the list' }).click();
    await expect(form.getByRole('alert')).toHaveText('Please enter a valid email address.');
    await expect(email).toHaveAttribute('aria-invalid', 'true');

    await email.fill('member@example.com');
    await form.getByRole('button', { name: 'Join the list' }).click();
    await expect(form.getByRole('status')).toContainText('You’re on the list.');
  });

  test('reduced motion shows content without animating', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', baseURL });
    const page = await context.newPage();
    await page.goto('/');
    // Below the fold a block only fades (opacity, no travel) once it is scrolled to.
    const fade = page.locator('[data-reveal="fade"]').last();
    await fade.scrollIntoViewIfNeeded();
    await expect(fade).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-reveal="mask"]').last()).toHaveCSS('clip-path', 'none');
    await expect(page.locator('[data-hero-title]')).toHaveCSS('opacity', '1');
    // Counters (now on the Partners hero) show their final value at once.
    await page.goto('/partners');
    await expect(page.locator('[data-count]').filter({ hasText: '1,000' })).toHaveText('1,000+');
    await context.close();
  });

  test('content is visible without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-reveal="fade"]').first()).toHaveCSS('opacity', '1');
    await context.close();
  });
});
