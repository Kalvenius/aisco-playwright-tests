import { test, expect } from '@playwright/test';
import { PROJECTS, expectPathname } from './helpers';

test.describe('Ana səhifə: hero və CTA düymələri', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/az');
  });

  test('Hero başlığı və şüar görünür', async ({ page }) => {
    await expect(page.locator('#hero-heading')).toHaveText('Aqrar İnnovasiya və Təchizat Şirkəti');
    await expect(page.getByText('Toxumdan məhsula qədər fermerin yanında!')).toBeVisible();
  });

  test('"Layihələrimiz" düyməsi Layihələr səhifəsini açır', async ({ page }) => {
    await page.locator('main').getByRole('link', { name: 'Layihələrimiz', exact: true }).first().click();
    await expectPathname(page, '/az/projects');
    await expect(page.locator('h1')).toHaveText('Layihələr');
  });

  test('"Bizimlə əlaqə" düyməsi Əlaqə səhifəsini açır', async ({ page }) => {
    await page.locator('main').getByRole('link', { name: 'Bizimlə əlaqə' }).click();
    await expectPathname(page, '/az/contact');
    await expect(page.locator('#contact-form')).toBeVisible();
  });

  test('"Şirkət haqqında ətraflı" Haqqımızda səhifəsini açır', async ({ page }) => {
    await page.getByRole('link', { name: 'Şirkət haqqında ətraflı' }).click();
    await expectPathname(page, '/az/about');
  });

  test('Göstəricilər bloku: 100+ satış nöqtəsi, 50+ marka, 300+ çeşid', async ({ page }) => {
    const section = page.locator('section[aria-labelledby="home-about-heading"]');
    await expect(section).toContainText('100+');
    await expect(section).toContainText('Satış nöqtəsi');
    await expect(section).toContainText('50+');
    await expect(section).toContainText('Marka');
    await expect(section).toContainText('300+');
    await expect(section).toContainText('Çeşid');
  });
});

test.describe('Biznes keysi: fermer layihələrə baxır', () => {
  for (const p of PROJECTS) {
    test(`Hero-dakı "${p.name}" kartı layihə səhifəsini açır`, async ({ page }) => {
      await page.goto('/az');
      const card = page.locator(`section[aria-labelledby="hero-heading"] a[href$="/az/projects/${p.slug}"]`);
      await expect(card).toBeVisible();
      await expect(card).toContainText(p.name);
      await card.click();
      await expectPathname(page, `/az/projects/${p.slug}`);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('h1')).not.toBeEmpty();
    });
  }

  test('Layihələr səhifəsində 3 layihə var və hər biri açılır', async ({ page }) => {
    await page.goto('/az/projects');
    for (const p of PROJECTS) {
      await expect(page.locator(`main a[href$="/az/projects/${p.slug}"]`).first()).toBeVisible();
    }
    await page.locator('main a[href$="/az/projects/agrohub"]').first().click();
    await expectPathname(page, '/az/projects/agrohub');
  });
});

test.describe('Biznes keysi: istifadəçi xəbərləri oxuyur', () => {
  test('Ana səhifədə ən azı 3 xəbər var, tarixlər yenidən köhnəyə sıralanıb', async ({ page }) => {
    await page.goto('/az');
    const newsLinks = page.locator('main a[href*="/az/news/"]');
    expect(await newsLinks.count()).toBeGreaterThanOrEqual(3);

    const dates = await page.locator('main').evaluate((main) => {
      const m = main.innerText.match(/\b\d{2}\.\d{2}\.\d{4}\b/g) ?? [];
      return m.map((d) => {
        const [dd, mm, yyyy] = d.split('.').map(Number);
        return new Date(yyyy, mm - 1, dd).getTime();
      });
    });
    expect(dates.length).toBeGreaterThanOrEqual(3);
    const sorted = [...dates].sort((a, b) => b - a);
    expect(dates).toEqual(sorted);
    // Gələcək tarixli xəbər olmamalıdır
    for (const d of dates) expect(d).toBeLessThanOrEqual(Date.now());
  });

  test('Xəbərlər siyahısından xəbər detalına keçid', async ({ page }) => {
    await page.goto('/az/news');
    const first = page.locator('main a[href*="/az/news/"]').first();
    const href = await first.getAttribute('href');
    await first.click();
    await expect(page).toHaveURL(href!);
    await expect(page.locator('h1')).not.toBeEmpty();
    // Səhifə title-ı xəbər başlığını əks etdirir
    const h1 = (await page.locator('h1').innerText()).trim();
    await expect(page).toHaveTitle(new RegExp(h1.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });
});

test.describe('Biznes keysi: tərəfdaşlıq', () => {
  test('Əməkdaşlıq blokundakı "Əlaqə saxlayın" Əlaqə səhifəsinə aparır', async ({ page }) => {
    await page.goto('/az');
    const cta = page.locator('main').getByRole('link', { name: /Əlaqə saxlayın/ });
    await expect(cta).toBeVisible();
    await cta.click();
    await expectPathname(page, '/az/contact');
  });

  test('Tərəfdaş loqoları göstərilir və alt mətni var', async ({ page }) => {
    await page.goto('/az');
    await expect(page.getByRole('heading', { name: 'Tərəfdaşlarımız' })).toBeVisible();
    const logos = page.locator('#partners img');
    expect(await logos.count()).toBeGreaterThanOrEqual(6);
    const missingAlt = await logos.evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((i) => !i.alt.trim()).map((i) => i.src),
    );
    expect(missingAlt).toEqual([]);
  });
});
