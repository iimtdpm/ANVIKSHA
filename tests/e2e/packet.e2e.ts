import { test, expect } from './fixtures';
import { completeLoop } from './loop';
test('Full round and private cross-device exchange', async ({ page, browser }) => {
  await page.goto('/play/sahyadri-valley-fpo');
  await completeLoop(page);
  const download = page.waitForEvent('download');
  await page.getByText('Export for faculty', { exact: true }).click();
  const file = await download;
  const teacher = await browser.newPage();
  await teacher.goto(new URL('/judges', page.url()).href);
  await teacher.getByText('Show me the dashboard').click();
  await teacher.getByRole('dialog').waitFor();
  await teacher.keyboard.press('Escape');
  await teacher.locator('label').filter({ hasText: 'This class (this browser' }).first().click();
  await teacher.getByText('Class files, appeals', { exact: false }).first().click();
  await teacher
    .locator('input[type=file]')
    .first()
    .setInputFiles(await file.path());
  await expect(teacher.getByText(/1 imported/)).toBeVisible();
  await teacher.close();
});
