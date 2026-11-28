'use client';

import { useState } from 'react';

export function useMobileSidebar() {
  const [open, setOpen] = useState(false);
  return { open, toggle: () => setOpen((o) => !o), close: () => setOpen(false) };
}
