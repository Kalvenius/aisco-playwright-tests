# AISCO — Playwright E2E testləri

Hədəf: https://test.aisco.az (dəyişmək üçün: `BASE_URL=https://aisco.az npx playwright test`)

## Quraşdırma və işə salma

```bash
npm install
npx playwright install chromium   # brauzer yoxdursa
npx playwright test               # hamısı (desktop + mobil)
npx playwright test --headed      # brauzeri görərək
npx playwright test --ui          # interaktiv rejim
npx playwright show-report        # HTML hesabat
```

Ayrı fayl: `npx playwright test search`, ayrı proyekt: `npm run test:mobile`.

## Nə yoxlanır

| Fayl | Məzmun |
|---|---|
| `smoke.spec.ts` | Səhifələr 200 qaytarır, H1/title/lang, JS xətası yoxdur, 404, `/` → `/az`, sınıq şəkillər, SEO |
| `navigation.spec.ts` | Header menyu, aktiv link, loqo, skip-link, sticky header, footer linkləri, sosial şəbəkələr, bütün daxili linklər |
| `home.spec.ts` | Hero CTA düymələri, göstəricilər, layihə kartları, xəbərlərin sırası, əməkdaşlıq CTA, tərəfdaş loqoları |
| `language.spec.ts` | AZ/RU/EN/CN keçidi, `html lang`, tərcümə olunmamış mətn, dil menyusunun bağlanması, hreflang |
| `search.spec.ts` | Axtarışın açılıb-bağlanması, nəticələr, boş nəticə, mənasız sorğular, XSS, uzun sorğu |
| `contact.spec.ts` | Form sahələri, validasiya, honeypot/CSRF, ikiqat göndərmənin qarşısı, telefon/e-poçt/xəritə |
| `careers.spec.ts` | Vakansiya siyahısı → detal → jobsearch.az müraciəti, Haqqımızda istiqamətləri |
| `mobile.spec.ts` | (Pixel 7) Hamburger menyu, mobil axtarış/dil, üfüqi scroll, toxunma ölçüsü |

## Real form göndərməsi

Şirkətin poçtuna real məktub getdiyi üçün bu test default olaraq **skip** olunur:

```bash
SUBMIT_CONTACT=1 npx playwright test contact          # bash
$env:SUBMIT_CONTACT=1; npx playwright test contact    # PowerShell
```

## Qəbul meyarları üzrə testlər

`npx playwright test acceptance.spec.ts` AISCO.az üzrə əsas URL, SEO, sitemap, dillər, responsivlik, əlaqə forması və HTTPS meyarlarını yoxlayır. Bu ssenarilər real müraciət göndərmir. Ətraflı nəticə `REPORT_AZ.md` faylındadır.
