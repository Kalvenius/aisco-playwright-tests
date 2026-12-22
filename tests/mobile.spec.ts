import { test, expect } from '@playwright/test';

// Bu fayl yalnız "mobile-chrome" (Pixel 7) proyektində işləyir.
test.describe('Mobil görünüş', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/az');
  });

  test('Desktop menyu gizlidir, hamburger düyməsi görünür', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Menyunu aç' })).toBeVisible();
    await expect(page.locator('header nav.hidden')).toBeHidden();
  });

  test('Hamburger menyu açılır və bağlanır', async ({ page }) => {
    const open = page.getByRole('button', { name: 'Menyunu aç' });
    await open.click();
    const close = page.getByRole('button', { name: 'Menyunu bağla' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    const menu = page.getByRole('navigation', { name: 'Mobil menyu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Haqqımızda' })).toBeVisible();

    await close.click();
    await expect(menu).toBeHidden();
  });

  test('Mobil menyudan səhifəyə keçid', async ({ page }) => {
    await page.getByRole('button', { name: 'Menyunu aç' }).click();
    await page.getByRole('navigation', { name: 'Mobil menyu' }).getByRole('link', { name: 'Karyera' }).click();
    await expect(page).toHaveURL(/\/az\/vacancies$/);
    await expect(page.getByRole('navigation', { name: 'Mobil menyu' })).toBeHidden();
  });

  test('Mobil header axtarışı işləyir', async ({ page }) => {
    await page.getByRole('button', { name: 'Axtarışı aç' }).click();
    const search = page.getByRole('searchbox', { name: 'Axtarış sorğusu' });
    await search.fill('Agrohub');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/az\/search\?q=Agrohub/);
    await expect(page.locator('main a[href$="/az/projects/agrohub"]')).toBeVisible();
  });

  test('Mobil header vasitəsilə dil dəyişmək', async ({ page }) => {
    await page.locator('header').getByRole('button', { name: 'Dil', exact: true }).click();
    await page.locator('header').getByRole('link', { name: /English/ }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  for (const path of ['/az', '/az/about', '/az/projects', '/az/news', '/az/vacancies', '/az/contact']) {
    test(`${path}: üfüqi scroll (horizontal overflow) yoxdur`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test('Hero CTA düymələri toxunmaq üçün kifayət qədər böyükdür (≥44px)', async ({ page }) => {
    for (const name of ['Fəaliyyətimiz', 'Əlaqə']) {
      const box = await page.locator('main').getByRole('link', { name, exact: true }).first().boundingBox();
      expect(box!.height, name).toBeGreaterThanOrEqual(44);
    }
  });

  test('Qəbul meyarları: 360–1920 px enlərdə ana səhifədə üfüqi daşma yoxdur', async ({ page }) => {
    for (const width of [360, 390, 768, 1366, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width}px viewport`).toBeLessThanOrEqual(1);
    }
  });
});
