'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Icon } from '../ui/Icon';
import type { Lab } from '@/lib/types';

const LINKS: { href: string; icon: string; key: string }[] = [
  { href: '/', icon: 'home', key: 'home' },
  { href: '/glycemie', icon: 'glyc', key: 'glycemia' },
  { href: '/results', icon: 'trend', key: 'results' },
  { href: '/notes', icon: 'file', key: 'notes' },
  { href: '/profile', icon: 'user', key: 'profile' },
  { href: '/complaints', icon: 'msg', key: 'complaints' },
];

export function SideB({
  mobileOpen,
  onClose,
  lab,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  lab?: Lab | null;
}) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();

  return (
    <>
      <div className={`sidebarBackdrop ${mobileOpen ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sideB ${mobileOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <img src="/logo-icon.png" width={26} height={35} alt="" style={{ marginTop: 2 }} />
          <div>
            <b>
              Diy<span>Link</span>
            </b>
            <small>{t('patientSpace')}</small>
          </div>
        </div>
        <hr />
        <nav aria-label="Menu patient">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              className={`navB ${pathname === link.href ? 'on' : ''}`}
              href={link.href}
              onClick={onClose}
            >
              <Icon name={link.icon} />
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="labBox">
          <small>{tc('myLab')}</small>
          <b>{lab?.name ?? '—'}</b>
        </div>
      </aside>
    </>
  );
}
