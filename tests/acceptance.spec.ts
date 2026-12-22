import { expect, test } from '@playwright/test';

const publicPages = [
  ['/az', 'az'],
  ['/az/about', 'az'],
  ['/az/projects', 'az'],
  ['/az/news', 'az'],
  ['/az/vacancies', 'az'],
  ['/az/contact', 'az'],
] as const;

test.describe('Qəbul meyarları: AISCO.az', () => {
  for (const [path, lang] of publicPages) {
    test(`${path}: səhifə açılır və əsas SEO məlumatları mövcuddur`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/AISCO/i);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?$`),
      );
    });
  }

  test('Sitemap etibarlıdır və axtarış səhifələrini indeksə çıxarmır', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const locations = [...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((match) => match[1]);
    expect(locations.length).toBeGreaterThan(0);
    expect(locations.every((url) => url.startsWith('https://test.aisco.az/'))).toBe(true);
    expect(locations.some((url) => /\/search(?:\?|$)/.test(url))).toBe(false);
  });

  test('Daxili axtarış nəticəsi noindex olmalıdır', async ({ page }) => {
    await page.goto('/az/search?q=qa');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  });

  test('Naməlum URL 404 qaytarır və indekslənmir', async ({ page }) => {
    const response = await page.goto('/az/qa-olmayan-sehife-20261222');
    expect(response?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  });

  test('AZ, RU və EN səhifələrinin canonical və hreflang əlaqələri uyğundur', async ({ page }) => {
    const alternateSets: string[][] = [];
    for (const language of ['az', 'ru', 'en']) {
      const path = `/${language}/about`;
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`${path}$`),
      );
      const alternates = await page.locator('head link[rel="alternate"][hreflang]').evaluateAll((links) =>
        links.map((link) => (link as HTMLLinkElement).href),
      );
      alternateSets.push(alternates.filter((url) => /\/(az|ru|en)\/about$/.test(url)));
    }
    expect(alternateSets[1]).toEqual(alternateSets[0]);
    expect(alternateSets[2]).toEqual(alternateSets[0]);
  });

  test('Əsas səhifədə qəbul edilmiş enlərdə üfüqi daşma yoxdur', async ({ page }) => {
    for (const width of [360, 390, 768, 1366, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/az');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width}px viewport`).toBeLessThanOrEqual(1);
    }
  });

  test('Əlaqə səhifəsində istifadəçiyə görünən sahələr mövcuddur', async ({ page }) => {
    await page.goto('/az/contact');
    const form = page.locator('main').getByRole('textbox');
    expect(await form.count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('main').getByRole('button', { name: 'Göndər' })).toBeVisible();
  });

  test('HTTP sorğuları HTTPS-ə yönləndirilir', async ({ request }) => {
    const response = await request.get('http://test.aisco.az/az', { maxRedirects: 0 });
    expect(response.status()).toBeGreaterThanOrEqual(300);
    expect(response.status()).toBeLessThan(400);
    expect(response.headers().location).toMatch(/^https:\/\//i);
  });

  test('HTTPS server başlığı HSTS ilə qorunur', async ({ request }) => {
    const response = await request.get('/az');
    expect(response.status()).toBe(200);
    expect(response.headers()['strict-transport-security'] ?? '').toMatch(/max-age=/i);
  });
});
