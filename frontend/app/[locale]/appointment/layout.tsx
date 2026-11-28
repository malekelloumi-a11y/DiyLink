'use client';

import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { PublicShell } from '@/components/layout/PublicShell';

export default function AppointmentLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allow={['patient']}>
      <PublicShell>{children}</PublicShell>
    </RoleGuard>
  );
}
