'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';

const LINKS: { href: string; icon: string; key: string }[] = [
  { href: '/a/validation', icon: 'shield', key: 'adminValidation' },
  { href: '/a/complaints', icon: 'msg', key: 'adminComplaints' },
  { href: '/a/patients', icon: 'user', key: 'adminPatients' },
  { href: '/a/labs', icon: 'flask', key: 'adminLabs' },
  { href: '/a/products', icon: 'box', key: 'adminProducts' },
];

export function SideD({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();

  return (
    <>
      <div className={`sidebarBackdrop ${mobileOpen ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sideD ${mobileOpen ? 'is-open' : ''}`}>
        <Logo />
        {LINKS.map((link) => (
          <Link
            key={link.href}
            className={`navD ${pathname === link.href ? 'on' : ''}`}
            href={link.href}
            onClick={onClose}
          >
            <Icon name={link.icon} />
            {t(link.key)}
          </Link>
        ))}
        <div className="spaceD">
          <small>{tc('workspace')}</small>
          <b>{t('adminSpace')}</b>
        </div>
      </aside>
    </>
  );
}
