'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Icon } from '../ui/Icon';
import { LangSwitch } from '../ui/LangSwitch';
import { useAuth } from '@/lib/auth-context';

export function TopC({ onMenuClick }: { onMenuClick: () => void }) {
  const t = useTranslations('common');
  const { user, logout } = useAuth();
  const router = useRouter();

  const profile = user?.profile && 'firstName' in user.profile ? user.profile : null;
  const initials = profile ? `${profile.firstName[0]}${profile.lastName[0]}`.toUpperCase() : '—';
  const name = profile ? `Dr ${profile.firstName} ${profile.lastName}` : '';

  return (
    <header className="topC">
      <div className="l">
        <button type="button" className="menuBtn" onClick={onMenuClick} aria-label="Menu">
          <Icon name="menu" />
        </button>
        <LangSwitch wrapperClassName="pillSeg" buttonClassName="" />
        <span className="statusC">
          <i />
          {t('inService')}
        </span>
      </div>
      <div className="r">
        <button type="button" className="iconBtn" aria-label={t('notifications')}>
          <Icon name="bell" />
        </button>
        <button
          type="button"
          className="userC"
          onClick={async () => {
            await logout();
            router.replace('/auth');
          }}
          title={t('logout')}
        >
          <span className="avC">{initials}</span>
          {name}
        </button>
      </div>
    </header>
  );
}
