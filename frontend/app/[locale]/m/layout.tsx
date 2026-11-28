'use client';

import type { ReactNode } from 'react';
import { DoctorShell } from '@/components/layout/DoctorShell';

export default function MedecinLayout({ children }: { children: ReactNode }) {
  return <DoctorShell>{children}</DoctorShell>;
}
