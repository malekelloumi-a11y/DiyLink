'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Icon } from '../ui/Icon';
import { LangSwitch } from '../ui/LangSwitch';
import { useAuth } from '@/lib/auth-context';

export function TopD({ onMenuClick }: { onMenuClick: () => void }) {
  const t = useTranslations('common');
  const { logout } = useAuth();
  const router = useRouter();

  return (
    <header className="topD">
      <div className="l">
        <button type="button" className="menuBtn" onClick={onMenuClick} aria-label="Menu">
          <Icon name="menu" />
        </button>
        <LangSwitch wrapperClassName="segD" buttonClassName="" short />
        <span className="statusD">
          <i />
          {t('inService')}
        </span>
      </div>
      <div className="r">
        <button type="button" className="bellD" aria-label={t('notifications')}>
          <Icon name="bell" />
        </button>
        <button
          type="button"
          className="userD"
          onClick={async () => {
            await logout();
            router.replace('/auth');
          }}
          title={t('logout')}
        >
          <i>AD</i>
          Admin DiyLink
        </button>
      </div>
    </header>
  );
}
