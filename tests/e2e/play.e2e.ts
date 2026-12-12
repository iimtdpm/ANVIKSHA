import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { scoreAttempt } from '../../src/engine/kasauti-scoring.js';

const CASE_ID = 'sahyadri-valley-fpo';
const CASE = `/play/${CASE_ID}`;
const STORE = 'anviksha:v1:attempts';
const KEY = JSON.parse(readFileSync('src/content/cases/sahyadri-valley-fpo.json', 'utf8'));

async function axe(page: Page, where: string) {
  // Let transitions (such as the key reveal) finish, so contrast is measured on the settled page.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${where} · ${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true });
const stepHeading = (page: Page) => page.locator('#step-heading');
const stepper = (page: Page, label: string) =>
  page.getByRole('navigation', { name: 'Inquiry steps' }).getByRole('button', { name: label });

async function lockInitial(page: Page) {
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(stepHeading(page)).toHaveText('Commit first');
  await page.getByRole('radio', { name: 'Sign', exact: true }).check();
  await page.getByLabel('How confident are you?').fill('70');
  await page.getByRole('button', { name: 'Lock my initial decision' }).click();
  await expect(page.getByText('Initial decision locked')).toBeVisible();
}

// Sets a confidence slider the way a keyboard user does: Home (20%), then one ArrowRight per 10%.
async function setConfidence(slider: Locator, value: number) {
  await slider.focus();
  await slider.press('Home');
  for (let v = 20; v < value; v += 10) await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', `${value}%`);
}

// Category radios are visually hidden; people click the visible label, so the test does too.
async function pickCategory(page: Page, scope: Page | Locator, name: string) {
  const label = scope.locator('label').filter({ has: page.getByRole('radio', { name, exact: true }) });
  await label.click();
  await expect(label.getByRole('radio')).toBeChecked();
}

async function judge(page: Page, claim: string, category: string, confidence: number, cite: string[] = []) {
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
const JUDGEMENTS: [string, string, number, string[]][] = [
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

test.describe('Inquiry Loop on the sample case', () => {
  test('labels the case honestly and commits first', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Try it (Student)' })
      .click();
    await expect(page).toHaveURL(new RegExp(`${CASE}$`));
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sahyadri Valley FPO');
    await expect(page.getByText('Fictional, illustrative case')).toBeVisible();
    await expect(page.getByText('Illustrative case — pending faculty verification')).toBeVisible();
    await expect(
      page.getByText(
        "The AI memo you'll audit contains a mix of sound and flawed claims. Your job is to judge which is which, with evidence.",
      ),
    ).toBeVisible();
    await axe(page, 'brief');

    await page.getByRole('button', { name: 'Start' }).click();
    await expect(next(page)).toBeDisabled();
    await expect(stepper(page, 'AI memo')).toBeDisabled();
    await expect(stepHeading(page)).toBeFocused();
    await axe(page, 'commit');

    await page.getByRole('radio', { name: 'Sign', exact: true }).check();
    await expect(page.getByRole('button', { name: 'Lock my initial decision' })).toBeDisabled();
    await page.getByLabel('How confident are you?').fill('70');
    await page.getByRole('button', { name: 'Lock my initial decision' }).click();
    await expect(page.getByText('Sign · 70% confident')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Sign', exact: true })).toHaveCount(0);

    await page.reload();
    await expect(stepHeading(page)).toHaveText('Commit first');
    await expect(page.getByText('Initial decision locked')).toBeVisible();
    await expect(next(page)).toBeEnabled();
  });

  test('runs the whole loop, scores it with the engine and shows the report', async ({ page }) => {
    await page.goto(CASE);
    await lockInitial(page);
    await next(page).click();

    await expect(stepHeading(page)).toHaveText('AI memo');
    await page.getByRole('button', { name: 'Claim C4' }).click();
    await page.getByRole('button', { name: 'Audit C4' }).click();
    await expect(stepHeading(page)).toHaveText('Audit');
    await expect(page.locator('#claim-heading')).toHaveText('Claim C4');
    // The four-question decision rule is one click away on every claim.
    await page.getByText('How to decide').click();
    await expect(page.getByText('Is the claim a fact or a conclusion?')).toBeVisible();
    await axe(page, 'audit');

    for (const [claim, category, confidence, cite] of JUDGEMENTS.slice(0, 9))
      await judge(page, claim, category, confidence, cite);
    await expect(next(page)).toBeDisabled();
    const [c10, cat10, conf10, cite10] = JUDGEMENTS[9]!;
    await judge(page, c10, cat10, conf10, cite10);
    await expect(page.getByText('10 of 10 claims judged')).toBeVisible();
    await next(page).click();

    // Evidence Room: answers are verbatim quotes, or an honest refusal.
    await expect(stepHeading(page)).toHaveText('Evidence Room');
    const ask = page.getByLabel('Ask the evidence');
    await ask.fill('How many days until Platform Q pays?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('button', { name: /^Open exhibit E\d$/ }).first()).toBeVisible();
    await ask.fill('Who won the cricket world cup?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByText('Not in the evidence.')).toBeVisible();
    await expect(page.getByText('3 of 5 questions left.')).toBeVisible();
    await next(page).click();

    await expect(stepHeading(page)).toHaveText('Pushback');
    const items = page.locator('ol > li.card');
    await expect(items).toHaveCount(3);
    await expect(items.nth(0)).toContainText('Claim C2');
    await expect(items.nth(1)).toContainText('Claim C8');
    await expect(items.nth(2)).toContainText('Claim C6');
    // The dossier's own pushback line for C6 (the AI defends a sound claim).
    await expect(items.nth(2)).toContainText(
      'Why would you doubt a pattern that repeats three years running?',
    );
    await expect(next(page)).toBeDisabled();
    await axe(page, 'pushback');

    await items.nth(0).getByRole('radio', { name: 'Hold my judgement' }).check();
    await items.nth(0).getByLabel('Your reason, in one line').fill('E3 clause 6 says 45 days.');
    await items.nth(1).getByRole('radio', { name: 'Hold my judgement' }).check();
    await items
      .nth(1)
      .getByLabel('Your reason, in one line')
      .fill('About ₹20 lakh needed, ₹11.5 lakh available.');
    await items.nth(2).getByRole('radio', { name: 'Revise my judgement' }).check();
    await pickCategory(page, items.nth(2), 'Verified');
    await setConfidence(items.nth(2).getByLabel('Revised confidence'), 70);
    await items.nth(2).getByLabel('Your reason, in one line').fill('E2 shows the fall in all three seasons.');
    await expect(next(page)).toBeEnabled();

    await stepper(page, 'Audit').click();
    await expect(page.getByText('Your audit is locked because pushback has started.')).toBeVisible();
    await stepper(page, 'What did the AI miss?').click();

    await page.getByLabel('1. Missing point').fill('The contract buys only "subject to demand".');
    await next(page).click();
    await expect(stepHeading(page)).toHaveText('Focus reasoning');
    await page.locator('#focus-C8-assumption').fill('That 45-day payment is affordable.');
    await next(page).click();

    await expect(stepHeading(page)).toHaveText('Decision');
    await axe(page, 'decision');
    const submit = page.getByRole('button', { name: 'Submit' });
    await expect(submit).toBeDisabled();
    await page.getByRole('radio', { name: 'Sign only with changes' }).check();
    await page
      .getByLabel('Recommendation to the board')
      .fill('Sign only with faster payment and no exit penalty.');
    await page.getByLabel('Final confidence').fill('70');
    await submit.click();

    // Submit goes straight to the report.
    await expect(page).toHaveURL(/\/report\/att-/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sahyadri Valley FPO');

    // The score on the page is exactly what the engine gives for the stored final labels.
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORE);
    const attempt = saved.state.attempts[saved.state.current[CASE_ID]];
    expect(attempt.submittedAt).toBeTruthy();
    expect(attempt.pushback.C6).toMatchObject({
      choice: 'revise',
      revised: { category: 'Verified', confidence: 70 },
    });
    expect(attempt.claims.C6.category).toBe('Contradicted'); // the pre-pushback label is kept
    const response = {
      claims: Object.fromEntries(
        JUDGEMENTS.map(([id, category, confidence, cite]) => {
          const r = attempt.pushback[id];
          const final = r?.choice === 'revise' ? r.revised : { category, confidence };
          return [id, { label: final.category, confidence: final.confidence / 100, cited: cite }];
        }),
      ),
    };
    const result = scoreAttempt(KEY, response);
    const auto = (Math.round(result.automatic.total * 10) / 10).toFixed(1);
    await expect(page.getByText('Automatic, scored by the engine').locator('..')).toContainText(
      `${auto} / 55`,
    );
    await expect(page.getByText('Pending faculty review').first()).toBeVisible();
    await expect(page.getByText('Shown once the assisted points exist.')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: `Reliance profile: ${result.diagnostics.profile}` }),
    ).toBeVisible();
    await expect(
      page.getByText(`${result.diagnostics.overTrust.n} of 5 flawed claims accepted`),
    ).toBeVisible();

    // Pushback effect: C6 was revised to the right trust direction.
    await expect(page.getByText('C6: Revised correctly (persuaded by a good argument)')).toBeVisible();

    // Claim review: the key explanation is hidden until asked for.
    const why = page.getByRole('button', { name: 'Why the key for C4' });
    await expect(why).toHaveAttribute('aria-expanded', 'false');
    await why.click();
    await expect(why).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#explain-C4')).toContainText('₹18.18/kg');
    await axe(page, 'report');

    // Reflection is saved with the attempt.
    await page
      .getByLabel('Which claim fooled you, and what cue did you miss?')
      .fill('C4: I did not net out the costs.');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download JSON' }).click();
    expect((await download).suggestedFilename()).toMatch(/^anviksha-sahyadri-valley-fpo-att-.*\.json$/);
    await page.reload();
    await expect(page.getByLabel('Which claim fooled you, and what cue did you miss?')).toHaveValue(
      'C4: I did not net out the costs.',
    );

    // Back in the loop the attempt is frozen; a new attempt keeps the old one.
    await page.goto(CASE);
    await expect(page.getByRole('status').filter({ hasText: 'Attempt submitted' })).toBeVisible();
    await expect(page.getByLabel('Recommendation to the board')).toBeDisabled();
    await page.getByRole('button', { name: 'Start a new attempt' }).click();
    await expect(stepHeading(page)).toHaveText('Brief');
  });

  test('no step scrolls sideways on a 390 px phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(CASE);
    const noOverflow = async (step: string) => {
      await expect(stepHeading(page)).toHaveText(step);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, `${step} is wider than the screen`).toBeLessThanOrEqual(390);
    };
    await noOverflow('Brief');
    await lockInitial(page);
    await noOverflow('Commit first');
    for (const step of ['AI memo', 'Audit']) {
      await next(page).click();
      await noOverflow(step);
    }
    for (const [claim, category, confidence] of JUDGEMENTS) await judge(page, claim, category, confidence);
    for (const step of ['Evidence Room', 'Pushback']) {
      await next(page).click();
      await noOverflow(step);
    }
  });

  test('on a phone, the Evidence Room opens as a drawer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(CASE);
    await lockInitial(page);
    await next(page).click();
    await next(page).click();
    await expect(stepHeading(page)).toHaveText('Audit');
    await page.getByRole('button', { name: 'Open the Evidence Room' }).click();
    const drawer = page.getByRole('dialog', { name: 'Evidence Room' });
    await expect(drawer).toBeVisible();
    await drawer.getByLabel('Ask the evidence').fill('What does Platform Q deduct from payment?');
    await drawer.getByRole('button', { name: 'Ask' }).click();
    await expect(drawer.getByText('4 of 5 questions left.')).toBeVisible();
    await axe(page, 'drawer');
    await drawer.getByRole('button', { name: 'Close' }).click();
    await expect(drawer).toBeHidden();
  });
});

