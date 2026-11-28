'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/apiClient';
import { downloadCsv } from '@/lib/csv';
import type { PatientProfile, Result } from '@/lib/types';

interface PatientOverview {
  patient: PatientProfile;
  lastResult: Result | null;
  trend: 'up' | 'down' | 'flat' | null;
  status: 'ok' | 'ctrl' | 'new';
}

const SPARK: Record<string, [string, string]> = {
  down: ['2,3 14,6 26,12 40,14', '#17724a'],
  up: ['2,15 14,12 26,8 40,4', '#c4521f'],
  flat: ['2,9 12,8 22,10 32,9 40,9', '#5e6250'],
};

type Filter = 'all' | 'ctrl' | 'ok' | 'new';

export default function DoctorPatientsPage() {
  const t = useTranslations('doctorPatients');

  const [patients, setPatients] = useState<PatientOverview[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get<PatientOverview[]>('/doctor/patients').then(setPatients).catch(() => {});
  }, []);

  const filtered = patients.filter((p) => {
    const matchesFilter = filter === 'all' || p.status === filter;
    const name = `${p.patient.firstName} ${p.patient.lastName}`.toLowerCase();
    return matchesFilter && name.includes(search.toLowerCase());
  });

  const stats = {
    total: patients.length,
    active: patients.filter((p) => p.status !== 'ctrl').length,
    toReview: patients.filter((p) => p.status === 'ctrl').length,
    new: patients.filter((p) => p.status === 'new').length,
  };

  function handleExport() {
    downloadCsv(
      'patients',
      filtered.map(({ patient, lastResult, status }) => ({
        patient: `${patient.firstName} ${patient.lastName}`,
        id: patient.patientCode,
        diabete: patient.diabetesType === 'type1' ? 'Type 1' : 'Type 2',
        derniere_glycemie: lastResult ? `${lastResult.value} ${lastResult.unit}` : '',
        derniere_analyse: lastResult?.sampledAt ?? '',
        statut: status === 'ctrl' ? t('statusToReview') : t('statusActive'),
      })),
    );
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div className="headC">
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <label className="searchC" style={{ width: 300 }}>
          <Icon name="search" />
          <input placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <div className="statsC">
        <div className="stC">
          <small>{t('statTotal')}</small>
          <b>{stats.total}</b>
        </div>
        <div className="stC g">
          <small>{t('statActive')}</small>
          <b>{stats.active}</b>
        </div>
        <div className="stC">
          <small>{t('statToReview')}</small>
          <b>{stats.toReview}</b>
        </div>
        <div className="stC">
          <small>{t('statNew')}</small>
          <b>{stats.new}</b>
        </div>
      </div>
      <section className="cardC" style={{ padding: '18px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div className="segC">
            <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
              {t('filterAll')}
            </button>
            <button className={filter === 'ctrl' ? 'on' : ''} onClick={() => setFilter('ctrl')}>
              {t('filterToReview')}
            </button>
            <button className={filter === 'ok' ? 'on' : ''} onClick={() => setFilter('ok')}>
              {t('filterStable')}
            </button>
            <button className={filter === 'new' ? 'on' : ''} onClick={() => setFilter('new')}>
              {t('filterNew')}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btnC" style={{ height: 33 }}>
              <Icon name="filter" />
              {t('filter')}
            </button>
            <button className="btnC" style={{ height: 33 }} onClick={handleExport} disabled={filtered.length === 0}>
              <Icon name="export" />
              {t('export')}
            </button>
          </div>
        </div>
        <div className="tblWrap">
          <table className="tblC" style={{ marginTop: 12 }}>
            <thead>
              <tr>
                <th>{t('colPatient')}</th>
                <th>{t('colId')}</th>
                <th>{t('colDiabetesType')}</th>
                <th>{t('colLastGlycemia')}</th>
                <th>{t('colTrend')}</th>
                <th>{t('colLastAnalysis')}</th>
                <th>{t('colStatus')}</th>
                <th style={{ textAlign: 'right' }}>{t('colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(({ patient, lastResult, trend, status }) => {
                const spark = trend ? SPARK[trend] : null;
                const ctrl = status === 'ctrl';
                return (
                  <tr key={patient._id}>
                    <td>
                      <div className="who">
                        <span className="avC">{`${patient.firstName[0]}${patient.lastName[0]}`.toUpperCase()}</span>
                        <div>
                          <b>
                            {patient.firstName} {patient.lastName}
                          </b>
                        </div>
                      </div>
                    </td>
                    <td>{patient.patientCode}</td>
                    <td>{patient.diabetesType === 'type1' ? 'Type 1' : 'Type 2'}</td>
                    <td style={{ fontWeight: 700, color: ctrl ? '#a8441a' : '#1f2214' }}>
                      {lastResult ? `${lastResult.value} ${lastResult.unit}` : '—'}
                    </td>
                    <td>
                      {spark && (
                        <svg width="42" height="18" viewBox="0 0 42 18" role="img" aria-label={t('colTrend')}>
                          <polyline points={spark[0]} fill="none" stroke={spark[1]} strokeWidth={1.6} strokeLinecap="round" />
                        </svg>
                      )}
                    </td>
                    <td>{lastResult?.sampledAt ?? '—'}</td>
                    <td>
                      <span className={`st ${ctrl ? 'r' : 'ok'}`}>{ctrl ? t('statusToReview') : t('statusActive')}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link className="bS" href={{ pathname: '/m/notes', query: { patientId: patient._id } }}>
                        {t('note')}
                      </Link>{' '}
                      <Link className="bS d" href={{ pathname: '/m/results', query: { patientId: patient._id } }}>
                        {t('view')}
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ color: '#5e6250' }}>
                    {t('noPatients')}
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
