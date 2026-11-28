'use client';

import type { ReactNode } from 'react';
import { PatientShell } from '@/components/layout/PatientShell';

export default function PatientLayout({ children }: { children: ReactNode }) {
  return <PatientShell>{children}</PatientShell>;
}
