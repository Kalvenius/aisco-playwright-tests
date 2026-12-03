import { test, expect } from '@playwright/test';
import { AZ_PAGES, collectErrors } from './helpers';

test.describe('Smoke: əsas səhifələr açılır', () => {
  for (const p of AZ_PAGES) {
    test(`${p.path} 200 qaytarır, H1 və title düzgündür, JS xətası yoxdur`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toContainText(p.h1);
      await expect(page).toHaveTitle(/AISCO/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'az');

      // Header, main və footer mövcuddur
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('main#main-content')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();

      await page.waitForLoadState('networkidle');
      expect(errors, errors.join('\n')).toEqual([]);
    });
  }

  test('Kök URL (/) /az-a yönləndirir', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/az\/?$/);
  });

  test('Mövcud olmayan səhifə 404 qaytarır', async ({ page }) => {
    const res = await page.goto('/az/bele-sehife-yoxdur-12345');
    expect(res?.status()).toBe(404);
  });

  test('Bütün şəkillər yüklənir (sınıq şəkil yoxdur)', async ({ page }) => {
    await page.goto('/az');
    // lazy şəkilləri yükləmək üçün aşağı scroll edirik
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 100));
      }
    });
    await page.waitForLoadState('networkidle');
    const broken = await page.locator('img').evaluateAll((imgs) =>
      (imgs as HTMLImageElement[])
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.src),
    );
    expect(broken, `Sınıq şəkillər:\n${broken.join('\n')}`).toEqual([]);
  });

  test('Title-da brend adı təkrarlanmır (SEO)', async ({ page }) => {
    await page.goto('/az');
    const title = await page.title();
    const count = (title.match(/AISCO/g) ?? []).length;
    expect(count, `Title: "${title}"`).toBe(1);
  });

  test('Meta description mövcuddur (SEO)', async ({ page }) => {
    await page.goto('/az');
    const desc = page.locator('meta[name="description"]');
    await expect(desc).toHaveCount(1);
    expect((await desc.getAttribute('content'))?.trim().length ?? 0).toBeGreaterThan(30);
  });
});
