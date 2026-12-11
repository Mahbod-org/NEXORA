import { expect, test } from '@playwright/test';

/**
 * Admin CRUD journey: sign in, create a category through the generic
 * admin form, see it in the table, then delete it again.
 */
test('admin can create and delete a category', async ({ page }) => {
  const email = process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.E2E_ADMIN_PASSWORD ?? 'changeme-admin-1';

  await page.goto('/admin/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

  await page.goto('/admin/categories');
  const slug = `e2e-category-${Date.now()}`;

  await page.getByRole('textbox', { name: 'Slug' }).fill(slug);
  // first locale tab is EN
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('E2E Test Category');
  await page.getByRole('button', { name: /create category/i }).click();
  await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 15_000 });
  const row = page.locator('tr', { hasText: slug });
  await expect(row).toBeVisible({ timeout: 15_000 });

  // delete it again (confirm dialog)
  page.once('dialog', (dialog) => dialog.accept());
  await row.getByRole('button', { name: /delete/i }).click();
  await expect(row).toHaveCount(0, { timeout: 15_000 });
});
