'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PublicShell } from '@/components/layout/PublicShell';
import { PatientShell } from '@/components/layout/PatientShell';
import { Icon } from '@/components/ui/Icon';
import { api } from '@/lib/apiClient';
import { formatDate, formatNumber } from '@/lib/dateUtils';
import { useAuth } from '@/lib/auth-context';
import type { Result } from '@/lib/types';

const CHECKS = ['why1', 'why2', 'why3'] as const;
const TESTS = [
  { key: 'gaj', tag: 'tagGaj' },
  { key: 'hba1c', tag: 'tagHba1c' },
  { key: 'hgpo', tag: 'tagHgpo' },
] as const;
const WHEN_CHIPS = ['chip1', 'chip2', 'chip3', 'chip4', 'chip5', 'chip6', 'chip7', 'chip8'] as const;
const PRODUCTS = [
  { key: 'product1', promo: '−15 %' },
  { key: 'product2', promo: null },
  { key: 'product3', promo: '−10 %' },
  { key: 'product4', promo: null },
] as const;

function GlycemiaBody({ lastGaj }: { lastGaj?: Result }) {
  const t = useTranslations('glycemia');
  const locale = useLocale();

  return (
    <>
      <div style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
        <div className="cardA" style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="h2A" style={{ fontSize: 18 }}>
            {t('valuesTitle')}
          </h2>
          <span style={{ fontSize: 13, color: 'var(--muted)', marginTop: -8 }}>{t('valuesSub')}</span>
          <div className="scaleRow">
            <div className="scaleSeg low">
              <b>{t('lowRange')}</b>
              <span>{t('low')}</span>
            </div>
            <div className="scaleSeg ok">
              <b>{t('okRange')}</b>
              <span>{t('ok')}</span>
            </div>
            <div className="scaleSeg warn">
              <b>{t('warnRange')}</b>
              <span>{t('warn')}</span>
            </div>
            <div className="scaleSeg high">
              <b>{t('highRange')}</b>
              <span>{t('high')}</span>
            </div>
          </div>
          {lastGaj && (
            <div className="mine">
              <span className="mineDot" />
              {t('mineText', {
                value: `${formatNumber(lastGaj.value, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${lastGaj.unit}`,
                date: formatDate(lastGaj.sampledAt, locale),
                status: lastGaj.interpretation === 'in_range' ? t('mineStatusOk') : t('mineStatusWatch'),
              })}
            </div>
          )}
          <p style={{ margin: 0, fontSize: 12, lineHeight: '18px', color: 'var(--muted)' }}>{t('valuesFoot')}</p>
        </div>
        <div className="gCardOlive" style={{ flex: 'none', width: 400 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{t('whyTitle')}</h2>
          {CHECKS.map((key) => (
            <div className="chk" key={key}>
              <i>
                <Icon name="check" />
              </i>
              {t(key)}
            </div>
          ))}
        </div>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="h2A">{t('testsTitle')}</h2>
        <div className="gTests">
          {TESTS.map((test) => (
            <div className="gTest" key={test.key}>
              <div className="rowHead">
                <strong>{t(`${test.key}Title`)}</strong>
                <span className={`chip ${test.key === 'hgpo' ? 'o' : ''}`}>{t(test.tag)}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, lineHeight: '19px', color: 'var(--muted)' }}>{t(`${test.key}Text`)}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="gWhen">
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="h2A" style={{ fontSize: 18 }}>
            {t('whenTitle')}
          </h2>
          <div className="gChips">
            {WHEN_CHIPS.map((key) => (
              <span key={key}>{t(key)}</span>
            ))}
          </div>
        </div>
        <Link className="btnA" href="/appointment" style={{ background: 'var(--orange)', color: '#fff' }}>
          {t('whenCta')}
        </Link>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="h2A">{t('productsTitle')}</h2>
        <div className="adMini">
          {PRODUCTS.map((product) => (
            <div className="adCard" key={product.key}>
              <div className="adImgSm">
                <Icon name="img" />
                <span>{t('productImage')}</span>
                {product.promo && <span className="adPromo">{product.promo}</span>}
              </div>
              <span className="adCat">{t(`${product.key}Cat`)}</span>
              <b>{t(`${product.key}Name`)}</b>
              <span className="adLine">{t(`${product.key}Line`)}</span>
              <a
                className="btnA"
                href="#"
                style={{ background: 'var(--olive)', color: '#fff', height: 34, fontSize: 13, justifyContent: 'center' }}
              >
                {t('discover')}
              </a>
            </div>
          ))}
        </div>
      </section>

      <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>{t('disclaimer')}</p>
    </>
  );
}

export default function GlycemiaPage() {
  const t = useTranslations('glycemia');
  const tc = useTranslations('common');
  const { user, loading } = useAuth();
  const [lastGaj, setLastGaj] = useState<Result | undefined>(undefined);

  useEffect(() => {
    if (user?.role !== 'patient') return;
    api
      .get<Result[]>('/results/me', { type: 'gaj' })
      .then((results) => {
        const sorted = [...results].sort((a, b) => new Date(a.sampledAt).getTime() - new Date(b.sampledAt).getTime());
        setLastGaj(sorted[sorted.length - 1]);
      })
      .catch(() => {});
  }, [user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <span style={{ color: 'var(--muted)' }}>{tc('loading')}</span>
      </div>
    );
  }

  if (user?.role === 'patient') {
    return (
      <PatientShell>
        <div className="pageH">
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <GlycemiaBody lastGaj={lastGaj} />
      </PatientShell>
    );
  }

  return (
    <PublicShell>
      <div className="contentA">
        <span className="pill">{t('pill')}</span>
        <h1 className="h2A" style={{ fontSize: 32, lineHeight: '38px' }}>
          {t('title')}
        </h1>
        <p style={{ margin: 0, maxWidth: 760, color: '#4a4d3e', fontSize: 15, lineHeight: '24px' }}>{t('lead')}</p>
        <GlycemiaBody />
      </div>
    </PublicShell>
  );
}
