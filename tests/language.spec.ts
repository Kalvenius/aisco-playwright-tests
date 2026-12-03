import { test, expect } from '@playwright/test';

const LANGS = [
  { code: 'ru', htmlLang: 'ru', label: 'Русский', h1: 'Компания аграрных инноваций и снабжения' },
  { code: 'en', htmlLang: 'en', label: 'English', h1: 'Agrarian Innovation and Supply Company' },
  { code: 'cn', htmlLang: 'zh', label: '中文', h1: '农业创新与供应公司' },
];

test('BUG yoxlaması: "Dizayn V1/V2" paneli dil düyməsinin üstünü örtməməlidir', async ({ page }) => {
  await page.goto('/az');
  const lang = await page.locator('header button[aria-haspopup="true"]').boundingBox();
  const design = await page.locator('[data-design-switcher]').boundingBox();
  const overlap =
    lang && design &&
    lang.x < design.x + design.width && design.x < lang.x + lang.width &&
    lang.y < design.y + design.height && design.y < lang.y + lang.height;
  expect(overlap, `lang=${JSON.stringify(lang)} design=${JSON.stringify(design)}`).toBeFalsy();
});

test.describe('Dil seçimi', () => {
  // Test mühitinə aid "Dizayn V1/V2" paneli dil düyməsini örtür (yuxarıdakı BUG testi).
  // Dil funksiyasını ayrıca yoxlamaq üçün paneli gizlədirik.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const s = document.createElement('style');
        s.textContent = '[data-design-switcher]{display:none!important}';
        document.head.appendChild(s);
      });
    });
  });

  for (const l of LANGS) {
    test(`AZ -> ${l.label}: dil menyusundan keçid`, async ({ page }) => {
      await page.goto('/az');
      const switcher = page.locator('header button[aria-haspopup="true"]');
      await expect(switcher).toHaveText(/az/i);
      await switcher.click();
      await expect(switcher).toHaveAttribute('aria-expanded', 'true');

      await page.locator('header').getByRole('link', { name: new RegExp(l.label) }).filter({ visible: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${l.code}/?$`));
      await expect(page.locator('html')).toHaveAttribute('lang', l.htmlLang);
      await expect(page.locator('#hero-heading')).toHaveText(l.h1);
    });
  }

  test('Dil menyusu Escape ilə və kənara klikləyəndə bağlanır', async ({ page }) => {
    await page.goto('/az');
    const switcher = page.locator('header button[aria-haspopup="true"]');
    const ruLink = page.locator('header').getByRole('link', { name: /Русский/ }).first();

    await switcher.click();
    await expect(ruLink).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(ruLink).toBeHidden();

    await switcher.click();
    await expect(ruLink).toBeVisible();
    await page.locator('main').click({ position: { x: 10, y: 300 } });
    await expect(ruLink).toBeHidden();
  });

  test('Daxili səhifədə dil dəyişəndə eyni səhifə açılmalıdır (Əlaqə -> EN)', async ({ page }) => {
    await page.goto('/az/contact');
    await page.locator('header button[aria-haspopup="true"]').click();
    await page.locator('header').getByRole('link', { name: /English/ }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/en\/contact\/?$/);
  });

  for (const l of LANGS) {
    test(`${l.code.toUpperCase()} versiyasında bütün menyu linkləri həmin dildə qalır`, async ({ page }) => {
      await page.goto(`/${l.code}`);
      const hrefs = await page
        .getByRole('navigation', { name: /.+/ })
        .first()
        .locator('a')
        .evaluateAll((as) => (as as HTMLAnchorElement[]).map((a) => new URL(a.href).pathname));
      expect(hrefs.length).toBeGreaterThanOrEqual(6);
      for (const h of hrefs) expect(h, h).toMatch(new RegExp(`^/${l.code}(/|$)`));
    });

    test(`${l.code.toUpperCase()} səhifəsində Azərbaycan dilində qalmış mətn yoxdur`, async ({ page }) => {
      await page.goto(`/${l.code}`);
      const text = await page.locator('main').innerText();
      // Azərbaycan dilinə xas hərflər: ə, ı, ğ, ş (Ç/Ö/Ü başqa dillərdə də ola bilər)
      const leftovers = text
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => /[əƏğĞşŞı]/.test(s));
      expect(leftovers, `Tərcümə olunmamış sətirlər:\n${leftovers.join('\n')}`).toEqual([]);
    });
  }

  test('hreflang alternate linkləri mövcuddur (SEO)', async ({ page }) => {
    await page.goto('/az');
    const alternates = page.locator('head link[rel="alternate"][hreflang]');
    expect(await alternates.count()).toBeGreaterThanOrEqual(4);
  });
});
