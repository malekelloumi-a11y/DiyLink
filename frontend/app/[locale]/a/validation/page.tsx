'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/lib/apiClient';
import { downloadCsv } from '@/lib/csv';
import type { DoctorProfile, Lab } from '@/lib/types';

type Tab = 'pending' | 'validated' | 'rejected';

function isToday(dateStr?: string) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export default function AdminValidationPage() {
  const t = useTranslations('adminValidation');

  const [tab, setTab] = useState<Tab>('pending');
  const [search, setSearch] = useState('');
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [counts, setCounts] = useState({ pending: 0, validatedToday: 0, rejected: 0 });

  function refresh() {
    api.get<DoctorProfile[]>('/admin/doctors', { status: tab, search }).then(setDoctors).catch(() => {});
  }

  function refreshCounts() {
    Promise.all([
      api.get<DoctorProfile[]>('/admin/doctors', { status: 'pending' }),
      api.get<DoctorProfile[]>('/admin/doctors', { status: 'validated' }),
      api.get<DoctorProfile[]>('/admin/doctors', { status: 'rejected' }),
    ]).then(([pending, validated, rejected]) => {
      setCounts({
        pending: pending.length,
        validatedToday: validated.filter((d) => isToday(d.validatedAt)).length,
        rejected: rejected.length,
      });
    }).catch(() => {});
  }

  useEffect(refresh, [tab, search]);
  useEffect(refreshCounts, []);

  async function validate(id: string) {
    await api.patch(`/admin/doctors/${id}/validate`);
    refresh();
    refreshCounts();
  }
  async function reject(id: string) {
    await api.patch(`/admin/doctors/${id}/reject`);
    refresh();
    refreshCounts();
  }
  async function validateAll() {
    await Promise.all(doctors.map((d) => api.patch(`/admin/doctors/${d._id}/validate`)));
    refresh();
    refreshCounts();
  }

  function handleExport() {
    downloadCsv(
      `medecins_${tab}`,
      doctors.map((d) => ({
        medecin: `Dr ${d.firstName} ${d.lastName}`,
        email: typeof d.userId === 'object' ? d.userId.email : '',
        id: d._id,
        laboratoire: typeof d.labId === 'object' ? (d.labId as Lab).name : '',
        matricule: d.licenceNumber,
        statut: d.validationStatus,
      })),
    );
  }

  return (
    <>
      <div className="headD">
        <div>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <div className="acts">
          <button className="btnD" onClick={handleExport} disabled={doctors.length === 0}>
            {t('export')}
          </button>
          {tab === 'pending' && doctors.length > 0 && (
            <button className="btnD" style={{ background: '#4b5027', borderColor: '#4b5027', color: '#fff' }} onClick={validateAll}>
              {t('validateAll', { count: doctors.length })}
            </button>
          )}
        </div>
      </div>
      <div className="statsD">
        <div className="stD">
          <small>{t('statPending')}</small>
          <b>{counts.pending}</b>
        </div>
        <div className="stD">
          <small>{t('statValidatedToday')}</small>
          <b>{counts.validatedToday}</b>
        </div>
        <div className="stD">
          <small>{t('statRejected')}</small>
          <b>{counts.rejected}</b>
        </div>
        <div className="stD g">
          <small>{t('statAvgDelay')}</small>
          <b>1,4</b>
          <span>h</span>
        </div>
      </div>
      <section className="cardD">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="segD2">
            <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>
              {t('tabPending', { count: counts.pending })}
            </button>
            <button className={tab === 'validated' ? 'on' : ''} onClick={() => setTab('validated')}>
              {t('tabValidated')}
            </button>
            <button className={tab === 'rejected' ? 'on' : ''} onClick={() => setTab('rejected')}>
              {t('tabRejected')}
            </button>
          </div>
          <input className="searchD" placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="tblWrapD">
          <table className="tblD plain">
            <thead>
              <tr>
                <th>{t('colDoctor')}</th>
                <th>{t('colEmail')}</th>
                <th>{t('colId')}</th>
                <th>{t('colLabNumber')}</th>
                <th>{t('colJustification')}</th>
                <th style={{ textAlign: 'right' }}>{t('colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => {
                const lab = d.labId as Lab;
                const email = typeof d.userId === 'object' ? d.userId.email : '';
                return (
                  <tr key={d._id}>
                    <td style={{ fontWeight: 700 }}>
                      Dr {d.firstName} {d.lastName}
                    </td>
                    <td>{email}</td>
                    <td>{d._id.slice(-6).toUpperCase()}</td>
                    <td style={{ fontWeight: 600, fontSize: 11 }}>{typeof lab === 'object' ? lab.name : d.licenceNumber}</td>
                    <td>
                      {d.justificationFileUrl ? (
                        <a href={d.justificationFileUrl} target="_blank" rel="noreferrer" style={{ color: '#a8441a', fontWeight: 600 }}>
                          {t('viewPdf')}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {d.validationStatus === 'pending' ? (
                        <>
                          <button className="bS2" onClick={() => reject(d._id)}>
                            {t('reject')}
                          </button>{' '}
                          <button className="bS2 d" onClick={() => validate(d._id)}>
                            {t('validate')}
                          </button>
                        </>
                      ) : (
                        <span className={`bd ${d.validationStatus === 'validated' ? 'on' : 'sus'}`}>
                          {d.validationStatus === 'validated' ? t('validate') : t('reject')}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {doctors.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    {t('noPending')}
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
