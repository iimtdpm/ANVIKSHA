import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

const ROUTES = ['/', '/no-such-page'];

for (const route of ROUTES) {
  test(`axe: ${route} has no WCAG 2.2 A/AA violations`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}
