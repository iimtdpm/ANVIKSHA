import { test, expect } from '@playwright/test';
test('guest can resume, lose the coach and transfer independently', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/coach', (r) => r.fulfill({ status: 429 }));
  await page.goto('/lab');
  const select = page.locator('select');
  const write = () => page.locator('textarea').fill('Check volumes against fixed costs.');
  const click = (name: string) => page.getByRole('button', { name }).click();
  await select.selectOption('1');
  await write();
  await click('Lock judgement');
  await page.reload();
  await expect(page.getByText('April contribution was ₹18 per order.')).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await select.nth(0).selectOption('0');
    await select.nth(1).selectOption('0');
    await select.nth(2).selectOption('10');
    await write();
    if (!i) {
      await page.getByText('Optional Socratic coach').click();
      await click('Request question');
      await expect(page.getByText(/Offline prompt/)).toBeVisible();
    }
    await click(i === 9 ? 'Prepare decision' : 'Next claim');
  }
  await select.selectOption('2');
  await write();
  await click('Lock decision');
  await expect(page.getByText('Optional Socratic coach')).toHaveCount(0);
  await write();
  await click('Finish and see');
  await expect(page.getByText(/Objective subtotal/)).toContainText('8.0 / 40');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
