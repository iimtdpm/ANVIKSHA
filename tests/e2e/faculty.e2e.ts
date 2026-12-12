import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const SAMPLE = 'sahyadri-valley-fpo';
const ATTEMPTS_KEY = 'anviksha:v1:attempts';
const STUDIO_KEY = 'anviksha:v1:studio';

async function unlock(page: Page) {
  await page.goto('/studio');
  await page.getByLabel('Faculty passcode').fill('kasauti-2026');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Case Studio' })).toBeVisible();
}

test.describe('faculty passcode', () => {
  test('refuses a wrong passcode and survives a reload once unlocked', async ({ page }) => {
    await page.goto('/dashboard/' + SAMPLE);
    await page.getByLabel('Faculty passcode').fill('wrong');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(page.getByRole('alert')).toContainText('not right');
    await page.getByLabel('Faculty passcode').fill('kasauti-2026');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Debrief dashboard' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Debrief dashboard' })).toBeVisible();
  });
});

test.describe('Case Studio', () => {
  test('publish stays disabled until the key is valid and every claim is approved', async ({ page }) => {
    await unlock(page);
    await page.goto(`/studio/${SAMPLE}?tab=review`);
    await expect(page.getByRole('heading', { name: 'Publish gate' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Publish for students' })).toBeDisabled();
    await expect(page.getByText('Approvals: 0 of 10 claims approved')).toBeVisible();

    await page.getByRole('button', { name: 'Make an editable copy' }).click();
    await expect(page).toHaveURL(new RegExp(`/studio/${SAMPLE}-copy\\?tab=review`));
    const publishBtn = page.getByRole('button', { name: 'Publish for students' });
    await expect(publishBtn).toBeDisabled();

    // No name, then a placeholder name: approval stays locked.
    await expect(page.getByRole('button', { name: 'Approve C1', exact: true })).toBeDisabled();
    const name = page.getByLabel('Approver name (stamped on each approval)');
    await name.fill('TBD');
    await expect(page.getByRole('button', { name: 'Approve C1', exact: true })).toBeDisabled();
    await name.fill('Prof. Test Reviewer');

    for (let i = 1; i <= 9; i += 1)
      await page.getByRole('button', { name: `Approve C${i}`, exact: true }).click();
    await expect(page.getByText('9 of 10 claims approved (waiting: C10)')).toBeVisible();
    await expect(publishBtn).toBeDisabled();

    // Editing an approved claim withdraws its approval.
    await page.locator('#claim-C1 summary').click();
    await page.getByLabel('C1 claim text').fill('It sold 2,100 tonnes of onion worth ₹4.2 crore last year');
    await expect(page.getByText('8 of 10 claims approved')).toBeVisible();
    await page.getByRole('button', { name: 'Approve C1', exact: true }).click();
    await page.getByRole('button', { name: 'Approve C10' }).click();
    await expect(page.getByText('10 of 10 claims approved')).toBeVisible();
    await expect(publishBtn).toBeEnabled();
    await publishBtn.click();
    await expect(page.getByText(/Published\. Students can open it at/)).toBeVisible();

    await page.goto('/studio');
    await expect(page.getByRole('listitem').filter({ hasText: 'Sahyadri Valley' }).nth(1)).toContainText(
      'Published',
    );
    await page.goto(`/play/${SAMPLE}-copy`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sahyadri Valley');
    await expect(page.getByText('Illustrative case — pending faculty verification')).toHaveCount(0);
  });

  test('a new case shows its validation errors and cannot publish', async ({ page }) => {
    await unlock(page);
    await page.getByRole('button', { name: 'New case' }).click();
    await expect(page).toHaveURL(/\/studio\/untitled-case\?tab=brief/);
    await page.getByLabel('Case title').fill('Test case');
    await page.getByRole('tab', { name: /Review and publish/ }).click();
    await expect(page.getByText('A case needs 10–12 claims; this one has 1.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Publish for students' })).toBeDisabled();
    await page.getByRole('tab', { name: /Memo and claim mix/ }).click();
    await expect(page.getByText('10–12 claims: 1 not met')).toBeVisible();
    await page.goto('/studio');
    await expect(page.getByRole('listitem').filter({ hasText: 'Test case' })).toContainText(
      'Validation errors',
    );
    await page.goto('/play/untitled-case');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found/i);
  });

  test('Draft with AI loads the pre-generated example, labelled and unapproved', async ({ page }) => {
    await unlock(page);
    await page.getByRole('button', { name: 'Draft with AI' }).click();
    await expect(page).toHaveURL(/\/studio\/koravali-weavers\?tab=review/);
    await expect(page.getByText('AI-drafted example (pre-generated)')).toBeVisible();
    await expect(page.getByText('Approvals: 0 of 10 claims approved')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Publish for students' })).toBeDisabled();
  });

  test('imports a case JSON, and rejects files that are not cases', async ({ page }) => {
    await unlock(page);
    const input = page.getByLabel('Import case JSON file');
    await input.setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{oops'),
    });
    await expect(page.getByRole('status')).toContainText('bad.json is not valid JSON.');
    await input.setInputFiles({
      name: 'shape.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"id":"x"}'),
    });
    await expect(page.getByRole('status')).toContainText('does not match the case format');

    const download = page.waitForEvent('download');
    await page
      .getByRole('button', { name: 'Export JSON for Sahyadri Valley FPO: the Platform Q exclusive contract' })
      .click();
    const file = await (await download).path();
    expect((await download).suggestedFilename()).toBe(`${SAMPLE}.json`);
    await input.setInputFiles({
      name: 'case.json',
      mimeType: 'application/json',
      buffer: readFileSync(file),
    });
    await expect(page.getByRole('status')).toContainText(`as a draft with the ID ${SAMPLE}-2`);
    await expect(page.getByRole('listitem').filter({ hasText: 'Draft' })).toHaveCount(1);
  });
});

test.describe('Debrief dashboard', () => {
  test('SIMULATED class: banner, dossier summary, Discuss first and Debrief mode', async ({ page }) => {
    await unlock(page);
    await page.goto(`/dashboard/${SAMPLE}?data=simulated`);
    const banner = page.getByRole('note').filter({ hasText: 'SIMULATED — not student data' });
    await expect(banner).toBeVisible();
    await expect(page.getByText('61.4', { exact: true })).toBeVisible();
    await expect(page.getByText('63% vs 83%')).toBeVisible();
    await expect(page.getByText('Overconfident by 20 points')).toBeVisible();
    await expect(page.getByText('36 of 80')).toBeVisible();
    const discuss = page.getByRole('complementary', { name: 'Discuss first' });
    await expect(discuss.getByRole('button')).toHaveText([
      'C4: 45% over-trust',
      'C6: 40% under-trust',
      'C2: 35% over-trust',
    ]);

    // The banner stays in view while scrolling.
    await page.mouse.wheel(0, 1500);
    await expect(banner).toBeInViewport();

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Attempts (CSV)' }).click();
    expect((await download).suggestedFilename()).toBe(`anviksha-${SAMPLE}-SIMULATED-attempts.csv`);

    await page.getByRole('button', { name: 'Start Debrief mode' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { level: 2 })).toContainText(
      'Platform Q pays ₹2/kg above the mandi price',
    );
    await expect(dialog.getByText('SIMULATED — not student data')).toBeVisible();
    await expect(dialog.getByText('Key: Misleading')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Reveal the key' }).click();
    await expect(dialog.getByText('Key: Misleading')).toBeVisible();
    await expect(dialog.getByText(/₹18\.18\/kg/)).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('Debrief · claim 5 of 10')).toBeVisible();
    await expect(dialog.getByText('Key: Unsupported')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page).not.toHaveURL(/debrief=/);

    await page.getByText(/This class \(this browser/).click();
    await expect(banner).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'No submitted attempts yet' })).toBeVisible();
  });

  test('marking queue: faculty confirm the assisted points and the report shows them', async ({ page }) => {
    // A submitted, non-synthetic attempt: the demo attempt's answers under a student alias, with no marking.
    await page.goto('/report/demo-realistic');
    await expect(page.getByText('Total and level').locator('..')).toContainText('72.7 / 100');
    await page.evaluate((key) => {
      const data = JSON.parse(localStorage.getItem(key)!);
      const a = structuredClone(data.state.attempts['demo-realistic']);
      a.id = 'att-e2e';
      a.alias = 'Student 1';
      a.synthetic = false;
      delete a.assisted;
      data.state.attempts[a.id] = a;
      localStorage.setItem(key, JSON.stringify(data));
    }, ATTEMPTS_KEY);

    await unlock(page);
    await page.goto(`/dashboard/${SAMPLE}`);
    await expect(page.getByText('This class (this browser, n = 1)')).toBeVisible();
    await expect(page.getByText('Mean automatic score (of 55)')).toBeVisible();
    const row = page.getByRole('row', { name: /Student 1/ });
    await expect(row).toContainText('Pending faculty review');
    await row.getByRole('button', { name: 'Mark Student 1' }).click();

    await page.getByLabel('Points awarded').selectOption('6');
    await page.getByRole('checkbox', { name: /O1/ }).check();
    await page.getByRole('checkbox', { name: /O2/ }).check();
    for (const id of ['C4', 'C7']) {
      const group = page.getByRole('group', { name: id, exact: true });
      for (let k = 0; k < 4; k += 1) await group.getByRole('checkbox').nth(k).check();
    }
    await page.getByLabel('Supported by evidence (0–5)').selectOption('4');
    await page.getByLabel('Risks and trade-offs (0–4)').selectOption('3');
    await page.getByLabel('Practical feasibility (0–3)').selectOption('2');
    await page.getByLabel('Uncertainties and next steps (0–3)').selectOption('1');
    await expect(page.getByText(/Assisted\s*28\.0\s*\/ 45/)).toBeVisible();

    const confirm = page.getByRole('button', { name: 'Confirm marking' });
    await page.getByLabel('Your name (recorded when you confirm)').fill('');
    await expect(confirm).toBeDisabled();
    await page.getByLabel('Your name (recorded when you confirm)').fill('Prof. Test Reviewer');
    await confirm.click();
    await expect(page.getByText('Marking for Student 1 confirmed by Prof. Test Reviewer.')).toBeVisible();
    await expect(row).toContainText('Confirmed by faculty');

    await page.goto('/report/att-e2e');
    await expect(page.getByText('Confirmed by faculty', { exact: true })).toBeVisible();
    await expect(page.getByText('Total and level').locator('..')).toContainText('72.7 / 100');
  });
});

