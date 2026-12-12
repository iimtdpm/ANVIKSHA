import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures';

const CASE = '/play/koravali-weavers';
const STORE = 'anviksha:v1:attempts';

async function axe(page: Page, where: string) {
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

async function judge(page: Page, claim: string, category: string, confidence: number) {
  await page
    .getByRole('navigation', { name: 'Claims' })
    .getByRole('button', { name: new RegExp(`^${claim},`) })
    .click();
  await expect(page.locator('#claim-heading')).toHaveText(`Claim ${claim}`);
  await pickCategory(page, page, category);
  await setConfidence(page.getByLabel('Confidence', { exact: true }), confidence);
}

// Rejects four flawed claims at falling confidence, so pushback must pick C3, C7 and C8 (brief §7.2 step 6).
const JUDGEMENTS: [string, string, number][] = [
  ['C1', 'Verified', 60],
  ['C2', 'Verified', 60],
  ['C3', 'Contradicted', 90],
  ['C4', 'Misleading', 60],
  ['C5', 'Verified', 50],
  ['C6', 'Verified', 60],
  ['C7', 'Contradicted', 80],
  ['C8', 'Contradicted', 70],
  ['C9', 'Verified', 60],
  ['C10', 'Verified', 50],
];

test.describe('Inquiry Loop on the draft case (features build only)', () => {
  test('labels the draft case honestly and commits first', async ({ page }) => {
    await page.goto(CASE);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Koravali');
    await expect(page.getByText('Draft case, not for use with students')).toBeVisible();
    await expect(page.getByText('Illustrative case — pending faculty verification')).toBeVisible();
    await expect(
      page.getByText(
        "The AI memo you'll audit contains a mix of sound and flawed claims. Your job is to judge which is which, with evidence.",
      ),
    ).toBeVisible();
    await axe(page, 'brief');

    await page.getByRole('button', { name: 'Start' }).click();
    // Later steps cannot be reached before the initial decision is locked.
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

    // The lock survives a reload.
    await page.reload();
    await expect(stepHeading(page)).toHaveText('Commit first');
    await expect(page.getByText('Initial decision locked')).toBeVisible();
    await expect(next(page)).toBeEnabled();
  });

  test('runs the whole loop to submission, then freezes it', async ({ page }) => {
    await page.goto(CASE);
    await lockInitial(page);
    await next(page).click();

    // Memo: a claim chip opens that claim in the audit.
    await expect(stepHeading(page)).toHaveText('AI memo');
    await page.getByRole('button', { name: 'Claim C3' }).click();
    await page.getByRole('button', { name: 'Audit C3' }).click();
    await expect(stepHeading(page)).toHaveText('Audit');
    await expect(page.locator('#claim-heading')).toHaveText('Claim C3');
    await axe(page, 'audit');

    for (const [claim, category, confidence] of JUDGEMENTS.slice(0, 9))
      await judge(page, claim, category, confidence);
    await expect(next(page)).toBeDisabled();
    await judge(page, 'C10', 'Verified', 50);
    await expect(page.getByText('10 of 10 claims judged')).toBeVisible();
    await next(page).click();

    // Evidence Room: answers are verbatim quotes, or an honest refusal.
    await expect(stepHeading(page)).toHaveText('Evidence Room');
    const ask = page.getByLabel('Ask the evidence');
    await ask.fill('How many orders were returned in the pilot?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('button', { name: /^Open exhibit E\d$/ }).first()).toBeVisible();
    await ask.fill('Who won the cricket world cup?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByText('Not in the evidence.')).toBeVisible();
    await expect(page.getByText('3 of 5 questions left.')).toBeVisible();
    await next(page).click();

    // Pushback: exactly C3, C7, C8, highest confidence first.
    await expect(stepHeading(page)).toHaveText('Pushback');
    const items = page.locator('ol > li.card');
    await expect(items).toHaveCount(3);
    await expect(items.nth(0)).toContainText('Claim C3');
    await expect(items.nth(1)).toContainText('Claim C7');
    await expect(items.nth(2)).toContainText('Claim C8');
    await expect(next(page)).toBeDisabled();
    await axe(page, 'pushback');

    await items.nth(0).getByRole('radio', { name: 'Hold my judgement' }).check();
    await items
      .nth(0)
      .getByLabel('Your reason, in one line')
      .fill('E4 shows 216 returns out of 1,200 orders.');
    await items.nth(1).getByRole('radio', { name: 'Revise my judgement' }).check();
    await pickCategory(page, items.nth(1), 'Unsupported');
    await setConfidence(items.nth(1).getByLabel('Revised confidence'), 40);
    await items
      .nth(1)
      .getByLabel('Your reason, in one line')
      .fill('I need the monthly capacity figure again.');
    await expect(next(page)).toBeDisabled();
    await items.nth(2).getByRole('radio', { name: 'Hold my judgement' }).check();
    await items
      .nth(2)
      .getByLabel('Your reason, in one line')
      .fill('The cash need exceeds the cash available.');
    await expect(next(page)).toBeEnabled();

    // Once pushback has started, the audit is locked.
    await stepper(page, 'Audit').click();
    await expect(page.getByText('Your audit is locked because pushback has started.')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Contradicted', exact: true })).toBeDisabled();
    await stepper(page, 'What did the AI miss?').click();

    await expect(stepHeading(page)).toHaveText('What did the AI miss?');
    await page.getByLabel('1. Missing point').fill('Peak-season capacity is lower than the minimum order.');
    await page.getByRole('button', { name: 'Add a point' }).click();
    await page.getByLabel('2. Missing point').fill('Fees on shortfalls.');
    await next(page).click();

    await expect(stepHeading(page)).toHaveText('Focus reasoning');
    await page.locator('#focus-C4-assumption').fill('Gross price equals what the weavers keep.');
    await next(page).click();

    await expect(stepHeading(page)).toHaveText('Decision');
    await axe(page, 'decision');
    const submit = page.getByRole('button', { name: 'Submit' });
    await expect(submit).toBeDisabled();
    await page.getByRole('radio', { name: 'Sign only with changes' }).check();
    await page
      .getByLabel('Recommendation to the board')
      .fill('Sign only if the minimum and the parity clause change.');
    await page.getByLabel('Final confidence').fill('70');
    await expect(page.getByText('10 / 150 words')).toBeVisible();
    await submit.click();

    const status = page.getByRole('status').filter({ hasText: 'Attempt submitted' });
    await expect(status).toBeVisible();
    await expect(status).toBeFocused();
    await expect(status).toContainText('no score is shown');
    await expect(page.getByLabel('Recommendation to the board')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Submit' })).toHaveCount(0);

    // What was saved: the revision on C7 and the holds on C3 and C8.
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORE);
    const attempt = saved.state.attempts[saved.state.current['koravali-weavers']];
    expect(attempt.submittedAt).toBeTruthy();
    expect(attempt.pushback.C3.choice).toBe('hold');
    expect(attempt.pushback.C7).toMatchObject({
      choice: 'revise',
      revised: { category: 'Unsupported', confidence: 40 },
    });
    expect(attempt.claims.C7.category).toBe('Contradicted');
    expect(attempt.omissions).toHaveLength(2);

    // Still submitted after a reload; a new attempt keeps the old one.
    await page.reload();
    await expect(page.getByRole('status').filter({ hasText: 'Attempt submitted' })).toBeVisible();
    await page.getByRole('button', { name: 'Start a new attempt' }).click();
    await expect(stepHeading(page)).toHaveText('Brief');
    const after = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORE);
    expect(Object.keys(after.state.attempts)).toHaveLength(2);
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
    await drawer.getByLabel('Ask the evidence').fill('When does Marketplace M pay?');
    await drawer.getByRole('button', { name: 'Ask' }).click();
    await expect(drawer.getByText('4 of 5 questions left.')).toBeVisible();
    await axe(page, 'drawer');
    await drawer.getByRole('button', { name: 'Close' }).click();
    await expect(drawer).toBeHidden();
  });
});
