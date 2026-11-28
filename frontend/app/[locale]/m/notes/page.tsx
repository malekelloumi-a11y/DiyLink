'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { api, ApiError } from '@/lib/apiClient';
import { formatDate, formatDateTime } from '@/lib/dateUtils';
import type { Appointment, MessageItem, Note, NoteSubject, PatientProfile, Result } from '@/lib/types';

interface PatientOverview {
  patient: PatientProfile;
  lastResult: Result | null;
  status: 'ok' | 'ctrl' | 'new';
}

const SUBJECTS: { key: NoteSubject; labelKey: 'subjectGlycemia' | 'subjectHba1c' | 'subjectFood' | 'subjectReminder' }[] = [
  { key: 'glycemie', labelKey: 'subjectGlycemia' },
  { key: 'hba1c', labelKey: 'subjectHba1c' },
  { key: 'alimentation', labelKey: 'subjectFood' },
  { key: 'rappel', labelKey: 'subjectReminder' },
];

const TEMPLATES = [
  { key: 'templateDecreasing', text: 'Vos valeurs sont en baisse, continuez vos efforts.' },
  { key: 'templateControl', text: 'Merci de refaire un contrôle dans 3 semaines.' },
  { key: 'templateFasting', text: "Rappel : restez à jeun 8 h avant le prélèvement (l'eau est autorisée)." },
  { key: 'templateDoctor', text: "Je vous conseille d'en parler à votre médecin traitant." },
] as const;

