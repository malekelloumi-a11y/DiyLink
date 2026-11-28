'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RoleGuard } from '../auth/RoleGuard';
import { SideB } from './SideB';
import { TopB } from './TopB';
import { useMobileSidebar } from './useMobileSidebar';
import { api } from '@/lib/apiClient';
import type { Lab, PatientProfile } from '@/lib/types';

export function PatientShell({ children }: { children: ReactNode }) {
  const { open, toggle, close } = useMobileSidebar();
  const [lab, setLab] = useState<Lab | null>(null);

  useEffect(() => {
    api
      .get<PatientProfile>('/patients/me')
      .then((profile) => {
        if (profile.labId && typeof profile.labId === 'object') setLab(profile.labId);
      })
      .catch(() => {});
  }, []);

  return (
    <RoleGuard allow={['patient']}>
      <div className="frame">
        <SideB mobileOpen={open} onClose={close} lab={lab} />
        <main className="mainB">
          <TopB onMenuClick={toggle} />
          {children}
        </main>
      </div>
    </RoleGuard>
  );
}
