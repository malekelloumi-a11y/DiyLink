import { defineRouting } from 'next-intl/routing';

export const locales = ['fr', 'ar', 'en', 'de'] as const;
export type AppLocale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: 'fr',
});

export const rtlLocales: AppLocale[] = ['ar'];

export function isRtl(locale: string): boolean {
  return rtlLocales.includes(locale as AppLocale);
}
