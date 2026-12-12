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
