'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth-context';
import type { Role } from '@/lib/types';

/**
 * Protège une page/layout côté client : redirige vers /auth si non connecté, ou vers
 * l'accueil si le rôle ne correspond pas. La vérification est côté client car le cookie de
 * session est émis par l'API et lu via /api/auth/me (voir lib/auth-context.tsx).
 */
export function RoleGuard({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations('common');

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    if (!allow.includes(user.role)) {
      router.replace('/');
    }
  }, [loading, user, allow, router]);

  if (loading || !user || !allow.includes(user.role)) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <span style={{ color: 'var(--muted)' }}>{t('loading')}</span>
      </div>
    );
  }

  return <>{children}</>;
}
