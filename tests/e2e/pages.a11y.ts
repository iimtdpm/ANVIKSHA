import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const PUBLIC = [
  '/',
  '/about',
  '/teaching-note',
  '/ai-transparency',
  '/concept-note',
  '/judges',
  '/play/sahyadri-valley-fpo',
  '/report/demo-realistic',
  '/review/demo-realistic',
  '/no-such-page',
  // The faculty passcode gate itself.
  '/studio',
];

// Faculty pages, opened past the passcode gate (it is kept in sessionStorage for the tab).
const FACULTY = [
  '/studio',
  '/studio/sahyadri-valley-fpo?tab=brief',
  '/studio/sahyadri-valley-fpo?tab=exhibits',
  '/studio/sahyadri-valley-fpo?tab=claims',
  '/studio/sahyadri-valley-fpo?tab=review',
  '/dashboard/sahyadri-valley-fpo',
  '/dashboard/sahyadri-valley-fpo?data=simulated',
  '/dashboard/sahyadri-valley-fpo?data=simulated&debrief=C4',
];

async function scan(page: Page) {
  await page.waitForLoadState('networkidle');
  // Measure contrast on settled colours, not mid-animation.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

for (const route of PUBLIC) {
  test(`axe: ${route} has no WCAG 2.2 A/AA violations`, async ({ page }) => {
    await page.goto(route);
    await scan(page);
  });
}

for (const route of FACULTY) {
  test(`axe (faculty): ${route} has no WCAG 2.2 A/AA violations`, async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('anviksha:v1:faculty-unlocked', '1'));
    await page.goto(route);
    await expect(page.getByLabel('Faculty passcode')).toHaveCount(0);
    if (route.includes('debrief')) await page.getByRole('button', { name: 'Reveal the key' }).click();
    await scan(page);
  });
}

// Phone width: data tables become cards, the header stacks and Debrief mode wraps its controls.
const PHONE = ['/', '/about', '/teaching-note', '/ai-transparency', '/report/demo-realistic'];
test.describe('390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const route of PHONE) {
    test(`axe at 390 px: ${route}`, async ({ page }) => {
      await page.goto(route);
      await scan(page);
    });
  }
  test('axe at 390 px: Debrief mode', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('anviksha:v1:faculty-unlocked', '1'));
    await page.goto('/dashboard/sahyadri-valley-fpo?data=simulated&debrief=C4');
    await page.getByRole('button', { name: 'Reveal the key' }).click();
    await scan(page);
    // Every control of the dialog fits on screen.
    for (const name of ['Previous', 'Next', 'Close debrief']) {
      const box = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
  });
});
