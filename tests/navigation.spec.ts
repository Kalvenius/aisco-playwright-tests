import { test, expect } from '@playwright/test';
import { NAV_ITEMS, PROJECTS, desktopNav, expectPathname } from './helpers';

test.describe('Header naviqasiyası', () => {
  for (const item of NAV_ITEMS) {
    test(`Menyu: "${item.name}" düyməsi ${item.path} səhifəsini açır və aktiv olur`, async ({ page }) => {
      await page.goto(item.path === '/az' ? '/az/about' : '/az');
      await desktopNav(page).getByRole('link', { name: item.name, exact: true }).click();
      await expectPathname(page, item.path);
      await expect(
        desktopNav(page).getByRole('link', { name: item.name, exact: true }),
      ).toHaveAttribute('aria-current', 'page');
    });
  }

  test('Loqo ana səhifəyə qaytarır', async ({ page }) => {
    await page.goto('/az/contact');
    await page.locator('header').getByRole('link', { name: 'AISCO - Ana səhifə' }).filter({ visible: true }).click();
    await expectPathname(page, '/az');
  });

  test('"Əsas məzmuna keç" linki klaviatura ilə görünür', async ({ page }) => {
    await page.goto('/az');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Əsas məzmuna keç' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await skip.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
  });

  test('Header scroll zamanı yuxarıda qalır (sticky)', async ({ page }) => {
    await page.goto('/az');
    await page.mouse.wheel(0, 2500);
    await page.waitForTimeout(400);
    const box = await page.locator('header').boundingBox();
    expect(box?.y).toBeLessThanOrEqual(1);
  });
});

test.describe('Footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/az');
  });

  test('Faydalı keçidlər işləyir', async ({ page }) => {
    const footer = page.locator('footer');
    for (const name of ['Haqqımızda', 'Yeniliklər', 'Karyera', 'Əlaqə']) {
      const href = await footer.getByRole('link', { name, exact: true }).getAttribute('href');
      const res = await page.request.get(href!);
      expect(res.status(), `${name} -> ${href}`).toBe(200);
    }
  });

  test('Footer-dəki layihə linkləri işləyir', async ({ page }) => {
    for (const p of PROJECTS) {
      const link = page.locator(`footer a[href$="/az/projects/${p.slug}"]`);
      await expect(link).toHaveCount(1);
      const res = await page.request.get((await link.getAttribute('href'))!);
      expect(res.status()).toBe(200);
    }
  });

  test('Sosial şəbəkə linkləri yeni tabda, təhlükəsiz açılır', async ({ page }) => {
    const socials = [
      { host: 'instagram.com', url: 'https://www.instagram.com/aisco.az' },
      { host: 'facebook.com', url: 'https://www.facebook.com/aiscocjsc' },
      { host: 'linkedin.com', url: 'https://www.linkedin.com/company/aiscocjsc/' },
    ];
    for (const s of socials) {
      const link = page.locator(`footer a[href*="${s.host}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', s.url);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('Əlaqə məlumatları: telefon, ünvan, iş saatları, copyright', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer.locator('a[href="tel:+994508282828"]')).toBeVisible();
    await expect(footer).toContainText('Çinar Park');
    await expect(footer).toContainText('08:30 - 17:30');
    await expect(footer).toContainText(`© ${new Date().getFullYear()} AISCO`);
  });

  test('E-poçt brauzerdə real ünvan kimi göstərilir (Cloudflare decode)', async ({ page }) => {
    const mail = page.locator('footer a[href^="mailto:"]');
    await expect(mail).toHaveCount(1);
    await expect(mail).toHaveAttribute('href', /^mailto:[^@\s]+@aisco\.az$/);
    await expect(page.locator('footer')).not.toContainText('[email protected]');
  });
});

test.describe('Daxili linklərin bütövlüyü', () => {
  test('Əsas səhifələrdəki bütün daxili linklər 4xx/5xx qaytarmır', async ({ page, request }) => {
    test.setTimeout(180_000);
    const pages = ['/az', '/az/about', '/az/projects', '/az/news', '/az/vacancies', '/az/contact'];
    const links = new Set<string>();
    for (const p of pages) {
      await page.goto(p);
      const hrefs = await page.locator('a[href]').evaluateAll((as) =>
        (as as HTMLAnchorElement[]).map((a) => a.href),
      );
      for (const h of hrefs) {
        const u = new URL(h);
        if (u.host !== 'test.aisco.az' || u.pathname.startsWith('/cdn-cgi')) continue;
        u.hash = '';
        links.add(u.toString());
      }
    }
    const broken: string[] = [];
    for (const l of links) {
      let status: number | string = 'no response';
      // Şəbəkə səs-küyünə (ECONNRESET) qarşı 3 cəhd
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          status = (await request.get(l, { timeout: 20_000 })).status();
          break;
        } catch (e) {
          status = (e as Error).message.split('\n')[0];
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
      if (typeof status !== 'number' || status >= 400) broken.push(`${status} ${l}`);
    }
    expect(broken, `Sınıq linklər:\n${broken.join('\n')}`).toEqual([]);
    expect(links.size).toBeGreaterThan(15);
  });
});
