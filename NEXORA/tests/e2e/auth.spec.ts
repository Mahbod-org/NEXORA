import { expect, test } from '@playwright/test';

/**
 * Authentication journey: the admin area is protected, invalid logins are
 * rejected with a generic error, and a valid seeded administrator
 * (E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD, defaulting to the seed values)
 * reaches the dashboard.
 */
test('unauthenticated visitors are redirected to the login page', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
});

test('admin area stays protected behind the login page', async ({ page }) => {
  await page.goto('/admin/projects');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('invalid credentials show a generic error', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByRole('textbox', { name: 'Email' }).fill('admin@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('definitely-wrong-pass-99');
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page.getByText(/invalid email or password/i)).toBeVisible({
    timeout: 15_000,
  });
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('a seeded administrator can sign in', async ({ page }) => {
  const email = process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.E2E_ADMIN_PASSWORD ?? 'changeme-admin-1';

  await page.goto('/admin/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
});

test('signing out returns to the login page', async ({ page }) => {
  const email = process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.E2E_ADMIN_PASSWORD ?? 'changeme-admin-1';

  await page.goto('/admin/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

  await page.getByRole('button', { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
});
