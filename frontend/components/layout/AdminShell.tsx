'use client';

import type { ReactNode } from 'react';
import { RoleGuard } from '../auth/RoleGuard';
import { SideD } from './SideD';
import { TopD } from './TopD';
import { useMobileSidebar } from './useMobileSidebar';

export function AdminShell({ children }: { children: ReactNode }) {
  const { open, toggle, close } = useMobileSidebar();

  return (
    <RoleGuard allow={['admin']}>
      <div className="frame">
        <SideD mobileOpen={open} onClose={close} />
        <main className="mainD">
          <TopD onMenuClick={toggle} />
          {children}
        </main>
      </div>
    </RoleGuard>
  );
}
