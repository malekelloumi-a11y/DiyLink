'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/lib/apiClient';
import { downloadCsv } from '@/lib/csv';
import type { DoctorProfile, Lab } from '@/lib/types';

interface AdminPatientRow {
  _id: string;
  firstName: string;
  lastName: string;
  patientCode: string;
  diabetesType?: 'type1' | 'type2' | null;
  phone?: string;
  labId?: Lab;
  referringDoctorId?: DoctorProfile;
  userId?: { email: string; status: string };
}

type Filter = 'all' | 'active';

export default function AdminPatientsPage() {
  const t = useTranslations('adminPatients');

  const [patients, setPatients] = useState<AdminPatientRow[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function refresh() {
    api.get<AdminPatientRow[]>('/admin/patients', { status: filter === 'active' ? 'active' : 'all', search }).then((list) => {
      setPatients(list);
      if (!selectedId && list[0]) setSelectedId(list[0]._id);
    }).catch(() => {});
  }

  useEffect(refresh, [filter, search]);

  async function toggle(row: AdminPatientRow) {
    const action = row.userId?.status === 'suspended' ? 'reactivate' : 'suspend';
    await api.patch(`/admin/patients/${row._id}/${action}`);
    refresh();
  }

  function handleExport() {
    downloadCsv(
      'comptes_patients',
      patients.map((p) => ({
        patient: `${p.firstName} ${p.lastName}`,
        id: p.patientCode,
        email: p.userId?.email ?? '',
        diabete: p.diabetesType === 'type1' ? 'Type 1' : 'Type 2',
        laboratoire: p.labId?.name ?? '',
        medecin_referent: p.referringDoctorId ? `Dr ${p.referringDoctorId.firstName} ${p.referringDoctorId.lastName}` : '',
        statut: p.userId?.status ?? '',
      })),
    );
  }

  const statusBadge = (status?: string) => {
    if (status === 'suspended') return { cls: 'sus', label: t('statusSuspended') };
    if (status === 'pending') return { cls: 'mid', label: t('statusPending') };
    return { cls: 'on', label: t('statusActive') };
  };

  const selected = patients.find((p) => p._id === selectedId);

  return (
    <>
      <div className="headD">
        <div>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <input className="searchD big" placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 11 }}>
        <div className="stD">
          <small>{t('statTotal')}</small>
          <b>{patients.length}</b>
        </div>
        <div className="stD g">
          <small>{t('statActive')}</small>
          <b>{patients.filter((p) => p.userId?.status === 'active').length}</b>
        </div>
      </div>
      <div className="gridD">
        <section className="cardD">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="segD2">
              <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
                {t('filterAll')}
              </button>
              <button className={filter === 'active' ? 'on' : ''} onClick={() => setFilter('active')}>
                {t('filterActive')}
              </button>
            </div>
            <button className="btnD" onClick={handleExport} disabled={patients.length === 0}>
              {t('export')}
            </button>
          </div>
          <div className="tblWrapD">
            <table className="tblD plain">
              <thead>
                <tr>
                  <th>{t('colPatient')}</th>
                  <th>{t('colId')}</th>
                  <th>{t('colDiabetesType')}</th>
                  <th>{t('colLab')}</th>
                  <th>{t('colReferringDoctor')}</th>
                  <th>{t('colStatus')}</th>
                  <th style={{ textAlign: 'right' }}>{t('colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => {
                  const badge = statusBadge(p.userId?.status);
                  return (
                    <tr key={p._id} className={selectedId === p._id ? 'sel' : ''} onClick={() => setSelectedId(p._id)}>
                      <td>
                        <div className="whoD">
                          <span className="avD">{`${p.firstName[0]}${p.lastName[0]}`.toUpperCase()}</span>
                          <div>
                            <b>
                              {p.firstName} {p.lastName}
                            </b>
                            <small>{p.userId?.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{p.patientCode}</td>
                      <td>{p.diabetesType === 'type1' ? 'Type 1' : 'Type 2'}</td>
                      <td style={{ fontWeight: 700 }}>{p.labId?.name ?? '—'}</td>
                      <td>{p.referringDoctorId ? `Dr ${p.referringDoctorId.firstName} ${p.referringDoctorId.lastName}` : '—'}</td>
                      <td>
                        <span className={`bd ${badge.cls}`}>{badge.label}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button className="bS2" onClick={(e) => { e.stopPropagation(); setSelectedId(p._id); }}>
                            {t('view')}
                          </button>
                          <button
                            className={`bS2 ${p.userId?.status === 'suspended' ? '' : 'warn'}`}
                            onClick={(e) => { e.stopPropagation(); toggle(p); }}
                          >
                            {p.userId?.status === 'suspended' ? t('reactivate') : t('suspend')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {patients.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty">
                      {t('noPatients')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cardD det">
          {selected ? (
            <>
              <h3>
                {selected.firstName} {selected.lastName}
              </h3>
              <div className="who">
                <i>{`${selected.firstName[0]}${selected.lastName[0]}`.toUpperCase()}</i>
                <div>
                  <b>{selected.patientCode}</b>
                  <small>{selected.userId?.email}</small>
                </div>
              </div>
              <h4>{t('colDiabetesType')}</h4>
              <div style={{ fontSize: 12 }}>{selected.diabetesType === 'type1' ? 'Type 1' : 'Type 2'}</div>
              <h4 style={{ marginTop: 16 }}>{t('colLab')}</h4>
              <div style={{ fontSize: 12 }}>{selected.labId?.name ?? '—'}</div>
              <h4 style={{ marginTop: 16 }}>{t('colReferringDoctor')}</h4>
              <div style={{ fontSize: 12 }}>
                {selected.referringDoctorId ? `Dr ${selected.referringDoctorId.firstName} ${selected.referringDoctorId.lastName}` : '—'}
              </div>
              <h4 style={{ marginTop: 16 }}>{t('colStatus')}</h4>
              <div style={{ fontSize: 12 }}>
                <span className={`bd ${statusBadge(selected.userId?.status).cls}`}>{statusBadge(selected.userId?.status).label}</span>
              </div>
              <div className="btns">
                <button className="btnD" onClick={() => toggle(selected)}>
                  {selected.userId?.status === 'suspended' ? t('reactivate') : t('suspend')}
                </button>
              </div>
            </>
          ) : (
            <p className="empty">—</p>
          )}
        </section>
      </div>
    </>
  );
}
