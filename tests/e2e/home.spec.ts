import { expect, test } from '@playwright/test';

/**
 * Critical journey: the homepage renders, navigation works and the
 * language switcher keeps the visitor on the same route.
 */
test('homepage renders hero, sections and footer', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.getByRole('link', { name: /projects/i }).first()).toBeVisible();
});

test('navigates from the header to the services page', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /services/i }).click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(page.getByRole('heading', { name: /services/i, level: 1 })).toBeVisible();
});

test('switching language keeps the current route and flips direction', async ({ page }) => {
  await page.goto('/en/services');
  await page.getByRole('button', { name: /switch language/i }).click();
  await page.getByRole('option', { name: /فارسی/ }).click();

  await expect(page).toHaveURL(/\/fa\/services$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
});

test('localized 404 renders for unknown routes', async ({ page }) => {
  await page.goto('/en/this-route-does-not-exist');
  await expect(page.getByRole('heading', { name: /404/i })).toBeVisible();
});

test('SEO metadata: canonical and hreflang alternates exist', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  const alternates = await page
    .locator('link[rel="alternate"][hreflang]')
    .count();
  expect(alternates).toBeGreaterThanOrEqual(2);
});

test('theme preference persists after reload', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: /toggle theme/i }).click();

  // capture whichever theme the toggle selected (independent of system prefs)
  const afterClick = await page.locator('html').getAttribute('class');
  const theme = /dark/.test(afterClick ?? '') ? 'dark' : 'light';
  expect(afterClick).toContain(theme);

  await page.reload();
  // persisted via localStorage by next-themes
  await expect(page.locator('html')).toHaveClass(new RegExp(theme));
});
