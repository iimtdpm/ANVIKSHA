// A tab opened before a redeploy asks for page chunks that no longer exist. These tests make the Play chunk
// fail the way it does then (an HTML answer where a script is expected). They deliberately cause module errors
// in the console, so they use Playwright's own test, not the console-guarding fixture.
import { test, expect, type Page } from '@playwright/test';

const PLAY_CHUNK = /\/assets\/Play-[^/]*\.js$/;

async function failPlayChunk(page: Page, times: number) {
  let failed = 0;
  await page.route(PLAY_CHUNK, async (route) => {
    if (failed >= times) return route.continue();
    failed += 1;
    await route.fulfill({
      status: 404,
      contentType: 'text/html',
      body: '<!doctype html><title>Not found</title>',
    });
  });
}

test('a missing page chunk reloads once and the page then loads', async ({ page }) => {
  await page.goto('/');
  await failPlayChunk(page, 1);
  let loads = 0;
  page.on('load', () => (loads += 1));
  await page.getByRole('link', { name: 'Try a case' }).first().click();
  await expect(page.locator('#step-heading')).toHaveText('Brief');
  expect(loads).toBe(1);
  await expect(page.getByText('Unexpected Application Error')).toHaveCount(0);
});

test('a chunk that stays missing shows a plain message, without a reload loop', async ({ page }) => {
  await page.goto('/');
  await failPlayChunk(page, 100);
  let loads = 0;
  page.on('load', () => (loads += 1));
  await page.getByRole('link', { name: 'Try a case' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'ANVIKSHA has been updated' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  await page.waitForTimeout(1500);
  expect(loads).toBe(1);
  await expect(page.getByText('Unexpected Application Error')).toHaveCount(0);
});
