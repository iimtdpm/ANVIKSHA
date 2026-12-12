import { test, expect } from './fixtures';

test('home renders the wordmark, subtitle and tagline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/ANVIKSHA/);
  await expect(page.getByText('The Managerial Judgement Lab for the AI Age')).toBeVisible();
  await expect(page.getByText('Investigate before you believe — or dismiss.')).toBeVisible();
});

test('unknown routes show a not-found page with a way home', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Return to the home page' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('skip link moves focus to main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
