'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { api } from '@/lib/apiClient';
import { formatDate, formatDateTime } from '@/lib/dateUtils';
import { downloadCsv } from '@/lib/csv';
import type { Complaint, PatientProfile } from '@/lib/types';

type Tab = 'all' | 'open' | 'prog' | 'done';

export default function AdminComplaintsPage() {
  const t = useTranslations('adminComplaints');
  const locale = useLocale();

  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [response, setResponse] = useState('');

  function refresh() {
    api.get<Complaint[]>('/complaints', { status: tab }).then((list) => {
      setComplaints(list);
      if (!selectedId && list[0]) setSelectedId(list[0]._id);
    }).catch(() => {});
  }

  useEffect(refresh, [tab]);
  useEffect(() => {
    api.get<Complaint[]>('/complaints', { status: 'all' }).then(setAllComplaints).catch(() => {});
  }, []);

  const filtered = complaints.filter((c) => {
    const p = c.patientId as PatientProfile;
    const name = typeof p === 'object' ? `${p.firstName} ${p.lastName}` : '';
    return `${c.number} ${name} ${c.motif}`.toLowerCase().includes(search.toLowerCase());
  });

  const selected = complaints.find((c) => c._id === selectedId) ?? allComplaints.find((c) => c._id === selectedId);

  const now = new Date();
  const stats = useMemo(
    () => ({
      open: allComplaints.filter((c) => c.status === 'open').length,
      inProgress: allComplaints.filter((c) => c.status === 'prog').length,
      resolvedMonth: allComplaints.filter(
        (c) => c.status === 'done' && c.resolvedAt && new Date(c.resolvedAt).getMonth() === now.getMonth(),
      ).length,
    }),
    [allComplaints],
  );

  async function markResolved(id: string) {
    await api.patch(`/complaints/${id}/resolve`);
    refresh();
    api.get<Complaint[]>('/complaints', { status: 'all' }).then(setAllComplaints).catch(() => {});
  }

  async function respond(id: string) {
    if (!response) return;
    await api.patch(`/complaints/${id}/respond`, { adminResponse: response });
    setResponse('');
    refresh();
  }

  const priorityLabel: Record<string, string> = {
    hi: t('priorityHigh'),
    mid: t('priorityMedium'),
    lo: t('priorityLow'),
  };
  const statusLabel: Record<string, string> = {
    open: t('statusOpen'),
    prog: t('statusInProgress'),
    done: t('statusResolved'),
  };

  function handleExport() {
    downloadCsv(
      `reclamations_${tab}`,
      filtered.map((c) => {
        const p = c.patientId as PatientProfile;
        return {
          numero: c.number,
          patient: typeof p === 'object' ? `${p.firstName} ${p.lastName}` : '',
          objet: c.motif,
          priorite: priorityLabel[c.priority],
          statut: statusLabel[c.status],
          date: formatDate(c.createdAt, locale),
        };
      }),
    );
  }

  return (
    <>
      <div className="headD">
        <div>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <button className="btnD" onClick={handleExport} disabled={filtered.length === 0}>
          {t('export')}
        </button>
      </div>
      <div className="statsD">
        <div className="stD">
          <small>{t('statOpen')}</small>
          <b>{stats.open}</b>
        </div>
        <div className="stD">
          <small>{t('statInProgress')}</small>
          <b>{stats.inProgress}</b>
        </div>
        <div className="stD">
          <small>{t('statResolvedMonth')}</small>
          <b>{stats.resolvedMonth}</b>
        </div>
        <div className="stD g">
          <small>{t('statAvgResponse')}</small>
          <b>1,8</b>
          <span>jour</span>
        </div>
      </div>
      <div className="gridD">
        <section className="cardD">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="segD2">
              <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>
                {t('tabAll', { count: allComplaints.length })}
              </button>
              <button className={tab === 'open' ? 'on' : ''} onClick={() => setTab('open')}>
                {t('tabOpen')}
              </button>
              <button className={tab === 'prog' ? 'on' : ''} onClick={() => setTab('prog')}>
                {t('tabInProgress')}
              </button>
              <button className={tab === 'done' ? 'on' : ''} onClick={() => setTab('done')}>
                {t('tabResolved')}
              </button>
            </div>
            <input className="searchD" placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="tblWrapD">
            <table className="tblD">
              <thead>
                <tr>
                  <th>{t('colNumber')}</th>
                  <th>{t('colPatient')}</th>
                  <th>{t('colSubject')}</th>
                  <th>{t('colPriority')}</th>
                  <th>{t('colStatus')}</th>
                  <th>{t('colDate')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const p = c.patientId as PatientProfile;
                  return (
                    <tr key={c._id} className={selectedId === c._id ? 'sel' : ''} onClick={() => setSelectedId(c._id)}>
                      <td>{c.number}</td>
                      <td>{typeof p === 'object' ? `${p.firstName} ${p.lastName}` : ''}</td>
                      <td>{c.motif}</td>
                      <td>
                        <span className={`bd ${c.priority}`}>{priorityLabel[c.priority]}</span>
                      </td>
                      <td>
                        <span className={`bd ${c.status}`}>{statusLabel[c.status]}</span>
                      </td>
                      <td>{formatDate(c.createdAt, locale)}</td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ fontWeight: 400, color: '#6b6d5a' }}>
                      —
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
                {t('colNumber')} {selected.number}
              </h3>
              <div className="who">
                <i>
                  {typeof selected.patientId === 'object'
                    ? `${(selected.patientId as PatientProfile).firstName[0]}${(selected.patientId as PatientProfile).lastName[0]}`.toUpperCase()
                    : '—'}
                </i>
                <div>
                  <b>
                    {typeof selected.patientId === 'object'
                      ? `${(selected.patientId as PatientProfile).firstName} ${(selected.patientId as PatientProfile).lastName}`
                      : ''}
                  </b>
                  <small>{formatDateTime(selected.createdAt, locale)}</small>
                </div>
              </div>
              <h4>{t('subject')}</h4>
              <div style={{ fontSize: 12 }}>{selected.motif}</div>
              <h4 style={{ marginTop: 22 }}>{t('patientMessage')}</h4>
              <div className="msg">{selected.message}</div>
              <h4 style={{ marginTop: 22 }}>{t('yourResponse')}</h4>
              <textarea
                rows={2}
                placeholder={t('responsePlaceholder')}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />
              {selected.adminResponse && (
                <p style={{ fontSize: 12, color: '#6b6d5a', marginTop: 8 }}>{selected.adminResponse}</p>
              )}
              <div className="btns">
                <button className="btnD" onClick={() => markResolved(selected._id)}>
                  {t('markResolved')}
                </button>
                <button className="btnD pri" onClick={() => respond(selected._id)}>
                  {t('respond')}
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
