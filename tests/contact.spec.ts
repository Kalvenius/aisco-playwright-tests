import { test, expect } from '@playwright/test';

/**
 * Əlaqə formu.
 * Real göndərmə testi şirkətin poçtuna məktub göndərir, ona görə default olaraq söndürülüb.
 * İşə salmaq üçün:  SUBMIT_CONTACT=1 npx playwright test contact
 */
test.describe('Əlaqə səhifəsi', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/az/contact');
  });

  test('Formun bütün sahələri və label-ləri mövcuddur', async ({ page }) => {
    await expect(page.getByLabel('Ad, soyad')).toBeVisible();
    await expect(page.getByLabel('E-poçt')).toBeVisible();
    await expect(page.getByLabel('Telefon')).toBeVisible();
    await expect(page.getByLabel('Mövzu')).toBeVisible();
    await expect(page.getByLabel('Mesaj')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Göndər' })).toBeEnabled();
  });

  test('Məcburi sahələr required-dir, tiplər düzgündür', async ({ page }) => {
    await expect(page.locator('#contact-name')).toHaveAttribute('required', '');
    await expect(page.locator('#contact-email')).toHaveAttribute('required', '');
    await expect(page.locator('#contact-message')).toHaveAttribute('required', '');
    await expect(page.locator('#contact-email')).toHaveAttribute('type', 'email');
    await expect(page.locator('#contact-phone')).toHaveAttribute('type', 'tel');
  });

  test('Spam qoruması: honeypot sahəsi istifadəçiyə görünmür, CSRF token var', async ({ page }) => {
    await expect(page.locator('input[name="website"]')).toBeHidden();
    const token = await page.locator('form input[name="_token"]').getAttribute('value');
    expect(token?.length ?? 0).toBeGreaterThan(20);
  });

  test('Boş form göndəriləndə validasiya xətaları göstərilir', async ({ page }) => {
    await page.getByRole('button', { name: 'Göndər' }).click();
    // Form novalidate-dir, server tərəfi xəta qaytarmalıdır
    await expect(page).toHaveURL(/\/az\/contact/);
    const form = page.locator('#contact-form');
    await expect(form.locator('[aria-invalid="true"], .text-red-600, .text-danger, [role="alert"], .error, .invalid-feedback').first()).toBeVisible();
    // Sahələr boş qalıb, uğur mesajı yoxdur
    await expect(page.getByText(/uğurla|təşəkkür/i)).toHaveCount(0);
  });

  test('Yanlış e-poçt formatı qəbul edilmir', async ({ page }) => {
    await page.getByLabel('Ad, soyad').fill('Test İstifadəçi');
    await page.getByLabel('E-poçt').fill('yanlis-email');
    await page.getByLabel('Mesaj').fill('Bu avtomatlaşdırılmış test mesajıdır.');
    await page.getByRole('button', { name: 'Göndər' }).click();

    await expect(page.getByText(/uğurla|təşəkkür/i)).toHaveCount(0);
    // Daxil edilmiş məlumatlar itməməlidir (old input)
    await expect(page.getByLabel('Ad, soyad')).toHaveValue('Test İstifadəçi');
    await expect(page.getByLabel('Mesaj')).toHaveValue('Bu avtomatlaşdırılmış test mesajıdır.');
  });

  test('Göndər düyməsi klikdən sonra "Göndərilir…" vəziyyətinə keçir (ikiqat göndərmənin qarşısı)', async ({ page }) => {
    // Formu serverə göndərmirik: submit-in default davranışını dayandırırıq,
    // amma saytın öz (Alpine) submit handler-i işləyir və düyməni bloklamalıdır.
    await page.locator('#contact-form form').evaluate((form) =>
      form.addEventListener('submit', (e) => e.preventDefault()),
    );
    const btn = page.getByRole('button', { name: 'Göndər' });
    await page.getByLabel('Ad, soyad').fill('Test');
    await btn.click();
    await expect(page.locator('#contact-form button[type="submit"]')).toBeDisabled();
    await expect(page.getByText('Göndərilir…')).toBeVisible();
  });

  test('Əlaqə məlumatları: ünvan, klik edilə bilən telefon, iş saatları', async ({ page }) => {
    const aside = page.locator('aside[aria-labelledby="contact-details-heading"]');
    await expect(aside).toContainText('Ziya Bünyadov');
    await expect(aside.locator('a[href="tel:+994508282828"]')).toHaveText('+994 50 828 28 28');
    await expect(aside).toContainText('08:30 - 17:30');
  });

  test('E-poçt linki brauzerdə mailto kimi işləyir', async ({ page }) => {
    const mail = page.locator('aside a[href^="mailto:"]');
    await expect(mail).toHaveCount(1);
    await expect(mail).toHaveAttribute('href', /@aisco\.az$/);
  });

  test('Google xəritəsi yüklənir', async ({ page }) => {
    const map = page.locator('iframe[src*="google.com/maps/embed"]');
    await map.scrollIntoViewIfNeeded();
    await expect(map).toBeVisible();
  });

  test('Biznes keysi: müştəri müraciət göndərir (REAL göndərmə)', async ({ page }) => {
    test.skip(!process.env.SUBMIT_CONTACT, 'Real məktub göndərir. SUBMIT_CONTACT=1 ilə işə salın.');
    const stamp = new Date().toISOString();
    await page.getByLabel('Ad, soyad').fill('Playwright Avtotest');
    await page.getByLabel('E-poçt').fill('qa-test@example.com');
    await page.getByLabel('Telefon').fill('+994501234567');
    await page.getByLabel('Mövzu').fill(`[AUTOTEST] ${stamp}`);
    await page.getByLabel('Mesaj').fill('Bu, avtomatlaşdırılmış test mesajıdır. Cavab tələb olunmur.');
    await page.getByRole('button', { name: 'Göndər' }).click();

    await expect(page.locator('main')).toContainText(/uğurla|təşəkkür|qəbul edildi|göndərildi/i);
    await expect(page.getByLabel('Ad, soyad')).toHaveValue('');
  });
});
