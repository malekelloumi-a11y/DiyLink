'use client';

import type { ReactNode } from 'react';
import { SideA } from './SideA';
import { TopA } from './TopA';
import { useMobileSidebar } from './useMobileSidebar';

export function PublicShell({ children }: { children: ReactNode }) {
  const { open, toggle, close } = useMobileSidebar();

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
