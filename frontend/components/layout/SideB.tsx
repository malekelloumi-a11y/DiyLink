'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';
import type { Lab } from '@/lib/types';

const LINKS: { href: string; icon: string; key: string }[] = [
  { href: '/', icon: 'home', key: 'home' },
  { href: '/appointment', icon: 'cal', key: 'appointment' },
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
        <Logo />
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
        <div className="labBox">
          <small>{tc('myLab')}</small>
          <b>{lab?.name ?? '—'}</b>
        </div>
      </aside>
    </>
  );
}
