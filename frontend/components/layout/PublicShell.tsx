'use client';

import { useEffect, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth-context';
import { SideA } from './SideA';
import { TopA } from './TopA';
import { useMobileSidebar } from './useMobileSidebar';

/**
 * Style A (Accueil, Rendez-vous) est réservé aux visiteurs et aux patients connectés.
 * Un médecin/admin qui atterrit ici (ex. navigation directe vers "/") est redirigé vers
 * son propre espace plutôt que de voir une sidebar visiteur sans ses écrans.
 */
export function PublicShell({ children }: { children: ReactNode }) {
  const { open, toggle, close } = useMobileSidebar();
  const { user, loading } = useAuth();
  const router = useRouter();
  const tc = useTranslations('common');

  const misplaced = !loading && !!user && user.role !== 'patient';

  useEffect(() => {
    if (!misplaced || !user) return;
    router.replace(user.role === 'medecin' ? '/m/appointments' : '/a/validation');
  }, [misplaced, user, router]);

  if (misplaced) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <span style={{ color: 'var(--muted)' }}>{tc('loading')}</span>
      </div>
    );
  }

  return (
    <div className="frame">
      <SideA mobileOpen={open} onClose={close} />
      <div className="mainA">
        <TopA onMenuClick={toggle} />
        {children}
      </div>
    </div>
  );
}
