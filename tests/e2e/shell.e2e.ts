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

test('evidence cards show only verified sources, and citations open in a new tab', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#evidence');
  await expect(section.getByText('319', { exact: true })).toBeVisible();
  await expect(section.getByText('52.1%', { exact: true })).toBeVisible();
  await expect(section.getByText('−17%')).toHaveCount(0);
  const s1 = section.getByRole('link', { name: /^S1/ });
  await expect(s1).toHaveAttribute('target', '_blank');
  await expect(s1).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(s1).toHaveAttribute('href', 'https://www.microsoft.com/en-us/research/?p=1135061');
});

test('production build does not contain the unfinished Inquiry Loop', async ({ page }) => {
  await page.goto('/play/koravali-weavers');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found/i);
  await expect(page.getByRole('link', { name: /Try it/ })).toHaveCount(0);
});
