'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';
import { useAuth } from '@/lib/auth-context';

export function SideA({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <>
      <div className={`sidebarBackdrop ${mobileOpen ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sideA ${mobileOpen ? 'is-open' : ''}`}>
        <Logo />
        <span className="welcome">{user?.role === 'patient' ? t('patientSpace') : t('welcome')}</span>
        <hr />
        <nav aria-label="Menu">
          {!user && (
            <Link className={`navA ${pathname === '/auth' ? 'on' : ''}`} href="/auth" onClick={onClose}>
              <Icon name="lock" />
              {t('auth')}
            </Link>
          )}
          <Link className={`navA ${pathname === '/' ? 'on' : ''}`} href="/" onClick={onClose}>
            <Icon name="home" />
            {t('home')}
          </Link>
          <Link className={`navA ${pathname === '/glycemie' ? 'on' : ''}`} href="/glycemie" onClick={onClose}>
            <Icon name="glyc" />
            {t('glycemia')}
          </Link>
          <Link
            className={`navA ${pathname === '/appointment' ? 'on' : ''}`}
            href="/appointment"
            onClick={onClose}
          >
            <Icon name="cal" />
            {t('appointment')}
          </Link>
          {user?.role === 'patient' && (
            <>
              <Link className={`navA ${pathname === '/results' ? 'on' : ''}`} href="/results" onClick={onClose}>
                <Icon name="trend" />
                {t('results')}
              </Link>
              <Link className={`navA ${pathname === '/notes' ? 'on' : ''}`} href="/notes" onClick={onClose}>
                <Icon name="file" />
                {t('notes')}
              </Link>
              <Link className={`navA ${pathname === '/profile' ? 'on' : ''}`} href="/profile" onClick={onClose}>
                <Icon name="user" />
                {t('profile')}
              </Link>
              <Link className={`navA ${pathname === '/complaints' ? 'on' : ''}`} href="/complaints" onClick={onClose}>
                <Icon name="msg" />
                {t('complaints')}
              </Link>
            </>
          )}
        </nav>
      </aside>
    </>
  );
}
