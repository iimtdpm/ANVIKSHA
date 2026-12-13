import { test, expect } from './fixtures';
import { completeLoop } from './loop';
test('parallel audit and portable class report', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Class code').fill('MBA-B');
  await page.getByText(/Start Tiruppur/).click();
  await completeLoop(page);
  await expect(page.getByText(/class MBA-B/)).toBeVisible();
  await page.getByPlaceholder(/Include the claim/).fill('C7 check E4');
  const result = page.waitForEvent('download');
  await page.getByText('Export for faculty').click();
  const path = await (await result).path();
  await page.evaluate(() => localStorage.clear());
  await page.goto('/dashboard/tiruppur');
  await page.locator('input[type=password]').fill('kasauti-2026');
  await page.locator('input[type=password]').press('Enter');
  await page.getByText(/Class files, appeals/).click();
  await page.locator('input[type=file]').setInputFiles(path);
  await expect(page.getByText(/1 imported/)).toBeVisible();
  await expect(page.getByText(/C7 check E4/)).toBeVisible();
  await page.getByRole('checkbox', { name: 'C2', exact: true }).check();
  await page
    .getByRole('link', { name: /Participant / })
    .first()
    .click();
  await expect(page.locator('#step-heading')).toBeVisible();
  await page.getByText('Open the Kasauti Score report').click();
  await expect(page.getByText(/Withdrawn from automatic scoring: C2/)).toBeVisible();
});