test.describe("judge's tour", () => {
  test('each of the five "Show me" buttons opens its step', async ({ page }) => {
    const step = async (cta: string) => {
      await page.goto('/judges');
      await page.getByRole('button', { name: cta }).click();
    };
    await step('Show me the evidence');
    await expect(page).toHaveURL(/\/#evidence$/);
    await expect(page.locator('#evidence')).toBeInViewport();

    await step('Show me the round');
    await expect(page).toHaveURL(/\/review\/demo-realistic$/);
    await expect(page.getByText('read-only review of Synthetic student (realistic)')).toBeVisible();

    await step('Show me the report');
    await expect(page).toHaveURL(/\/report\/demo-realistic$/);
    await expect(page.getByText('Illustrative marking, not a faculty grade')).toBeVisible();

    await step('Show me the Studio');
    await expect(page).toHaveURL(new RegExp(`/studio/${SAMPLE}\\?tab=review$`));
    await expect(page.getByRole('heading', { name: 'Publish gate' })).toBeVisible();

    await step('Show me the dashboard');
    await expect(page.getByRole('note').filter({ hasText: 'SIMULATED — not student data' })).toBeVisible();
    await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toContainText('C4.');
  });

  test('Reset all demo data clears Studio cases and attempts, and restores the demo attempt', async ({
    page,
  }) => {
    await unlock(page);
    await page.getByRole('button', { name: 'Draft with AI' }).click();
    await expect(page.getByText('AI-drafted example (pre-generated)')).toBeVisible();
    await page.goto(`/play/${SAMPLE}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/judges');
    await page.getByRole('button', { name: 'Reset all demo data' }).click();
    await expect(page.getByText('Demo data reset. The demo attempt has been restored.')).toBeVisible();
    const stored = await page.evaluate(
      ([a, s]) => ({
        attempts: Object.keys(JSON.parse(localStorage.getItem(a)!).state.attempts),
        cases: Object.keys(JSON.parse(localStorage.getItem(s)!).state.cases),
      }),
      [ATTEMPTS_KEY, STUDIO_KEY],
    );
    expect(stored).toEqual({ attempts: ['demo-realistic'], cases: [] });
    await page.goto('/studio');
    await expect(page.getByText('AI-drafted example (pre-generated)')).toHaveCount(0);
  });
});
