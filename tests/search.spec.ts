import { test, expect, Page } from '@playwright/test';

async function openHeaderSearch(page: Page) {
  const toggle = page.getByRole('button', { name: 'Axtarışı aç' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const input = page.locator('#header-search-input');
  await expect(input).toBeVisible();
  await expect(input).toBeFocused();
  return input;
}

function resultCount(page: Page) {
  return page.locator('main').getByText(/üzrə \d+ nəticə/);
}

test.describe('Axtarış', () => {
  test('Header-dəki axtarış açılır, Escape ilə bağlanır', async ({ page }) => {
    await page.goto('/az');
    const input = await openHeaderSearch(page);
    await page.keyboard.press('Escape');
    await expect(input).toBeHidden();
  });

  test('Biznes keysi: fermer "gübrə" axtarır və gubre.az nəticəsini tapır', async ({ page }) => {
    await page.goto('/az');
    const input = await openHeaderSearch(page);
    await input.fill('gübrə');
    await input.press('Enter');

    await expect(page).toHaveURL(/\/az\/search\?q=/);
    await expect(page.locator('#search-page-input')).toHaveValue('gübrə');
    await expect(resultCount(page)).toBeVisible();
    await expect(page.locator('main a[href$="/az/projects/gubre"]')).toBeVisible();
  });

  test('"Axtar" düyməsi ilə göndərmə işləyir', async ({ page }) => {
    await page.goto('/az');
    const input = await openHeaderSearch(page);
    await input.fill('Fructo');
    await page.locator('#header-search').getByRole('button', { name: 'Axtar' }).click();
    await expect(page).toHaveURL(/q=Fructo/);
    await expect(page.locator('main a[href$="/az/projects/fructo"]')).toBeVisible();
  });

  test('Nəticə linkinə klik müvafiq səhifəni açır', async ({ page }) => {
    await page.goto('/az/search?q=Agrohub');
    await page.locator('main a[href$="/az/projects/agrohub"]').first().click();
    await expect(page).toHaveURL(/\/az\/projects\/agrohub$/);
  });

  test('Heç nə tapılmayanda boş nəticə mesajı göstərilir', async ({ page }) => {
    await page.goto('/az/search?q=xyzabc123');
    await expect(page.locator('main')).toContainText('nəticə tapılmadı');
  });

  test('Boş sorğu xəta vermir', async ({ page }) => {
    const res = await page.goto('/az/search?q=');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('Axtarış');
  });

  test('Mənasız sorğular (asdfgh, laptop, zzzqqq) nəticə qaytarmamalıdır', async ({ page }) => {
    // Hazırda axtarış çox "fuzzy" işləyir və əlaqəsiz nəticələr qaytarır.
    for (const q of ['asdfgh', 'laptop', 'zzzqqq']) {
      await page.goto(`/az/search?q=${q}`);
      await expect(page.locator('main'), `q=${q}`).toContainText('nəticə tapılmadı');
    }
  });

  test('Təhlükəsizlik: sorğudakı HTML/JS icra olunmur (XSS)', async ({ page }) => {
    let dialog = false;
    page.on('dialog', async (d) => {
      dialog = true;
      await d.dismiss();
    });
    const payload = '<img src=x onerror=alert(1)>';
    await page.goto(`/az/search?q=${encodeURIComponent(payload)}`);
    await page.waitForTimeout(1000);
    expect(dialog).toBe(false);
    await expect(page.locator('main img[src="x"]')).toHaveCount(0);
  });

  test('Çox uzun sorğu server xətası vermir', async ({ page }) => {
    const res = await page.goto(`/az/search?q=${'a'.repeat(2000)}`);
    expect(res?.status()).toBeLessThan(500);
  });
});
