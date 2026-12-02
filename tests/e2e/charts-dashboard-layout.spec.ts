import { expect, test } from '@playwright/test';

test('dashboard controls and Pivot columns remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/charts.html');
  await expect(page.locator('.dashboard-grid > revo-grid')).toBeVisible();
  await expect(
    page
      .locator('.dashboard-grid .rgHeaderCell')
      .filter({ hasText: /Q1/ })
      .first(),
  ).toBeVisible();

  const geometry = await page.evaluate(() => {
    const box = (selector: string) => {
      const element = document.querySelector<HTMLElement>(selector);
      const bounds = element?.getBoundingClientRect();
      return (
        bounds && {
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          right: bounds.right,
          bottom: bounds.bottom,
        }
      );
    };
    const headerCells = [
      ...document.querySelectorAll<HTMLElement>(
        '.dashboard-grid .rgHeaderCell',
      ),
    ].map((element) => ({
      text: element.textContent?.trim() ?? '',
      box: element.getBoundingClientRect().toJSON(),
    }));
    const country = headerCells.find(({ text }) => text.includes('Country'))!;
    const total = headerCells.find(({ text }) => text === 'Grand Total')!;
    return {
      grid: {
        host: box('.dashboard-grid'),
        country: country.box,
        total: total.box,
      },
    };
  });
  expect(geometry.grid.country.width).toBeGreaterThanOrEqual(200);
  await expect(
    page
      .locator('.dashboard-grid .rgCell')
      .filter({ hasText: 'United Kingdom' })
      .first(),
  ).toBeVisible();
  expect(
    geometry.grid.host!.right - geometry.grid.total.right,
  ).toBeLessThanOrEqual(8);
  await page.getByRole('radio', { name: 'Categories' }).click();
  await expect(
    page
      .locator('.dashboard-grid .rgHeaderCell')
      .filter({ hasText: 'Grand Total' })
      .first(),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const host = document.querySelector<HTMLElement>('.dashboard-grid')!;
        const total = [
          ...document.querySelectorAll<HTMLElement>(
            '.dashboard-grid .rgHeaderCell',
          ),
        ].find((element) => element.textContent?.trim() === 'Grand Total')!;
        return (
          host.getBoundingClientRect().right -
          total.getBoundingClientRect().right
        );
      }),
    )
    .toBeLessThanOrEqual(8);
});
