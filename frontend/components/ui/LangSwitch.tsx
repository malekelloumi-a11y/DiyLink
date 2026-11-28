'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { locales } from '@/i18n/routing';
import { Icon } from './Icon';

/**
 * Sélecteur de langue générique, réutilisé dans les 4 familles de mise en page de la
 * maquette (langA, langAuth, langB/pillSeg, segD) via la prop `wrapperClassName`.
 */
export function LangSwitch({
  wrapperClassName,
  buttonClassName = '',
  showGlobe = false,
  short = false,
}: {
  wrapperClassName: string;
  buttonClassName?: string;
  showGlobe?: boolean;
  short?: boolean;
}) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('common.languages');

  return (
    <div className={wrapperClassName} role="group" aria-label="Langue / Language">
      {showGlobe && <Icon name="globe" />}
      {locales.map((loc) => (
        <button
          key={loc}
          type="button"
          className={`${buttonClassName} ${loc === locale ? 'on' : ''} ${loc === 'ar' ? 'ar' : ''}`.trim()}
          onClick={() => router.replace(pathname, { locale: loc })}
        >
          {short ? loc.toUpperCase() : t(loc)}
        </button>
      ))}
    </div>
  );
}
