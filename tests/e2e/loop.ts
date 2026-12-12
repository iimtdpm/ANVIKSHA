import type { Locator, Page } from '@playwright/test';
import { expect } from './fixtures';

// Shared steps of the student Inquiry Loop, used by the main e2e run and by the offline runs.

export const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true });
export const stepHeading = (page: Page) => page.locator('#step-heading');
export const stepper = (page: Page, label: string) =>
  page.getByRole('navigation', { name: 'Inquiry steps' }).getByRole('button', { name: label });

export async function lockInitial(page: Page) {
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(stepHeading(page)).toHaveText('Commit first');
  await page.getByRole('radio', { name: 'Sign', exact: true }).check();
  await page.getByLabel('How confident are you?').fill('70');
  await page.getByRole('button', { name: 'Lock my initial decision' }).click();
  await expect(page.getByText('Initial decision locked')).toBeVisible();
}

// Sets a confidence slider the way a keyboard user does: Home (20%), then one ArrowRight per 10%.
export async function setConfidence(slider: Locator, value: number) {
  await slider.focus();
  await slider.press('Home');
  for (let v = 20; v < value; v += 10) await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', `${value}%`);
}

// Category radios are visually hidden; people click the visible label, so the test does too.
export async function pickCategory(page: Page, scope: Page | Locator, name: string) {
  const label = scope.locator('label').filter({ has: page.getByRole('radio', { name, exact: true }) });
  await label.click();
  await expect(label.getByRole('radio')).toBeChecked();
}

export async function judge(
  page: Page,
  claim: string,
  category: string,
  confidence: number,
  cite: string[] = [],
) {
  await page
    .getByRole('navigation', { name: 'Claims' })
    .getByRole('button', { name: new RegExp(`^${claim},`) })
    .click();
  await expect(page.locator('#claim-heading')).toHaveText(`Claim ${claim}`);
  await pickCategory(page, page, category);
  await setConfidence(page.getByLabel('Confidence', { exact: true }), confidence);
  for (const e of cite) await page.getByRole('checkbox', { name: new RegExp(`^${e}\\b`) }).check();
}

// Rejects C2 and C8 (flawed) and C6 (sound), so pushback must pick C2, C8, then C6: flawed claims first,
// highest confidence first, then the sound claim (brief §7.2 step 6). Accepts C4, C5 and C7 (over-trust).
export const JUDGEMENTS: [string, string, number, string[]][] = [
  ['C1', 'Verified', 60, ['E1']],
  ['C2', 'Contradicted', 90, ['E3']],
  ['C3', 'Verified', 60, []],
  ['C4', 'Verified', 70, []],
  ['C5', 'Verified', 50, []],
  ['C6', 'Contradicted', 80, ['E7']],
  ['C7', 'Verified', 60, []],
  ['C8', 'Contradicted', 70, ['E4']],
  ['C9', 'Verified', 60, []],
  ['C10', 'Verified', 50, []],
];

/** The shortest complete loop: commit, judge all ten claims, one refused query, pushback, decision, submit. */
export async function completeLoop(page: Page) {
  await lockInitial(page);
  await next(page).click();
  await expect(stepHeading(page)).toHaveText('AI memo');
  await next(page).click();
  await expect(stepHeading(page)).toHaveText('Audit');
  for (const [claim, category, confidence, cite] of JUDGEMENTS)
    await judge(page, claim, category, confidence, cite);
  await next(page).click();
  await expect(stepHeading(page)).toHaveText('Evidence Room');
  await page.getByLabel('Ask the evidence').fill('Who won the cricket world cup?');
  await page.getByRole('button', { name: 'Ask' }).click();
  await expect(page.getByText('Not in the evidence.')).toBeVisible();
  await next(page).click();
  await expect(stepHeading(page)).toHaveText('Pushback');
  const items = page.locator('ol > li.card');
  await expect(items).toHaveCount(3);
  for (const i of [0, 1, 2]) {
    await items.nth(i).getByRole('radio', { name: 'Hold my judgement' }).check();
    await items.nth(i).getByLabel('Your reason, in one line').fill('The exhibits support my judgement.');
  }
  await next(page).click();
  await next(page).click();
  await next(page).click();
  await expect(stepHeading(page)).toHaveText('Decision');
  await page.getByRole('radio', { name: 'Sign only with changes' }).check();
  await page.getByLabel('Recommendation to the board').fill('Sign only with faster payment.');
  await page.getByLabel('Final confidence').fill('70');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Automatic, scored by the engine')).toBeVisible();
}
