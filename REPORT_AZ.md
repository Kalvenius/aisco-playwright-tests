# AISCO.az — Playwright qəbul testlərinin hesabatı

**Tarix:** 22.12.2026

**Mühit:** https://test.aisco.az

**Brauzerlər:** Desktop Chromium və Pixel 7 mobil Chromium emulyasiyası

**Mənbə:** 18.12.2026 tarixli qəbul meyarları sənədi

## Nəticə

| Test qrupu | Keçdi | Uğursuz | Cəmi |
|---|---:|---:|---:|
| Desktop qəbul ssenariləri | 10 | 4 | 14 |
| Mobil ssenarilər | 13 | 0 | 13 |
| **Cəmi** | **23** | **4** | **27** |

Təhvil üçün “0 xəta” şərti ödənmir.

## İşləyən və yoxlamadan keçənlər

- AZ ana səhifə, Haqqımızda, Layihələr, Yeniliklər, Karyera və Əlaqə səhifələri `200` qaytarır; hər səhifədə bir `H1`, canonical və düzgün `html lang` var.
- Sitemap `200` qaytarır və 52 URL ehtiva edir; testdə AISCO domenindən kənar URL və axtarış URL-i tapılmadı.
- AZ/RU/EN `/about` variantlarının canonical və hreflang əlaqələri uyğundur.
- Ana səhifədə 360, 390, 768, 1366 və 1920 px enlərdə üfüqi daşma aşkarlanmadı.
- Mobil menyu, axtarış, dil seçimi, səhifəyə keçid və CTA düymələri Pixel 7 emulyasiyasında işləyir; 6 əsas səhifədə daşma yoxdur.
- Əlaqə səhifəsində istifadəçiyə görünən sahələr və “Göndər” düyməsi mövcuddur. Müraciət göndərilməyib.

## Uğursuz yoxlamalar

| Meyar | Nəticə və sübut |
|---|---|
| A17 — axtarış səhifəsinin indekslənməsi | `/az/search?q=qa` cavabında `meta robots` dəyəri `index,follow`-dur; `noindex` yoxdur. |
| A17 — xəta URL-lərinin indekslənməsi | Naməlum URL düzgün `404` qaytarır, lakin xəta səhifəsində də `meta robots=index,follow` görünür. HTTP statusu keçir, indekslənməməsi yoxlaması keçmir. |
| A24 — HTTP → HTTPS | `http://test.aisco.az/az` üçün `maxRedirects: 0` ilə cavab `200` oldu; HTTPS-ə yönləndirmə yoxdur. |
| A24 — HSTS | HTTPS cavabında `Strict-Transport-Security` başlığı yoxdur. |

## Əhatə olunmayan yoxlamalar

Bu təhlükəsiz, əsasən oxu xarakterli sınaqdır. Real müraciət göndərişi, admin rolları, fayl yükləmə, dəyişiklik yaradan təhlükəsizlik sınaqları, deploy/rollback və server logları yoxlanılmayıb. Dizayn nümunələri ilə pixel-səviyyəli vizual müqayisə aparılmayıb. Lighthouse/load-test və real istifadəçi LCP/INP/CLS ölçüləri aparılmayıb — **No data**. Pixel emulyasiyası real iPhone/Safari yoxlamasını əvəz etmir.

## Yenidən işə salma

```powershell
npm test -- --project=desktop-chrome acceptance.spec.ts
npm test -- --project=mobile-chrome mobile.spec.ts
npx playwright show-report
```
