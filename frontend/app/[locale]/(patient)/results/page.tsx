'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Icon } from '@/components/ui/Icon';
import { ResultsChart } from '@/components/results/ResultsChart';
import { api } from '@/lib/apiClient';
import { formatDate, formatNumber } from '@/lib/dateUtils';
import { useAuth } from '@/lib/auth-context';
import type { DoctorProfile, Note, PatientProfile, Result } from '@/lib/types';

const TABS = [
  { code: 'gaj', key: 'tabGaj' as const },
  { code: 'hba1c', key: 'tabHba1c' as const },
];

export default function ResultsPage() {
  const t = useTranslations('results');
  const locale = useLocale();
  const { user } = useAuth();

  const [tab, setTab] = useState<'gaj' | 'hba1c'>('gaj');
  const [results, setResults] = useState<Result[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    api.get<Result[]>('/results/me', { type: tab }).then(setResults).catch(() => {});
  }, [tab]);

  useEffect(() => {
    api.get<Note[]>('/notes/me').then(setNotes).catch(() => {});
  }, []);

  const sorted = [...results].sort(
    (a, b) => new Date(a.sampledAt).getTime() - new Date(b.sampledAt).getTime(),
  );
  const last = sorted[sorted.length - 1];
  const avg = sorted.length ? sorted.reduce((sum, r) => sum + r.value, 0) / sorted.length : 0;
  const delta = sorted.length ? sorted[0].value - sorted[sorted.length - 1].value : 0;
  const unit = last?.unit ?? '';
  const decimals = tab === 'gaj' ? 2 : 1;

  const latestNote = notes[0];
  const previousNotes = notes.slice(1, 3);

  function fmt(v: number) {
    return formatNumber(v, locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  const doctorName = (note: Note) => {
    const doc = note.doctorId as DoctorProfile;
    return typeof doc === 'object' ? `${doc.firstName} ${doc.lastName}` : '';
  };
  const doctorInitials = (note: Note) => {
    const doc = note.doctorId as DoctorProfile;
    if (typeof doc !== 'object') return '—';
    return `${doc.firstName[0]}${doc.lastName[0]}`.toUpperCase();
  };

  function handleDownloadPdf() {
    const profile = user?.profile as PatientProfile | undefined;
    const patientName = profile ? `${profile.firstName} ${profile.lastName}` : '';
    const analysisName = t(TABS.find((tt) => tt.code === tab)!.key);
    const rowsHtml = sorted
      .slice()
      .reverse()
      .map(
        (r) => `<tr>
          <td>${r.sampledAt}</td>
          <td>${fmt(r.value)} ${r.unit}</td>
          <td>${fmt(r.referenceMin)} – ${fmt(r.referenceMax)} ${r.unit}</td>
          <td>${r.interpretation === 'in_range' ? t('inRange') : r.interpretation === 'above_range' ? t('aboveRange') : t('belowRange')}</td>
        </tr>`,
      )
      .join('');

    const win = window.open('', '_blank', 'width=820,height=1000');
    if (!win) return;
    win.document.write(`<!doctype html>
      <html lang="${locale}">
      <head>
        <meta charset="utf-8">
        <title>${analysisName} — ${patientName}</title>
        <style>
          body{font-family:Inter,system-ui,sans-serif;color:#2b2e1f;padding:32px}
          h1{font-size:20px;margin:0 0 4px}
          p{margin:0 0 20px;color:#6b6f62;font-size:13px}
          table{width:100%;border-collapse:collapse;font-size:13px}
          th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #e6e4d8}
          th{color:#6b6f62;font-weight:600}
          .kpis{display:flex;gap:24px;margin-bottom:24px}
          .kpi b{display:block;font-size:22px}
          .kpi small{color:#6b6f62}
        </style>
      </head>
      <body>
        <h1>${analysisName}</h1>
        <p>${patientName} — ${t('historyTitle')}</p>
        <div class="kpis">
          <div class="kpi"><small>${t('kpiLast')}</small><b>${last ? fmt(last.value) : '—'} ${unit}</b></div>
          <div class="kpi"><small>${t('kpiAvg')}</small><b>${sorted.length ? fmt(avg) : '—'} ${unit}</b></div>
        </div>
        <table>
          <thead><tr><th>${t('colDate')}</th><th>${t('colValue')}</th><th>${t('colReference')}</th><th>${t('colInterpretation')}</th></tr></thead>
          <tbody>${rowsHtml || `<tr><td colspan="4">${t('noResults')}</td></tr>`}</tbody>
        </table>
      </body>
      </html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <>
      <div className="pageH">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div className="cols" style={{ gridTemplateColumns: 'minmax(0,1fr) 338px' }}>
        <section className="cardB" style={{ gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="segB" role="tablist">
              {TABS.map((tab2) => (
                <button
                  key={tab2.code}
                  className={tab === tab2.code ? 'on' : ''}
                  onClick={() => setTab(tab2.code as 'gaj' | 'hba1c')}
                >
                  {t(tab2.key)}
                </button>
              ))}
            </div>
            <button
              className="btnB"
              style={{ display: 'flex', gap: 8, alignItems: 'center' }}
              onClick={handleDownloadPdf}
              disabled={sorted.length === 0}
            >
              <Icon name="dl" />
              {t('downloadPdf')}
            </button>
          </div>

          <div className="kpis">
            <div className="kpi">
              <small>{t('kpiLast')}</small>
              <b>{last ? fmt(last.value) : '—'}</b>
              <span className="u">{unit}</span>
            </div>
            <div className="kpi">
              <small>{t('kpiAvg')}</small>
              <b>{sorted.length ? fmt(avg) : '—'}</b>
              <span className="u">{unit}</span>
            </div>
            <div className="kpi g">
              <small>{t('kpiDelta')}</small>
              <b>
                {sorted.length ? `${delta >= 0 ? '−' : '+'}${fmt(Math.abs(delta))}` : '—'}
              </b>
              <span className="u">{unit}</span>
            </div>
          </div>

          {sorted.length > 0 && (
            <ResultsChart
              points={sorted.map((r) => ({ label: r.sampledAt, value: r.value }))}
              referenceMin={sorted[0].referenceMin}
              referenceMax={sorted[0].referenceMax}
              ariaLabel={t('title')}
            />
          )}

          {sorted.length > 0 && (
            <div className="legend">
              <span>
                <i style={{ background: 'var(--pale2)' }} />
                {t('referenceValues', { min: fmt(sorted[0].referenceMin), max: fmt(sorted[0].referenceMax), unit })}
              </span>
              <span>
                <i style={{ background: '#ea6a24' }} />
                {t('yourResults')}
              </span>
            </div>
          )}
          {sorted.length === 0 && <p className="muted">{t('noResults')}</p>}
        </section>

        <div className="colR">
          {latestNote && (
            <section className="cardB" style={{ gap: 14 }}>
              <div className="person">
                <span className="ini">{doctorInitials(latestNote)}</span>
                <div>
                  <b>{t('latestNoteFrom', { name: doctorName(latestNote) })}</b>
                  <small>{formatDate(latestNote.createdAt, locale)}</small>
                </div>
              </div>
              <p className="sand">{latestNote.message}</p>
              <Link className="linkO" href="/notes">
                {t('seeAllNotes', { count: notes.length })}
              </Link>
            </section>
          )}
          {previousNotes.length > 0 && (
            <section className="cardB">
              <h2>{t('previousNotes')}</h2>
              {previousNotes.map((n) => (
                <div className="prev" key={n._id}>
                  <small>{formatDate(n.createdAt, locale)}</small>
                  <p>{n.message}</p>
                </div>
              ))}
            </section>
          )}
          <Link className="btnB full" href="/complaints" style={{ textAlign: 'center' }}>
            {t('sendComplaint')}
          </Link>
        </div>
      </div>

      <section className="hist">
        <h2>{t('historyTitle')}</h2>
        <div className="histScroll">
          <table>
            <thead>
              <tr>
                <th style={{ width: 130 }}>{t('colDate')}</th>
                <th style={{ width: 230 }}>{t('colAnalysis')}</th>
                <th style={{ width: 140 }}>{t('colValue')}</th>
                <th style={{ width: 190 }}>{t('colReference')}</th>
                <th>{t('colInterpretation')}</th>
              </tr>
            </thead>
            <tbody>
              {sorted
                .slice()
                .reverse()
                .map((r) => (
                  <tr key={r._id}>
                    <td>{r.sampledAt}</td>
                    <td>{TABS.find((tt) => tt.code === tab) ? t(TABS.find((tt) => tt.code === tab)!.key) : ''}</td>
                    <td style={{ fontWeight: 600 }}>
                      {fmt(r.value)} {r.unit}
                    </td>
                    <td>
                      {fmt(r.referenceMin)} – {fmt(r.referenceMax)} {r.unit}
                    </td>
                    <td>
                      <span className={`tag ${r.interpretation === 'in_range' ? 'g' : 'r'}`}>
                        {r.interpretation === 'in_range'
                          ? t('inRange')
                          : r.interpretation === 'above_range'
                            ? t('aboveRange')
                            : t('belowRange')}
                      </span>
                    </td>
                  </tr>
                ))}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    {t('noResults')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
