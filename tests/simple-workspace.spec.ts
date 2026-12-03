import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import {
  cacheApp,
  createIssued,
  authorizeOwn,
  nativeSnapshot,
} from './reliability-helpers';

test('event list uses simple guidance and keeps technical information behind Device help', async ({
  page,
  browserName,
}) => {
  const profile = 'release-copy';
  await cacheApp(page, `/?scanner=${profile}`);
  const before = await nativeSnapshot(page, profile);
  const out = `.cache/final-audit/screenshots/${browserName}`;
  await mkdir(out, { recursive: true });
  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?scanner=${profile}&theme=${theme}`);
      await expect(
        page.getByRole('link', { name: 'Events', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Check-in', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText('No events saved here yet.', { exact: true }),
      ).toBeVisible();
      await expect(page.getByText('Database', { exact: true })).toBeHidden();
      await page.screenshot({
        path: `${out}/events-${theme}-${width}.png`,
        fullPage: true,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      ).toBe(false);
    }
  }
  await page.getByRole('link', { name: 'Device help', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Save a records backup', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Database', { exact: true })).toBeHidden();
  await page.getByText('Technical details', { exact: true }).click();
  await expect(page.getByText('Database', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Find saved workspaces', exact: true })
    .click();
  await expect(page.getByTestId('workspace-inventory')).toContainText(profile);
  await page.evaluate(() => {
    const original = indexedDB.databases;
    indexedDB.databases = async () => {
      indexedDB.databases = original;
      throw new Error('Workspace search failed');
    };
  });
  await page
    .getByRole('button', { name: 'Find saved workspaces', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'Workspace search failed',
  );
  await expect(page.getByTestId('workspace-inventory')).toHaveCount(0);
  const after = await nativeSnapshot(page, profile);
  expect(after).toEqual(before);
});

test('simple workspace keeps scanning prominent and technical totals available without changing stored event data', async ({
  page,
  browserName,
}) => {
  const profile = 'simple-ui-review';
  await cacheApp(page, `/?scanner=${profile}`);
  const id = await createIssued(page, profile);
  await authorizeOwn(page);
  const before = await nativeSnapshot(page, profile);
  const out = `.cache/final-audit/workspace-screens/${browserName}`;
  await mkdir(out, { recursive: true });
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/events/${id}?scanner=${profile}&theme=${theme}`);
      await expect(
        page.getByRole('heading', {
          name: 'Persistence acceptance',
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByText('Approval & device details', { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText('Policy revision installed here', { exact: true }),
      ).toBeHidden();
      await page.screenshot({
        path: `${out}/${theme}-${width}-organizer.png`,
        fullPage: true,
      });
      await page.goto(`/scan/${id}?scanner=${profile}&theme=${theme}`);
      const scan = page.getByRole('button', {
        name: 'Scan with camera',
        exact: true,
      });
      await expect(scan).toBeVisible();
      expect((await scan.boundingBox())!.y).toBeLessThan(730);
      await expect(page.getByTestId('real-attendance')).toHaveText('0');
      await expect(page.getByTestId('real-operations')).toBeHidden();
      await page.screenshot({
        path: `${out}/${theme}-${width}-check-in.png`,
        fullPage: true,
      });
      await page
        .getByText('Entrance totals & device details', { exact: true })
        .click();
      await expect(page.getByTestId('real-operations')).toHaveText('0');
      await expect(page.getByTestId('real-operations')).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      ).toBe(false);
    }
  }
  const after = await nativeSnapshot(page, profile);
  expect(after.events).toEqual(before.events);
  expect(after.keys).toEqual(before.keys);
  expect(after.counts).toEqual(before.counts);
});
