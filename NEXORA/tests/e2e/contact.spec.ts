import { expect, test } from '@playwright/test';

/**
 * Contact journey: validation errors first, then a successful submission
 * that is persisted (the success panel only appears after the server
 * action stored the message in PostgreSQL).
 */
test('contact form shows validation feedback', async ({ page }) => {
  await page.goto('/en/contact');
  await page.getByRole('button', { name: /send message/i }).click();

  await expect(page.getByText(/this field is required/i).first()).toBeVisible();
});

test('contact form accepts a valid submission', async ({ page }) => {
  await page.goto('/en/contact');
  // wait longer than the minimum fill-time guard
  await page.waitForTimeout(2200);

  await page.getByRole('textbox', { name: 'Your name' }).fill('Playwright Test');
  await page.getByRole('textbox', { name: 'Email address' }).fill('playwright@example.com');
  await page.getByRole('textbox', { name: 'Subject' }).fill('Automated e2e submission');
  await page.getByRole('textbox', { name: 'Message' }).fill(
    'This message was created by an automated Playwright run.'
  );
  await page.getByRole('button', { name: /send message/i }).click();

  await expect(page.getByText(/message sent/i)).toBeVisible({ timeout: 10_000 });
});
