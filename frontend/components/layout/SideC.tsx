'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Icon } from '../ui/Icon';
import type { Lab } from '@/lib/types';

const LINKS: { href: string; icon: string; key: string; badge?: number }[] = [
  { href: '/m/appointments', icon: 'cal', key: 'doctorAppointments' },
  { href: '/m/results', icon: 'flask', key: 'doctorResults' },
  { href: '/m/notes', icon: 'file', key: 'doctorNotes' },
  { href: '/m/patients', icon: 'users', key: 'doctorPatients' },
];

export function SideC({
  mobileOpen,
  onClose,
  lab,
  pendingCount,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  lab?: Lab | null;
  pendingCount?: number;
}) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();

  return (
    <>
      <div className={`sidebarBackdrop ${mobileOpen ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sideC ${mobileOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 24 30" aria-hidden="true" style={{ marginTop: 2 }}>
            <path d="M12 1c6 7.5 11 13 11 18.5A11 11 0 0 1 1 19.5C1 14 6 8.5 12 1z" fill="#DF6630" />
            <path
              d="M5 19.5h4l1.6-3.5 2.3 7 1.8-3.5H19"
              fill="none"
              stroke="#fff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <b>
              Diy<span>Link</span>
            </b>
            <small>{t('doctorSpace')}</small>
          </div>
        </div>
        <hr />
        <nav aria-label="Menu médecin">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              className={`navC ${pathname === link.href ? 'on' : ''}`}
              href={link.href}
              onClick={onClose}
            >
              <Icon name={link.icon} />
              {t(link.key)}
              {link.href === '/m/appointments' && !!pendingCount && (
                <span className="cnt">{pendingCount}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="labC">
          <small>{tc('myLab')}</small>
          <b>{lab?.name ?? '—'}</b>
        </div>
      </aside>
    </>
  );
}
