import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test(`report is immediately reachable and links to charts at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(process.env.PIVOT_CHARTS_DEMO_URL ?? '/charts.html');
    await expect(page.locator('.pivot-dashboard')).toHaveAttribute(
      'data-chart-stage',
      'ready',
      { timeout: 30_000 },
    );
    const report = page.getByRole('region', { name: 'Pivot report' });
    const grid = report.locator('revo-grid');
    // A non-empty model is not enough: the first value has to be rendered in
    // the initial viewport, without scrolling through the chart cards.
    const firstValue = grid
      .getByRole('gridcell', { name: '$126,524.59', exact: true })
      .first();
    await expect(firstValue).toBeInViewport();
    const charts = page.getByRole('region', { name: 'Linked charts' });
    const reportBox = (await report.boundingBox())!;
    const chartsBox = (await charts.boundingBox())!;
    expect(reportBox.y).toBeLessThan(chartsBox.y);

    const jump = page.getByRole('link', { name: /View linked charts/ });
    await jump.focus();
    await jump.press('Enter');
    await expect(charts).toBeFocused();
    await expect(charts).toBeInViewport();
    await expect(
      page
        .getByTestId('comparison-chart')
        .locator('[data-pivot-chart-category-label]'),
    ).toHaveCount(8);
    await expect(
      page
        .getByTestId('comparison-chart')
        .locator('[data-pivot-chart-category-scroll]'),
    ).toHaveCount(0);
  });
}