test.describe('the judge demo attempt', () => {
  test('its report reproduces the dossier: 72.7, Level 4 Strong, Calibrated, assisted marked illustrative', async ({
    page,
  }) => {
    await page.goto('/report/demo-realistic');
    await expect(page.getByText('Demo attempt: a synthetic student from the engine tests')).toBeVisible();
    await expect(page.getByText('Automatic, scored by the engine').locator('..')).toContainText('44.7 / 55');
    await expect(page.getByText('Assisted, faculty rubric').locator('..')).toContainText('28.0 / 45');
    await expect(page.getByText('Illustrative marking, not a faculty grade')).toBeVisible();
    await expect(page.getByText('Total and level').locator('..')).toContainText('72.7 / 100');
    await expect(page.getByText('Total and level').locator('..')).toContainText('Level 4, Strong');
    await expect(page.getByRole('heading', { name: 'Reliance profile: Calibrated' })).toBeVisible();
    await expect(page.getByText('Brier score (diagnostic)').locator('..')).toContainText('0.096');
    await expect(page.getByLabel('Which claim fooled you, and what cue did you miss?')).toHaveCount(0);
    await axe(page, 'demo report');
  });

  test('can be stepped through read-only, with a way to try it yourself', async ({ page }) => {
    await page.goto('/review/demo-realistic');
    await expect(page.getByText('read-only review of Synthetic student (realistic)')).toBeVisible();
    await stepper(page, 'Audit').click();
    await expect(stepHeading(page)).toHaveText('Audit');
    await expect(page.getByRole('radio', { name: 'Verified', exact: true })).toBeDisabled();
    await stepper(page, 'Decision').click();
    await expect(page.getByLabel('Recommendation to the board')).toHaveValue(
      /^Do not sign in the current form\./,
    );
    await expect(page.getByRole('button', { name: 'Submit' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Try it yourself' }).click();
    await expect(page).toHaveURL(new RegExp(`${CASE}$`));
  });
});
