'use client';

import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { Icon } from '../ui/Icon';
import { LangSwitch } from '../ui/LangSwitch';
import { UserMenu } from '../ui/UserMenu';
import { useAuth } from '@/lib/auth-context';

export function TopA({ onMenuClick }: { onMenuClick: () => void }) {
  const t = useTranslations('common');
  const { user, logout } = useAuth();
  const router = useRouter();

  const initials = user?.profile && 'firstName' in user.profile
    ? `${user.profile.firstName[0]}${user.profile.lastName[0]}`.toUpperCase()
    : 'U';
  const name =
    user?.profile && 'firstName' in user.profile
      ? `${user.profile.firstName} ${user.profile.lastName}`
      : user?.email ?? '';

  return (
    <header className="topA">
      <button type="button" className="menuBtn" onClick={onMenuClick} aria-label="Menu">
        <Icon name="menu" />
      </button>
      <LangSwitch wrapperClassName="langA" buttonClassName="" showGlobe />
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {!user && (
          <>
            <a
              href="#"
              style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--muted)', fontSize: 14 }}
            >
              <Icon name="help" />
              {t('help')}
            </a>
            <span style={{ width: 1, height: 28, background: 'var(--line)' }} />
            <Link
              className="btnA"
              href="/auth"
              style={{ background: 'var(--olive)', color: '#fff', padding: '0 22px' }}
            >
              <Icon name="user" />
              {t('login')}
            </Link>
          </>
        )}
        {user && (
          <UserMenu
            initials={initials}
            name={name}
            triggerClassName="btnA"
            triggerStyle={{
              background: '#fff',
              border: '1px solid var(--line)',
              borderRadius: 999,
              height: 44,
              padding: '0 16px 0 6px',
              fontWeight: 600,
              color: 'var(--ink)',
            }}
            avatarClassName="av"
            items={[
              {
                label: t('logout'),
                icon: 'lock',
                onClick: async () => {
                  await logout();
                  router.replace('/');
                },
              },
            ]}
          />
        )}
      </div>
    </header>
  );
}
