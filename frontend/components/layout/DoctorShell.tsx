'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { RoleGuard } from '../auth/RoleGuard';
import { SideC } from './SideC';
import { TopC } from './TopC';
import { useMobileSidebar } from './useMobileSidebar';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/apiClient';
import type { DoctorProfile, Lab } from '@/lib/types';

function PendingNotice({ status }: { status: 'pending' | 'rejected' }) {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const { logout } = useAuth();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 16,
        padding: 24,
        textAlign: 'center',
      }}
    >
      <p style={{ maxWidth: 480, color: 'var(--ink)' }}>
        {status === 'pending' ? t('pendingDoctorNotice') : t('rejectedNotice')}
      </p>
      <button type="button" className="btnB" onClick={() => logout()}>
        {tc('logout')}
      </button>
    </div>
  );
}

export function DoctorShell({ children }: { children: ReactNode }) {
  const { open, toggle, close } = useMobileSidebar();
  const { user } = useAuth();
  const [lab, setLab] = useState<Lab | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  const profile = user?.profile as DoctorProfile | undefined;
  const validated = profile?.validationStatus === 'validated';

  useEffect(() => {
    if (!validated) return;
    api
      .get<{ pending: number; confirmedToday: number; postponed: number }>('/doctor/dashboard')
      .then((d) => setPendingCount(d.pending ?? 0))
      .catch(() => {});
    if (profile?.labId && typeof profile.labId === 'object') setLab(profile.labId);
  }, [validated, profile]);

  return (
    <RoleGuard allow={['medecin']}>
      {profile && profile.validationStatus !== 'validated' ? (
        <PendingNotice status={profile.validationStatus === 'rejected' ? 'rejected' : 'pending'} />
      ) : (
        <div className="frame">
          <SideC mobileOpen={open} onClose={close} lab={lab} pendingCount={pendingCount} />
          <main className="mainC">
            <TopC onMenuClick={toggle} />
            {children}
          </main>
        </div>
      )}
    </RoleGuard>
  );
}
