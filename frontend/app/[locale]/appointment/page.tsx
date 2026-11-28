'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { api, uploadFile, ApiError } from '@/lib/apiClient';
import type { AnalysisType, Appointment, Lab } from '@/lib/types';
import { MORNING_SLOTS as MORNING, AFTERNOON_SLOTS as AFTERNOON, weekdayFormatter, buildWeek, toIsoDate } from '@/lib/dateUtils';

export default function AppointmentPage() {
  const t = useTranslations('appointment');
  const tc = useTranslations('common');
  const locale = useLocale();
  const weekdayFmt = useMemo(() => weekdayFormatter(locale), [locale]);

  const [labs, setLabs] = useState<Lab[]>([]);
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);

  const [analysisTypeId, setAnalysisTypeId] = useState('');
  const [labId, setLabId] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [prescriberName, setPrescriberName] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const week = useMemo(() => buildWeek(weekOffset), [weekOffset]);
  const selectedType = analysisTypes.find((a) => a._id === analysisTypeId);
  const selectedLab = labs.find((l) => l._id === labId);
  const afternoonDisabled = Boolean(selectedType && (selectedType.fastingHours >= 12 || selectedType.durationMinutes >= 120));

  useEffect(() => {
    api.get<Lab[]>('/labs').then(setLabs).catch(() => {});
    api.get<AnalysisType[]>('/analysis-types').then((types) => {
      setAnalysisTypes(types);
      if (types[0]) setAnalysisTypeId(types[0]._id);
    }).catch(() => {});
    refreshAppointments();
    if (!date) setDate(toIsoDate(new Date()));
  }, []);

  function refreshAppointments() {
    api.get<Appointment[]>('/appointments/me').then(setMyAppointments).catch(() => {});
  }

  async function handleSubmit() {
    setError(null);
    if (!labId || !analysisTypeId || !date || !time) {
      setError(tc('error'));
      return;
    }
    setSubmitting(true);
    try {
      let prescriptionFileUrl: string | undefined;
      if (prescriptionFile) {
        const uploaded = await uploadFile(prescriptionFile);
        prescriptionFileUrl = uploaded.url;
      }
      await api.post('/appointments', {
        labId,
        analysisTypeId,
        requestedDate: date,
        requestedTime: time,
        prescriberName: prescriberName || undefined,
        prescriptionFileUrl,
      });
      setSuccess(true);
      refreshAppointments();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelAppointment(id: string) {
    await api.patch(`/appointments/${id}/cancel`);
    refreshAppointments();
  }

  const statusLabel: Record<string, string> = {
    pending: t('statusPending'),
    confirmed: t('statusConfirmed'),
    refused: t('statusRefused'),
    postponed: t('statusPostponed'),
    cancelled: t('statusCancelled'),
  };

  return (
    <div className="contentA" style={{ paddingTop: 28, paddingBottom: 32, gap: 20, flex: 1 }}>
      <div className="rdvHead">
        <div>
          <span className="pill">{t('pill')}</span>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
      </div>

      {success ? (
        <div className="cardA" style={{ padding: 32, textAlign: 'center' }}>
          <h2 className="h2A">{t('successTitle')}</h2>
          <p style={{ color: 'var(--muted)', marginTop: 10 }}>{t('successText')}</p>
          <button className="btnNext" style={{ marginTop: 20 }} onClick={() => setSuccess(false)}>
            {tc('continue')}
          </button>
        </div>
      ) : (
        <div className="rdvGrid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <section className="cardA labsCard">
              <div className="cardHead">
                <h3>{t('analysisLabel')}</h3>
              </div>
              <select
                className="fieldA"
                style={{ marginTop: 12 }}
                value={analysisTypeId}
                onChange={(e) => setAnalysisTypeId(e.target.value)}
              >
                {analysisTypes.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <div className="cardHead" style={{ marginTop: 20 }}>
                <h3>{t('labTitle')}</h3>
                <span>{t('labSubtitle', { count: labs.length })}</span>
              </div>
              <div className="labOpts" role="radiogroup" aria-label={t('labTitle')}>
                {labs.map((lab) => {
                  const full = lab.status === 'off';
                  return (
                    <button
                      type="button"
                      key={lab._id}
                      className={`labOpt ${labId === lab._id ? 'on' : ''} ${full ? 'full' : ''}`}
                      disabled={full}
                      role="radio"
                      aria-checked={labId === lab._id}
                      onClick={() => setLabId(lab._id)}
                    >
                      <span className="radio" />
                      <span>
                        <strong>{lab.name}</strong>
                        <small>{lab.address}</small>
                        <span className={`badge ${full ? 'o' : ''}`}>
                          {full ? t('full') : `${t('open')} · ${lab.openingHours}`}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="cardA dtCard">
              <div className="cardHead">
                <h3>{t('dateTitle')}</h3>
              </div>
              <div className="days">
                <button type="button" className="arrow" onClick={() => setWeekOffset((w) => w - 1)} aria-label={tc('previous')}>
                  <Icon name="left" />
                </button>
                {week.map((d) => {
                  const iso = toIsoDate(d);
                  return (
                    <button
                      type="button"
                      key={iso}
                      className={`day ${date === iso ? 'on' : ''}`}
                      onClick={() => setDate(iso)}
                    >
                      <small>{weekdayFmt.format(d)}</small>
                      <b>{d.getDate()}</b>
                    </button>
                  );
                })}
                <button type="button" className="arrow" onClick={() => setWeekOffset((w) => w + 1)} aria-label={tc('next')}>
                  <Icon name="right" />
                </button>
              </div>

              {afternoonDisabled && (
                <div className="warn">
                  <Icon name="alert" />
                  {t('fastingWarning')}
                </div>
              )}

              <div className="slotLbl">{t('morning')}</div>
              <div className="slots">
                {MORNING.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    className={`slot ${time === slot ? 'on' : ''}`}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <div className="slotLbl">{t('afternoon')}</div>
              <div className="slots">
                {AFTERNOON.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    className={`slot ${time === slot ? 'on' : ''}`}
                    disabled={afternoonDisabled}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              <label className="lbl" htmlFor="prescriber">
                {t('prescriberLabel')}
              </label>
              <input
                id="prescriber"
                className="fieldA"
                value={prescriberName}
                onChange={(e) => setPrescriberName(e.target.value)}
              />
              <label className="lbl" htmlFor="prescription">
                {t('prescriptionLabel')}
              </label>
              <input
                id="prescription"
                className="fieldA"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ paddingTop: 12 }}
                onChange={(e) => setPrescriptionFile(e.target.files?.[0] ?? null)}
              />
            </section>

            {error && <div className="formAlert">{error}</div>}
          </div>

          <aside className="summary" aria-label={t('summaryTitle')}>
            <div className="h">
              <b>{t('summaryTitle')}</b>
              {selectedType && selectedType.fastingHours > 0 && (
                <span>{`${t('fastingCheck', { hours: selectedType.fastingHours })}`}</span>
              )}
            </div>
            <div className="recap">
              <div className="full">
                <b>{t('chooseAnalysis')}</b>
                <span>{selectedType?.name ?? t('chooseAnalysis')}</span>
              </div>
              <div>
                <b>{t('prescriberLabel')}</b>
                <span>{prescriberName || '—'}</span>
              </div>
              <div>
                <b>{t('prescriptionLabel')}</b>
                <span>{prescriptionFile ? t('prescriptionAdded') : t('prescriptionMissing')}</span>
              </div>
            </div>
            <div className="before">{t('beforeYouCome')}</div>
            {selectedType && selectedType.fastingHours > 0 && (
              <div className="chk">
                <i>
                  <Icon name="check" />
                </i>
                {t('fastingCheck', { hours: selectedType.fastingHours })}
              </div>
            )}
            <div className="chk">
              <i>
                <Icon name="check" />
              </i>
              {t('idCheck')}
            </div>
            {selectedType && selectedType.durationMinutes >= 60 && (
              <div className="chk">
                <i className="off" />
                {t('durationCheck', { minutes: selectedType.durationMinutes })}
              </div>
            )}
            <div className="sumFields">
              <div>
                <b>{t('schedule')}</b>
                <span>{date && time ? `${date} · ${time}` : '—'}</span>
              </div>
              <div>
                <b>{t('place')}</b>
                <span>{selectedLab?.name ?? '—'}</span>
              </div>
            </div>
            <div className="sumBtns">
              <button type="button" className="go" disabled={submitting} onClick={handleSubmit}>
                {t('confirmCta')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {myAppointments.length > 0 && (
        <section className="cardA" style={{ padding: 20 }}>
          <h3 style={{ color: 'var(--olive)', margin: 0 }}>{t('myAppointments')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
            {myAppointments.map((apt) => {
              const lab = typeof apt.labId === 'object' ? apt.labId : null;
              const type = typeof apt.analysisTypeId === 'object' ? apt.analysisTypeId : null;
              return (
                <div
                  key={apt._id}
                  className="cardA"
                  style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div>
                    <strong>{type?.name ?? '—'}</strong>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {lab?.name} · {apt.confirmedDate ?? apt.requestedDate} {apt.confirmedTime ?? apt.requestedTime ?? ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="chip">{statusLabel[apt.status]}</span>
                    {apt.status === 'pending' && (
                      <button type="button" className="btnBack" onClick={() => cancelAppointment(apt._id)}>
                        {t('cancelCta')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
