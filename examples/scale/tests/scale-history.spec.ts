import { expect, test } from '@playwright/test';

test('switches the row hierarchy after undo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#status')).toContainText('10,000 rows ready', {
    timeout: 90_000,
  });
  const switchRows = page.getByRole('button', { name: 'Switch row hierarchy' });
  await switchRows.click();
  await expect(page.locator('#status')).toContainText('category → region');
  const fields = page.getByRole('button', { name: 'Show fields' });
  if (await fields.isVisible()) await fields.click();
  const undo = page.getByRole('button', { name: /Undo last change/ });
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(page.locator('#status')).toContainText('region → segment');
  await switchRows.click();
  await expect(page.locator('#status')).toContainText('category → region');
  await expect(page.locator('#interaction')).not.toHaveText('…');
  await expect(page.locator('.scale-grid')).toContainText('Software');
});
