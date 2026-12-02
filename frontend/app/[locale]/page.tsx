'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PublicShell } from '@/components/layout/PublicShell';
import { PatientShell } from '@/components/layout/PatientShell';
import { Icon } from '@/components/ui/Icon';
import { ResultsChart } from '@/components/results/ResultsChart';
import { api } from '@/lib/apiClient';
import { formatDate, formatNumber } from '@/lib/dateUtils';
import { useAuth } from '@/lib/auth-context';
import type { AnalysisType, Appointment, DoctorProfile, Lab, Note, Result } from '@/lib/types';

const ANALYSIS_ICONS: Record<string, string> = {
  gaj: 'drop',
  hba1c: 'pulse',
  hgpo: 'clock',
  lipid: 'heart',
  nfs: 'drop',
};

const HOME_ANALYSIS_CODES = ['gaj', 'hba1c', 'hgpo', 'lipid'];

function VisitorHome() {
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
          <div className="map" role="img" aria-label={t('labsTitle')}>
            <svg viewBox="0 0 440 262" width={440} height={262}>
              <rect width={440} height={262} fill="#f1f3f4" />
              <path d="M0 0h120v60H0z" fill="#cde8c4" />
              <path d="M0 212c40-14 90-6 148 50H0z" fill="#aadaff" />
              <path d="M290 262c10-60 70-90 150-80v80z" fill="#cde8c4" />
              <rect x={252} y={100} width={70} height={52} rx={3} fill="#cde8c4" />
              <g fill="#e1e3e6">
                <rect x={14} y={68} width={88} height={40} />
                <rect x={150} y={16} width={72} height={48} />
                <rect x={246} y={16} width={80} height={48} />
                <rect x={352} y={18} width={74} height={46} />
                <rect x={18} y={98} width={96} height={60} />
                <rect x={150} y={98} width={72} height={60} />
                <rect x={352} y={98} width={74} height={60} />
                <rect x={150} y={190} width={110} height={56} />
              </g>
              <g stroke="#fff" strokeWidth={10}>
                <path d="M0 84h440M0 176h440M134 0v262M236 0v262M340 0v262" />
              </g>
              <path d="M-10 240C80 200 200 170 450 122" fill="none" stroke="#f6cf65" strokeWidth={16} />
              <path d="M-10 240C80 200 200 170 450 122" fill="none" stroke="#fbe29a" strokeWidth={10} />
              <text x={20} y={76} fontSize={9} fill="#70757a" fontFamily="Inter">Rue des Oliviers</text>
              <text x={372} y={112} fontSize={9} fill="#70757a" fontFamily="Inter" transform="rotate(-5 372 112)">Av. de la Gare</text>
              <text x={268} y={125} fontSize={9} fill="#4f8a44" fontFamily="Inter">Parc central</text>
              <g fontFamily="Inter" fontSize={11} fontWeight={700} fill="#c5221f" stroke="#fff" strokeWidth={3} paintOrder="stroke">
                <text x={200} y={80}>Labo El Amal</text>
                <text x={314} y={157}>Les Oliviers</text>
                <text x={90} y={157}>BioAnalyse Centre</text>
                <text x={330} y={45}>Ennour</text>
              </g>
              <g fill="#ea4335" stroke="#a52714" strokeWidth={1}>
                <path d="M184 66c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" />
                <path d="M298 142c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" />
                <path d="M74 142c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" />
                <path d="M392 48c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" />
              </g>
              <g fill="#7b1e14">
                <circle cx={184} cy={75} r={3} />
                <circle cx={298} cy={151} r={3} />
                <circle cx={74} cy={151} r={3} />
                <circle cx={392} cy={57} r={3} />
              </g>
              <circle cx={240} cy={227} r={14} fill="#4285f4" opacity={0.2} />
              <circle cx={240} cy={227} r={6} fill="#4285f4" stroke="#fff" strokeWidth={2} />
            </svg>
          </div>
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

function PatientHome() {
  const t = useTranslations('patientHome');
  const tc = useTranslations('common');
  const locale = useLocale();
  const { user } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [gaj, setGaj] = useState<Result[]>([]);
  const [hba1c, setHba1c] = useState<Result[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    api.get<Appointment[]>('/appointments/me').then(setAppointments).catch(() => {});
    api.get<Result[]>('/results/me', { type: 'gaj' }).then(setGaj).catch(() => {});
    api.get<Result[]>('/results/me', { type: 'hba1c' }).then(setHba1c).catch(() => {});
    api.get<Note[]>('/notes/me').then(setNotes).catch(() => {});
  }, []);

  const firstName = user?.profile && 'firstName' in user.profile ? user.profile.firstName : '';

  const nextAppointment = [...appointments]
    .filter((a) => a.status === 'pending' || a.status === 'confirmed')
    .sort(
      (a, b) =>
        new Date(a.confirmedDate ?? a.requestedDate).getTime() -
        new Date(b.confirmedDate ?? b.requestedDate).getTime(),
    )[0];
  const nextLab = nextAppointment && typeof nextAppointment.labId === 'object' ? nextAppointment.labId : null;
  const nextType =
    nextAppointment && typeof nextAppointment.analysisTypeId === 'object' ? nextAppointment.analysisTypeId : null;

  const sortedGaj = [...gaj].sort((a, b) => new Date(a.sampledAt).getTime() - new Date(b.sampledAt).getTime());
  const lastGaj = sortedGaj[sortedGaj.length - 1];
  const gajDelta = sortedGaj.length > 1 ? lastGaj.value - sortedGaj[sortedGaj.length - 2].value : 0;

  const sortedHba1c = [...hba1c].sort((a, b) => new Date(a.sampledAt).getTime() - new Date(b.sampledAt).getTime());
  const lastHba1c = sortedHba1c[sortedHba1c.length - 1];

  const recent = [...gaj, ...hba1c]
    .sort((a, b) => new Date(b.sampledAt).getTime() - new Date(a.sampledAt).getTime())
    .slice(0, 3);

  const latestNote = notes[0];
  const doctorName = (note: Note) => {
    const doc = note.doctorId as DoctorProfile;
    return typeof doc === 'object' ? `${doc.firstName} ${doc.lastName}` : '';
  };
  const doctorInitials = (note: Note) => {
    const doc = note.doctorId as DoctorProfile;
    if (typeof doc !== 'object') return '—';
    return `${doc.firstName[0]}${doc.lastName[0]}`.toUpperCase();
  };

  function fmt(v: number, decimals: number) {
    return formatNumber(v, locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  return (
    <PatientShell>
      <div className="pHead">
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: 'var(--olive)' }}>
            {t('greeting', { name: firstName })}
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted2)', fontSize: 15 }}>{t('lead')}</p>
        </div>
        <Link className="btnB pri" href="/appointment" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="cal" />
          {t('bookCta')}
        </Link>
      </div>

      <div className="phRow">
        <div className="pCard olive">
          <div className="pCardHead">
            <span className="pLabel">{t('nextAppointment')}</span>
            {nextType && nextType.fastingHours > 0 && (
              <span className="tag p">{t('fastingBadge', { hours: nextType.fastingHours })}</span>
            )}
          </div>
          <div className="pBig" style={{ fontSize: 24 }}>
            {nextAppointment
              ? formatDate(nextAppointment.confirmedDate ?? nextAppointment.requestedDate, locale)
              : t('noAppointment')}
          </div>
          <div className="pMeta">
            {nextType?.name ?? ''} {nextLab ? `· ${nextLab.name}` : ''}
          </div>
          <div className="pActions">
            <Link className="pillPale" href="/appointment">
              {t('viewDetail')}
            </Link>
          </div>
        </div>
        <div className="pCard">
          <div className="pCardHead">
            <span className="pLabel">{t('lastGaj')}</span>
            {lastGaj && (
              <span className={`tag ${lastGaj.interpretation === 'in_range' ? 'g' : 'p'}`}>
                {lastGaj.interpretation === 'in_range' ? tc('normal') : tc('toWatch')}
              </span>
            )}
          </div>
          <div className="pBig">
            {lastGaj ? fmt(lastGaj.value, 2) : '—'} <small>{lastGaj?.unit ?? ''}</small>
          </div>
          <div className="pMeta">{lastGaj ? t('resultDate', { date: formatDate(lastGaj.sampledAt, locale) }) : t('noResults')}</div>
          {lastGaj && sortedGaj.length > 1 && (
            <div className="pTrend">
              {gajDelta <= 0 ? '▼' : '▲'} {fmt(Math.abs(gajDelta), 2)} {t('sinceLast')}
            </div>
          )}
        </div>
        <div className="pCard">
          <div className="pCardHead">
            <span className="pLabel">{t('lastHba1c')}</span>
            {lastHba1c && (
              <span className={`tag ${lastHba1c.interpretation === 'in_range' ? 'g' : 'p'}`}>
                {lastHba1c.interpretation === 'in_range' ? tc('normal') : tc('toWatch')}
              </span>
            )}
          </div>
          <div className="pBig">
            {lastHba1c ? fmt(lastHba1c.value, 1) : '—'} <small>{lastHba1c?.unit ?? ''}</small>
          </div>
          <div className="pMeta">{lastHba1c ? t('resultDate', { date: formatDate(lastHba1c.sampledAt, locale) }) : t('noResults')}</div>
        </div>
      </div>

      <div className="phRow">
        <div className="pCard chart">
          <div className="pCardHead">
            <span style={{ fontSize: 16, fontWeight: 800 }}>{t('chartTitle')}</span>
            <span className="pLabel">{t('chartSub')}</span>
          </div>
          {sortedGaj.length > 0 && (
            <ResultsChart
              points={sortedGaj.map((r) => ({ label: r.sampledAt, value: r.value }))}
              referenceMin={sortedGaj[0].referenceMin}
              referenceMax={sortedGaj[0].referenceMax}
              ariaLabel={t('chartTitle')}
            />
          )}
        </div>
        <div className="pCard">
          <div className="pCardHead">
            <span style={{ fontSize: 16, fontWeight: 800 }}>{t('noteTitle')}</span>
          </div>
          {latestNote ? (
            <>
              <div className="person">
                <span className="ini ol">{doctorInitials(latestNote)}</span>
                <div>
                  <b>{doctorName(latestNote)}</b>
                  <small>{formatDate(latestNote.createdAt, locale)}</small>
                </div>
              </div>
              <p className="noteText">{latestNote.message}</p>
              <Link className="linkO" href="/notes">
                {t('seeAllNotes')}
              </Link>
            </>
          ) : (
            <p className="muted">{t('noNotes')}</p>
          )}
        </div>
      </div>

      <section className="hist">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px 0' }}>
          <h2 style={{ padding: 0 }}>{t('recentResults')}</h2>
          <Link className="linkO" href="/results">
            {t('seeAllResults')}
          </Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>{t('colDate')}</th>
              <th>{t('colAnalysis')}</th>
              <th>{t('colValue')}</th>
              <th>{t('colStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r._id}>
                <td>{formatDate(r.sampledAt, locale)}</td>
                <td>{r.unit === '%' ? t('lastHba1c') : t('lastGaj')}</td>
                <td>{fmt(r.value, r.unit === '%' ? 1 : 2)} {r.unit}</td>
                <td>
                  <span className={`tag ${r.interpretation === 'in_range' ? 'g' : 'p'}`}>
                    {r.interpretation === 'in_range' ? tc('normal') : tc('toWatch')}
                  </span>
                </td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <td colSpan={4} className="muted">
                  {t('noResults')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </PatientShell>
  );
}

export default function HomePage() {
  const { user, loading } = useAuth();
  const tc = useTranslations('common');

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <span style={{ color: 'var(--muted)' }}>{tc('loading')}</span>
      </div>
    );
  }

  return user?.role === 'patient' ? <PatientHome /> : <VisitorHome />;
}
