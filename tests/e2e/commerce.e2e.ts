import { test, expect } from '@playwright/test';
test('guest can resume, lose the coach and transfer independently', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const calls: string[] = [];
  await page.route('**/api/coach?*', (r) => {
    const mode = new URL(r.request().url()).searchParams.get('mode')!;
    if (mode === 'stage') return r.fulfill({ json: { session: 'test-session' } });
    calls.push(mode);
    return r.fulfill({ status: 503 });
  });
  await page.goto('/lab');
  const select = page.locator('select');
  const write = () => page.locator('textarea').fill('Check volumes against fixed costs.');
  const click = (name: string) => page.getByRole('button', { name }).click();
  await expect(page.locator('.teaching')).toHaveCount(0);
  await select.selectOption('1');
  await write();
  await click('Lock judgement');
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('commerce-teaching')))
    .toBe('test-session');
  await page.reload();
  await expect(page.getByText('April contribution was ₹18 per order.')).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await select.nth(0).selectOption('0');
    await select.nth(1).selectOption('0');
    await select.nth(2).selectOption('10');
    await write();
    if (!i) {
      await page.getByText('AI Consultant', { exact: true }).click();
      await click('Request an alternative');
      await expect(page.getByText(/Offline prompt/)).toBeVisible();
      await page.getByText('Socratic Mentor').click();
      await click('Request question');
      await expect(page.getByText(/Offline prompt/)).toBeVisible();
    }
    await click(i === 9 ? 'Prepare decision' : 'Next claim');
  }
  await select.selectOption('2');
  await write();
  await page.getByText('Devil’s Advocate').click();
  await click('Challenge my');
  await expect(page.getByText(/Offline prompt/)).toBeVisible();
  await click('Lock decision');
  await expect(page.locator('.teaching')).toHaveCount(0);
  await expect(page.getByText('Socratic Mentor')).toHaveCount(0);
  await write();
  await click('Finish and see');
  await expect(page.getByText(/Objective subtotal/)).toContainText('8.0 / 40');
  await page.getByText('Reflective Coach', { exact: true }).click();
  await click('Review my reasoning');
  await expect(page.getByText(/Offline prompt/)).toBeVisible();
  expect(calls).toEqual(['consultant', 'mentor', 'advocate', 'reflection']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
