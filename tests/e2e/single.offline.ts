import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from './fixtures';
import { completeLoop } from './loop';

// Brief §11: "a Playwright run with the network disabled completes the student loop in Demo Mode, and
// dist-single/index.html opened from disk completes it too."

test('served build: the student loop completes with every request outside this machine blocked', async ({
  page,
  context,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const blocked: string[] = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    blocked.push(url);
    return route.abort('internetdisconnected');
  });
  await page.goto('/play/sahyadri-valley-fpo');
  await completeLoop(page);
  expect(blocked, 'requests to other hosts').toEqual([]);
});

test('single-file build: opened from disk with the network off, the student loop completes', async ({
  page,
  context,
}) => {
  const file = resolve('dist-single/index.html');
  test.skip(!existsSync(file), 'Run npm run build:single first.');
  await context.setOffline(true);
  const requests: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
      requests.push(r.url());
  });
  await page.goto(`${pathToFileURL(file).href}#/play/sahyadri-valley-fpo`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sahyadri Valley FPO');
  await completeLoop(page);
  expect(requests, 'network requests from the single-file build').toEqual([]);
});
