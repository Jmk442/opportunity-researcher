import { test, expect } from '@playwright/test';

test.describe('Research Flow', () => {
  test('user can complete full research flow', async ({ page }) => {
    // 1. Navigate to homepage
    await page.goto('/');
    await expect(page).toHaveTitle(/AI Opportunity Researcher/i);

    // 2. Enter niche
    await page.fill('[id="niche"]', 'Dental Practices');

    // 3. Submit form
    await page.click('button[type="submit"]');

    // 4. Check loading state
    await expect(page.getByText(/Generating/i)).toBeVisible();

    // Note: In real e2e tests with live API, add waits for report rendering
    // For stubbed/mocked API tests, expect specific response handling
  });

  test('form validates required niche field', async ({ page }) => {
    await page.goto('/');
    await page.click('button[type="submit"]');
    await expect(page.getByText(/Target industry is required/i)).toBeVisible();
  });

  test('export buttons appear after report generation', async ({ page }) => {
    // This test assumes a mocked API response
    await page.goto('/');
    await page.fill('[id="niche"]', 'Test Industry');
    await page.click('button[type="submit"]');

    // Wait for report to render (with mock)
    await expect(page.getByRole('region', { name: /Research report results/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Markdown/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /CSV/i })).toBeVisible();
  });
});
