import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, isRtl } from '@/i18n/routing';
import { AuthProvider } from '@/lib/auth-context';
import { IconSprite } from '@/components/ui/IconSprite';
import '../../styles/globals.css';

export const metadata: Metadata = {
  title: 'DiyLink',
  description: 'Suivi de la glycémie : rendez-vous, résultats et conseils de votre laboratoire.',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = isRtl(locale) ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={isRtl(locale) ? 'ar' : undefined}>
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <IconSprite />
            {children}
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
