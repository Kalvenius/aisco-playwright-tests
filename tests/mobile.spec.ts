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
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Haqqımızda' })).toBeVisible();

    await page.getByRole('button', { name: 'Menyunu bağla' }).click();
    await expect(menu).toBeHidden();
  });

  test('Mobil menyudan səhifəyə keçid', async ({ page }) => {
    await page.getByRole('button', { name: 'Menyunu aç' }).click();
    await page.locator('#mobile-menu').getByRole('link', { name: 'Karyera' }).click();
    await expect(page).toHaveURL(/\/az\/vacancies$/);
    await expect(page.locator('#mobile-menu')).toBeHidden();
  });

  test('Mobil menyuda axtarış işləyir', async ({ page }) => {
    await page.getByRole('button', { name: 'Menyunu aç' }).click();
    await page.locator('#mobile-search-input').fill('Agrohub');
    await page.locator('#mobile-menu').getByRole('button', { name: 'Axtar' }).click();
    await expect(page).toHaveURL(/\/az\/search\?q=Agrohub/);
    await expect(page.locator('main a[href$="/az/projects/agrohub"]')).toBeVisible();
  });

  test('Mobil menyuda dil dəyişmək', async ({ page }) => {
    await page.getByRole('button', { name: 'Menyunu aç' }).click();
    await page.locator('#mobile-menu').getByRole('link', { name: 'English' }).click();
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
    for (const name of ['Layihələrimiz', 'Bizimlə əlaqə']) {
      const box = await page.locator('main').getByRole('link', { name, exact: true }).first().boundingBox();
      expect(box!.height, name).toBeGreaterThanOrEqual(44);
    }
  });
});
