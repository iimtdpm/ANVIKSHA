import type { Page } from '@playwright/test';
import { test } from './fixtures';

// Visual QA (brief §11): every route at 1440, 1024 and 390 px, saved to qa/screenshots/<width>/.
// Run with `npm run qa:screenshots`; the images are for a person to review, not compared by the test.
const WIDTHS = [1440, 1024, 390] as const;

const PUBLIC: [string, string][] = [
  ['home', '/'],
  ['about', '/about'],
  ['teaching-note', '/teaching-note'],
  ['ai-transparency', '/ai-transparency'],
  ['concept-note', '/concept-note'],
  ['judges', '/judges'],
  ['play', '/play/sahyadri-valley-fpo'],
  ['report-demo', '/report/demo-realistic'],
  ['not-found', '/no-such-page'],
  ['studio-gate', '/studio'],
];

const FACULTY: [string, string][] = [
  ['studio', '/studio'],
  ['studio-brief', '/studio/sahyadri-valley-fpo?tab=brief'],
  ['studio-exhibits', '/studio/sahyadri-valley-fpo?tab=exhibits'],
  ['studio-claims', '/studio/sahyadri-valley-fpo?tab=claims'],
  ['studio-review', '/studio/sahyadri-valley-fpo?tab=review'],
  ['dashboard-class', '/dashboard/sahyadri-valley-fpo'],
  ['dashboard-simulated', '/dashboard/sahyadri-valley-fpo?data=simulated'],
  ['dashboard-debrief', '/dashboard/sahyadri-valley-fpo?data=simulated&debrief=C4'],
];

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
}

async function shoot(page: Page, width: number, name: string) {
  await settle(page);
  // Debrief mode is a fixed full-screen dialog with its own scroll, so a full-page capture would distort it.
  const fullPage = name !== 'dashboard-debrief';
  await page.screenshot({ path: `qa/screenshots/${width}/${name}.png`, fullPage });
}

for (const width of WIDTHS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const [name, path] of PUBLIC) {
      test(`screenshot ${name}`, async ({ page }) => {
        await page.goto(path);
        await shoot(page, width, name);
      });
    }

    for (const [name, path] of FACULTY) {
      test(`screenshot ${name}`, async ({ page }) => {
        await page.addInitScript(() => sessionStorage.setItem('anviksha:v1:faculty-unlocked', '1'));
        await page.goto(path);
        if (name === 'dashboard-debrief') await page.getByRole('button', { name: 'Reveal the key' }).click();
        await shoot(page, width, name);
      });
    }

    // The nine steps of the student loop, as the judge demo attempt shows them (read-only).
    test('screenshot every step of the loop', async ({ page }) => {
      await page.goto('/review/demo-realistic');
      for (let i = 1; i <= 9; i++) {
        await shoot(page, width, `loop-step-${i}`);
        if (i < 9) await page.getByRole('button', { name: i === 1 ? 'Start' : 'Next', exact: true }).click();
      }
    });
  });
}
