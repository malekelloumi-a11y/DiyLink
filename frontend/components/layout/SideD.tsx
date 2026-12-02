'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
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
  const pathname = usePathname();

  return (
    <>
      <div className={`sidebarBackdrop ${mobileOpen ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sideD ${mobileOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <img src="/logo-icon.png" width={26} height={35} alt="" style={{ marginTop: 2 }} />
          <div>
            <b>
              Diy<span>Link</span>
            </b>
            <small>{t('adminSpace')}</small>
          </div>
        </div>
        <hr />
        <nav aria-label="Menu administration">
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
        </nav>
      </aside>
    </>
  );
}
