'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { api, ApiError } from '@/lib/apiClient';
import { MORNING_SLOTS, AFTERNOON_SLOTS, weekdayFormatter, buildWeek, toIsoDate } from '@/lib/dateUtils';
import type { AnalysisType, Appointment, PatientProfile } from '@/lib/types';

type Tab = 'pending' | 'confirmed' | 'refused';

export default function DoctorAppointmentsPage() {
  const t = useTranslations('doctorAppointments');
  const tc = useTranslations('common');
  const tApt = useTranslations('appointment');
  const locale = useLocale();
  const weekdayFmt = useMemo(() => weekdayFormatter(locale), [locale]);

  const [tab, setTab] = useState<Tab>('pending');
  const [search, setSearch] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({ pending: 0, confirmedToday: 0, postponed: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [weekOffset, setWeekOffset] = useState(0);
  const [date, setDate] = useState(toIsoDate(new Date()));
  const [time, setTime] = useState('');
  const [messageToPatient, setMessageToPatient] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const week = useMemo(() => buildWeek(weekOffset), [weekOffset]);

  function refresh() {
    api.get<Appointment[]>('/appointments', { status: tab }).then((list) => {
      setAppointments(list);
      if (list[0]) setSelectedId(list[0]._id);
    }).catch(() => {});
  }

  useEffect(refresh, [tab]);
  useEffect(() => {
    api.get<{ pending: number; confirmedToday: number; postponed: number }>('/doctor/dashboard')
      .then(setStats)
      .catch(() => {});
  }, []);

  const filtered = appointments.filter((apt) => {
    const p = apt.patientId as PatientProfile;
    const name = typeof p === 'object' ? `${p.firstName} ${p.lastName}` : '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  const statusLabel: Record<string, string> = {
    pending: tApt('statusPending'),
    confirmed: tApt('statusConfirmed'),
    refused: tApt('statusRefused'),
    postponed: tApt('statusPostponed'),
    cancelled: tApt('statusCancelled'),
  };

  const selected = appointments.find((a) => a._id === selectedId);
  const selectedType = selected ? (selected.analysisTypeId as AnalysisType) : null;
  const afternoonDisabled = Boolean(
    selectedType && typeof selectedType === 'object' && (selectedType.fastingHours >= 12 || selectedType.durationMinutes >= 120),
  );

  async function respond(action: 'confirm' | 'refuse') {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.patch(`/appointments/${selected._id}/respond`, {
        action,
        confirmedDate: action === 'confirm' ? date : undefined,
        confirmedTime: action === 'confirm' ? time : undefined,
        messageToPatient: messageToPatient || undefined,
      });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="headC">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div className="statsC">
        <div className="stC">
          <small>{t('statPending')}</small>
          <b>{stats.pending}</b>
        </div>
        <div className="stC">
          <small>{t('statConfirmedToday')}</small>
          <b>{stats.confirmedToday}</b>
        </div>
        <div className="stC">
          <small>{t('statPostponed')}</small>
          <b>{stats.postponed}</b>
        </div>
        <div className="stC g">
          <small>{t('statAvgResponse')}</small>
          <b>1,2</b>
          <span>h</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 400px', gap: 18, alignItems: 'start' }}>
        <section className="cardC">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="segC">
              <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>
                {t('tabPending', { count: appointments.length })}
              </button>
              <button className={tab === 'confirmed' ? 'on' : ''} onClick={() => setTab('confirmed')}>
                {t('tabConfirmed')}
              </button>
              <button className={tab === 'refused' ? 'on' : ''} onClick={() => setTab('refused')}>
                {t('tabRefused')}
              </button>
            </div>
            <label className="searchC" style={{ width: 250 }}>
              <Icon name="search" />
              <input placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
          </div>
          <div className="tblWrap">
            <table className="tblC" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>{t('colPatient')}</th>
                  <th>{t('colAnalysis')}</th>
                  <th>{t('colDate')}</th>
                  <th>{t('colStatus')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt) => {
                  const p = apt.patientId as PatientProfile;
                  const type = apt.analysisTypeId as AnalysisType;
                  const initials = typeof p === 'object' ? `${p.firstName[0]}${p.lastName[0]}`.toUpperCase() : '—';
                  return (
                    <tr key={apt._id} className={selectedId === apt._id ? 'sel' : ''} onClick={() => setSelectedId(apt._id)}>
                      <td>
                        <div className="who">
                          <span className="avC">{initials}</span>
                          <div>
                            <b>{typeof p === 'object' ? `${p.firstName} ${p.lastName}` : ''}</b>
                            <small>{typeof p === 'object' ? p.patientCode : ''}</small>
                          </div>
                        </div>
                      </td>
                      <td>{typeof type === 'object' ? type.name : ''}</td>
                      <td>{apt.confirmedDate ?? apt.requestedDate}</td>
                      <td>
                        <span className={`st ${apt.status === 'pending' ? 'w' : apt.status === 'confirmed' ? 'ok' : 'n'}`}>
                          {statusLabel[apt.status]}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="bS d" onClick={(e) => { e.stopPropagation(); setSelectedId(apt._id); }}>
                          {t('respond')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: '#5e6250' }}>
                      {t('noRequests')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cardC">
          <h3>{t('selectedRequest')}</h3>
          {selected ? (
            <>
              <div className="who" style={{ marginTop: 16 }}>
                <span className="avC lg">
                  {typeof selected.patientId === 'object' ? `${(selected.patientId as PatientProfile).firstName[0]}${(selected.patientId as PatientProfile).lastName[0]}`.toUpperCase() : '—'}
                </span>
                <div>
                  <b style={{ fontSize: 14 }}>
                    {typeof selected.patientId === 'object'
                      ? `${(selected.patientId as PatientProfile).firstName} ${(selected.patientId as PatientProfile).lastName}`
                      : ''}
                  </b>
                  <small>
                    {typeof selected.patientId === 'object' ? (selected.patientId as PatientProfile).patientCode : ''} ·{' '}
                    {t('requestedOn', { date: selected.requestedDate })}
                  </small>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="kv">
                  <span>{t('analysis')}</span>
                  <b>{typeof selectedType === 'object' ? selectedType?.name : ''}</b>
                </div>
                <div className="kv">
                  <span>{t('prescriber')}</span>
                  <b>{selected.prescriberName || '—'}</b>
                </div>
                <div className="kv">
                  <span>{t('prescription')}</span>
                  <b style={{ color: '#a8441a' }}>{selected.prescriptionFileUrl ? 'PDF' : '—'}</b>
                </div>
                <div className="kv">
                  <span>{t('preparation')}</span>
                  <b>{selected.preparationInstructions}</b>
                </div>
              </div>

              {afternoonDisabled && (
                <div className="alertC" style={{ marginTop: 14 }}>
                  <Icon name="alert" />
                  {tApt('fastingWarning')}
                </div>
              )}

              <span className="lblC">{t('indicateAvailability')}</span>
              <div className="daysC">
                {week.map((d) => {
                  const iso = toIsoDate(d);
                  return (
                    <button key={iso} type="button" className={`dayC ${date === iso ? 'on' : ''}`} onClick={() => setDate(iso)}>
                      <small>{weekdayFmt.format(d)}</small>
                      <b>{d.getDate()}</b>
                    </button>
                  );
                })}
              </div>
              <div className="slotsC">
                {[...MORNING_SLOTS, ...(afternoonDisabled ? [] : AFTERNOON_SLOTS)].map((slot) => (
                  <button key={slot} type="button" className={`slotC ${time === slot ? 'on' : ''}`} onClick={() => setTime(slot)}>
                    {slot}
                  </button>
                ))}
              </div>

              <label className="lblC" htmlFor="docMsg">
                {t('messageToPatient')}
              </label>
              <textarea
                id="docMsg"
                className="inC"
                rows={2}
                placeholder={t('messagePlaceholder')}
                value={messageToPatient}
                onChange={(e) => setMessageToPatient(e.target.value)}
              />

              {error && <div className="formAlert" style={{ marginTop: 10 }}>{error}</div>}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10, marginTop: 14 }}>
                <button className="btnC" disabled={submitting} onClick={() => respond('refuse')}>
                  {t('refuse')}
                </button>
                <button className="btnC pri" disabled={submitting || !date || !time} onClick={() => respond('confirm')}>
                  <Icon name="check" />
                  {t('confirmSlot')}
                </button>
              </div>
            </>
          ) : (
            <p style={{ color: '#5e6250', marginTop: 16 }}>{t('noRequests')}</p>
          )}
        </section>
      </div>
    </>
  );
}
