import { test, expect } from './fixtures';

test('home offers a case and optional coach', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('trust this AI?');
  await expect(page.getByRole('link', { name: /Start Sahyadri/ })).toBeVisible();
  await page.getByRole('link', { name: 'Try AI coach' }).click();
  await expect(page.locator('#coach summary')).toBeInViewport();
  await page.goto('/about#sources');
  await expect(page.locator('#sources a')).toHaveCount(3);
  await expect(page.locator('#sources a').first()).toBeVisible();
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
  await page.getByText('How the lab works').click();
  const section = page.locator('#evidence');
  await expect(section.getByText('319', { exact: true })).toBeVisible();
  await expect(section.getByText('52.1%', { exact: true })).toBeVisible();
  await expect(section.getByText('−17%')).toHaveCount(0);
  const s1 = section.getByRole('link', { name: /^S1/ });
  await expect(s1).toHaveAttribute('target', '_blank');
  await expect(s1).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(s1).toHaveAttribute('href', 'https://www.microsoft.com/en-us/research/?p=1135061');
});

test('the unverified draft case is not playable', async ({ page }) => {
  await page.goto('/play/koravali-weavers');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found/i);
});
