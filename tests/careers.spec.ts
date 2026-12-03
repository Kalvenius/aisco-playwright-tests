import { test, expect } from '@playwright/test';

test.describe('Biznes keysi: namizəd vakansiyaya müraciət edir', () => {
  test('Karyera səhifəsində ən azı 1 vakansiya var', async ({ page }) => {
    await page.goto('/az/vacancies');
    await expect(page.locator('h1')).toHaveText('Karyera');
    expect(await page.locator('main a[href*="/az/vacancies/"]').count()).toBeGreaterThanOrEqual(1);
  });

  test('Vakansiyanı açır, təfərrüatları görür, müraciət linki jobsearch.az-a aparır', async ({ page, context }) => {
    await page.goto('/az/vacancies');
    const vacancy = page.locator('main a[href*="/az/vacancies/"]').first();
    await vacancy.click();
    await expect(page).toHaveURL(/\/az\/vacancies\/\d+$/);

    const title = page.locator('h1');
    await expect(title).not.toBeEmpty();
    await expect(page.locator('main')).toContainText(/tələb|vəzifə|öhdəlik/i);

    // Breadcrumb geri Karyera səhifəsinə aparır
    await expect(page.locator('main a[href$="/az/vacancies"]').first()).toBeVisible();

    const apply = page.locator('main a[href*="jobsearch.az"]').first();
    await expect(apply).toHaveAttribute('target', '_blank');
    await expect(apply).toHaveAttribute('rel', /noopener/);

    const [popup] = await Promise.all([context.waitForEvent('page'), apply.click()]);
    await popup.waitForLoadState('domcontentloaded');
    expect(popup.url()).toContain('jobsearch.az');
    await popup.close();
  });

  test('Mövcud olmayan vakansiya 404 qaytarır', async ({ page }) => {
    const res = await page.goto('/az/vacancies/999999');
    expect(res?.status()).toBe(404);
  });
});

test.describe('Haqqımızda', () => {
  test('Fəaliyyət istiqamətləri göstərilir', async ({ page }) => {
    await page.goto('/az/about', { waitUntil: 'domcontentloaded' });
    for (const d of ['Aqrar təchizat', 'Aqronomik dəstək', 'Məhsul zənciri və ixrac', 'Rəqəmsal həllər']) {
      await expect(page.getByRole('heading', { name: d })).toBeVisible();
    }
  });
});
