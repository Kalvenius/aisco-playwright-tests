import { Page, expect } from '@playwright/test';

export const LOCALES = ['az', 'ru', 'en', 'cn'] as const;

export const AZ_PAGES = [
  { path: '/az', h1: 'Aqrar İnnovasiya və Təchizat Şirkəti' },
  { path: '/az/about', h1: 'Haqqımızda' },
  { path: '/az/projects', h1: 'Layihələr' },
  { path: '/az/news', h1: 'Yeniliklər' },
  { path: '/az/vacancies', h1: 'Karyera' },
  { path: '/az/contact', h1: 'Əlaqə' },
];

export const NAV_ITEMS = [
  { name: 'Ana səhifə', path: '/az' },
  { name: 'Haqqımızda', path: '/az/about' },
  { name: 'Layihələr', path: '/az/projects' },
  { name: 'Yeniliklər', path: '/az/news' },
  { name: 'Karyera', path: '/az/vacancies' },
  { name: 'Əlaqə', path: '/az/contact' },
];

export const PROJECTS = [
  { name: 'gubre.az', slug: 'gubre' },
  { name: 'Agrohub', slug: 'agrohub' },
  { name: 'Fructo', slug: 'fructo' },
];

/** Səhifədə JS xətalarını (console.error və pageerror) toplayır. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    // Üçüncü tərəf (Google Maps və s.) səs-küyünü nəzərə almırıq
    if (/google|gstatic|maps|favicon/i.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

export function desktopNav(page: Page) {
  // Header-də iki nav var (desktop + mobil). Yalnız görünəni götürürük.
  return page.getByRole('navigation', { name: 'Əsas naviqasiya' }).filter({ visible: true }).first();
}

export async function expectPathname(page: Page, path: string) {
  await expect.poll(() => new URL(page.url()).pathname.replace(/\/$/, '') || '/').toBe(path);
}
