import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import {
  cacheApp,
  createIssued,
  authorizeOwn,
  nativeSnapshot,
} from './reliability-helpers';

test('simple workspace keeps scanning prominent and technical totals available without changing stored event data', async ({
  page,
  browserName,
}) => {
  const profile = 'simple-ui-review';
  await cacheApp(page, `/?scanner=${profile}`);
  const id = await createIssued(page, profile);
  await authorizeOwn(page);
  const before = await nativeSnapshot(page, profile);
  const out = `.taste-skill/organizer-refresh/after/${browserName}`;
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
