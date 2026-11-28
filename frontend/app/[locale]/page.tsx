'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PublicShell } from '@/components/layout/PublicShell';
import { Icon } from '@/components/ui/Icon';
import { api } from '@/lib/apiClient';
import type { AnalysisType, Lab } from '@/lib/types';

const ANALYSIS_ICONS: Record<string, string> = {
  gaj: 'drop',
  hba1c: 'pulse',
  hgpo: 'clock',
  lipid: 'heart',
  nfs: 'drop',
};

const HOME_ANALYSIS_CODES = ['gaj', 'hba1c', 'hgpo', 'lipid'];

export default function HomePage() {
  const t = useTranslations('home');
  const [labs, setLabs] = useState<Lab[]>([]);
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);

  useEffect(() => {
    api.get<Lab[]>('/labs').then(setLabs).catch(() => {});
    api.get<AnalysisType[]>('/analysis-types').then(setAnalysisTypes).catch(() => {});
  }, []);

  const featuredAnalyses = HOME_ANALYSIS_CODES
    .map((code) => analysisTypes.find((a) => a.code === code))
    .filter((a): a is AnalysisType => Boolean(a));

  return (
    <PublicShell>
      <div className="contentA">
        <section className="hero">
          <div className="txt">
            <span className="pill">{t('pill')}</span>
            <h1 dangerouslySetInnerHTML={{ __html: t('title') }} />
            <p>{t('lead')}</p>
            <div className="actions">
              <Link className="btnA" href="/appointment" style={{ background: 'var(--orange)', color: '#fff' }}>
                <Icon name="cal" />
                {t('ctaAppointment')}
              </Link>
              <Link className="btnA" href="/results" style={{ border: '1px solid var(--pale)', color: '#fff' }}>
                {t('ctaResults')}
              </Link>
            </div>
          </div>
          <div className="map" role="img" aria-label={t('labsTitle')} />
        </section>

        <div className="stats">
          <div className="stat">
            <b>{labs.length || 12}</b>
            <div>
              <span>{t('statLabs')}</span>
              <small>{t('statLabsNote')}</small>
            </div>
          </div>
          <div className="stat">
            <b>24 h</b>
            <div>
              <span>{t('statDelay')}</span>
              <small>{t('statDelayNote')}</small>
            </div>
          </div>
          <div className="stat">
            <b>3 200</b>
            <div>
              <span>{t('statPatients')}</span>
              <small>{t('statPatientsNote')}</small>
            </div>
          </div>
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="rowHead">
            <h2 className="h2A">{t('labsTitle')}</h2>
            <a className="seeAll" href="#">
              {t('seeAllLabs', { count: labs.length })}
            </a>
          </div>
          <div className="grid4">
            {labs.slice(0, 4).map((lab) => (
              <div className="cardA lab" key={lab._id}>
                <div className="top">
                  <span className="mono">
                    {lab.name
                      .split(' ')
                      .filter((w) => w.length > 2)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase()}
                  </span>
                  <div>
                    <strong>{lab.name}</strong>
                    <span className="addr">
                      {lab.city} · {lab.address}
                    </span>
                  </div>
                </div>
                <div className="tags">
                  {lab.tags.map((tag) => (
                    <span className="chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                  {lab.homeSampling && <span className="chip o">Prélèvement à domicile</span>}
                </div>
                <div className="hours">
                  <Icon name="clock" />
                  {lab.openingHours}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="h2A">{t('howTitle')}</h2>
          <div className="grid3">
            <div className="cardA step">
              <span className="num">1</span>
              <div>
                <strong>{t('step1Title')}</strong>
                <span>{t('step1Text')}</span>
              </div>
            </div>
            <div className="cardA step">
              <span className="num">2</span>
              <div>
                <strong>{t('step2Title')}</strong>
                <span>{t('step2Text')}</span>
              </div>
            </div>
            <div className="cardA step">
              <span className="num">3</span>
              <div>
                <strong>{t('step3Title')}</strong>
                <span>{t('step3Text')}</span>
              </div>
            </div>
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="rowHead">
            <h2 className="h2A">{t('analysesTitle')}</h2>
            <a className="seeAll" href="#">
              {t('seeAllAnalyses')}
            </a>
          </div>
          <div className="grid4">
            {featuredAnalyses.map((type) => (
              <div className="cardA an" key={type._id}>
                <div className="head">
                  <span className="ico">
                    <Icon name={ANALYSIS_ICONS[type.code] ?? 'drop'} />
                  </span>
                  <span className="meta">
                    {type.durationMinutes >= 60
                      ? `Durée ${Math.round(type.durationMinutes / 60)} h sur place`
                      : `Résultat en 24 h`}
                  </span>
                </div>
                <strong>{type.name}</strong>
                <span className="desc">{type.description}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {type.fastingHours > 0 && <span className="chip">À jeun {type.fastingHours} h</span>}
                  {type.fastingHours === 0 && <span className="chip">Sans jeûne</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ad" aria-label="Publicité">
          <div className="adImg">
            <Icon name="img" />
            <b>Image du produit</b>
            <small>PNG transparent · 400 × 340</small>
          </div>
          <div>
            <span className="adTag">{t('adTag')}</span>
            <h3>{t('adTitle')}</h3>
            <p>{t('adText')}</p>
            <div className="adPts">
              <span>
                <Icon name="check" />
                {t('adPoint1')}
              </span>
              <span>
                <Icon name="check" />
                {t('adPoint2')}
              </span>
              <span>
                <Icon name="check" />
                {t('adPoint3')}
              </span>
            </div>
          </div>
          <div className="offer">
            <div className="pct">−15 %</div>
            <a className="btnA" href="#" style={{ background: 'var(--orange)', color: '#fff' }}>
              {t('adOfferCta')}
            </a>
            <small>{t('adDisclaimer')}</small>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