export default function DoctorNotesPage() {
  const t = useTranslations('doctorNotes');
  const tc = useTranslations('common');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');

  const [patients, setPatients] = useState<PatientOverview[]>([]);
  const [listFilter, setListFilter] = useState<'all' | 'ctrl'>('all');
  const [search, setSearch] = useState('');
  const [patientId, setPatientId] = useState('');
  const [subject, setSubject] = useState<NoteSubject>('glycemie');
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<Note[]>([]);
  const [patientMessages, setPatientMessages] = useState<MessageItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<PatientOverview[]>('/doctor/patients').then((list) => {
      setPatients(list);
      if (preselectedPatientId && list.some((p) => p.patient._id === preselectedPatientId)) {
        setPatientId(preselectedPatientId);
      } else if (list[0]) {
        setPatientId(list[0].patient._id);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!patientId) return;
    api.get<Note[]>('/notes', { patientId }).then(setHistory).catch(() => {});
    api.get<{ patient: PatientProfile; messages: MessageItem[] }>(`/messages/thread/${patientId}`)
      .then((res) => setPatientMessages(res.messages))
      .catch(() => setPatientMessages([]));
  }, [patientId]);

  const filtered = patients.filter((p) => {
    const matchesFilter = listFilter === 'all' || p.status === 'ctrl';
    const name = `${p.patient.firstName} ${p.patient.lastName}`.toLowerCase();
    return matchesFilter && name.includes(search.toLowerCase());
  });

  const selected = patients.find((p) => p.patient._id === patientId);
  const lastPatientMessage = patientMessages.filter((m) => m.senderRole === 'patient').slice(-1)[0];

  async function handleSend(status: 'draft' | 'sent') {
    if (!patientId || !message) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/notes', { patientId, subject, message });
      setMessage('');
      setNotice(t('noteSent'));
      api.get<Note[]>('/notes', { patientId }).then(setHistory).catch(() => {});
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(body: string) {
    if (!body) return;
    await api.post('/messages', { patientId, body });
    api
      .get<{ patient: PatientProfile; messages: MessageItem[] }>(`/messages/thread/${patientId}`)
      .then((res) => setPatientMessages(res.messages));
  }

  return (
    <>
      <div className="headC">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '330px minmax(0,1fr) 290px', gap: 18, alignItems: 'start' }}>
        <section className="cardC" style={{ padding: 16 }}>
          <label className="searchC">
            <Icon name="search" />
            <input placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <div className="segC" style={{ margin: '12px 0 10px' }}>
            <button className={listFilter === 'all' ? 'on' : ''} onClick={() => setListFilter('all')}>
              {t('tabAll', { count: patients.length })}
            </button>
            <button className={listFilter === 'ctrl' ? 'on' : ''} onClick={() => setListFilter('ctrl')}>
              {t('tabToReview', { count: patients.filter((p) => p.status === 'ctrl').length })}
            </button>
          </div>
          <div>
            {filtered.map((p) => (
              <div
                key={p.patient._id}
                className={`pRow ${patientId === p.patient._id ? 'on' : ''}`}
                onClick={() => setPatientId(p.patient._id)}
              >
                <span className={`avC ${patientId === p.patient._id ? '' : 'p'}`}>
                  {`${p.patient.firstName[0]}${p.patient.lastName[0]}`.toUpperCase()}
                </span>
                <div className="t">
                  <b>
                    {p.patient.firstName} {p.patient.lastName}
                  </b>
                  <small>
                    {p.patient.patientCode} · {p.patient.diabetesType === 'type1' ? 'Type 1' : 'Type 2'}
                  </small>
                </div>
                {p.status === 'ctrl' && <span className="dot" />}
              </div>
            ))}
          </div>
        </section>

        <div className="colC">
          <section className="cardC" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h3>
                {t('newNoteFor', { name: selected ? `${selected.patient.firstName} ${selected.patient.lastName}` : '' })}
              </h3>
              {selected?.lastResult && (
                <span className="st ok">{t('lastValue', { value: `${selected.lastResult.value} ${selected.lastResult.unit}` })}</span>
              )}
            </div>
            <span className="lblC">{t('subject')}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SUBJECTS.map((s) => (
                <button key={s.key} className={`chipC ${subject === s.key ? 'on' : ''}`} onClick={() => setSubject(s.key)}>
                  {t(s.labelKey)}
                </button>
              ))}
            </div>
            <span className="lblC">{t('quickTemplates')}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {TEMPLATES.map((tpl) => (
                <button key={tpl.key} className="tpl" onClick={() => setMessage((m) => (m ? `${m.trim()} ${tpl.text}` : tpl.text))}>
                  {t(tpl.key)}
                </button>
              ))}
            </div>
            <label className="lblC" htmlFor="noteMsg">{t('messageLabel')}</label>
            <textarea
              id="noteMsg"
              className="inC"
              rows={4}
              maxLength={500}
              placeholder={t('messagePlaceholder')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
              <span style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: '#5e6250', flex: 1 }}>
                <Icon name="lock" />
                <span>{t('visibleOnlyBy', { count: message.length })}</span>
              </span>
              <button className="btnC" disabled={submitting} onClick={() => handleSend('draft')}>
                {t('draftCta')}
              </button>
              <button className="btnC pri" disabled={submitting || !message} onClick={() => handleSend('sent')}>
                <Icon name="send" />
                {t('sendNote')}
              </button>
            </div>
            {notice && <div className="okBanner">{notice}</div>}
            {error && <div className="okBanner bad">{error}</div>}
          </section>
          <section className="cardC" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3>{t('historyTitle')}</h3>
              <span style={{ fontSize: 12, color: '#5e6250' }}>{t('notesSentCount', { count: history.length })}</span>
            </div>
            <div className="colC" style={{ gap: 12 }}>
              {history.map((n) => (
                <div className="hNote" key={n._id}>
                  <div className="top">
                    <span className="avC p">DR</span>
                    <div className="t" style={{ display: 'block' }}>
                      <b>{formatDate(n.createdAt, locale)}</b>
                    </div>
                    <span className="st n">{t(SUBJECTS.find((s) => s.key === n.subject)?.labelKey ?? 'subjectGlycemia')}</span>
                  </div>
                  <p>{n.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="colC">
          {selected && (
            <section className="cardC">
              <h3>{t('patientCard')}</h3>
              <div className="who" style={{ margin: '14px 0 6px' }}>
                <span className="avC lg">{`${selected.patient.firstName[0]}${selected.patient.lastName[0]}`.toUpperCase()}</span>
                <div>
                  <b style={{ fontSize: 14 }}>
                    {selected.patient.firstName} {selected.patient.lastName}
                  </b>
                  <small>{selected.patient.patientCode}</small>
                </div>
              </div>
              <div className="kv">
                <span>{t('lastGlycemia')}</span>
                <b>{selected.lastResult ? `${selected.lastResult.value} ${selected.lastResult.unit}` : '—'}</b>
              </div>
            </section>
          )}
          <section className="cardC">
            <h3>{t('patientMessage')}</h3>
            {lastPatientMessage ? (
              <>
                <div style={{ background: '#f6f7ee', border: '1px solid #eceee2', borderRadius: 12, padding: '14px 16px', marginTop: 14 }}>
                  <div className="who">
                    <span className="avC">
                      {selected ? `${selected.patient.firstName[0]}${selected.patient.lastName[0]}`.toUpperCase() : '—'}
                    </span>
                    <div>
                      <b>{selected ? `${selected.patient.firstName} ${selected.patient.lastName}` : ''}</b>
                      <small>{formatDateTime(lastPatientMessage.createdAt, locale)}</small>
                    </div>
                  </div>
                  <p style={{ margin: '10px 0 0', fontSize: 12.5, lineHeight: '19.4px' }}>{lastPatientMessage.body}</p>
                </div>
                <button
                  className="btnC"
                  style={{ width: '100%', marginTop: 12 }}
                  onClick={() => {
                    const reply = window.prompt(t('reply'));
                    if (reply) handleReply(reply);
                  }}
                >
                  {t('reply')}
                </button>
              </>
            ) : (
              <p style={{ color: '#5e6250', marginTop: 12, fontSize: 13 }}>—</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
