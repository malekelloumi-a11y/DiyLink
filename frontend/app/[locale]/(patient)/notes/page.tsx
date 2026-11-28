'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { api, ApiError } from '@/lib/apiClient';
import { formatDate } from '@/lib/dateUtils';
import type { DoctorProfile, Note, PatientProfile } from '@/lib/types';

type Filter = 'all' | 'glycemie' | 'hba1c';

export default function NotesPage() {
  const t = useTranslations('notes');
  const tc = useTranslations('common');
  const tMsg = useTranslations('complaints');
  const locale = useLocale();

  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Note[]>('/notes/me').then(setNotes).catch(() => {});
    api.get<PatientProfile>('/patients/me').then((p) => {
      if (p.referringDoctorId && typeof p.referringDoctorId === 'object') {
        setDoctor(p.referringDoctorId);
      }
    }).catch(() => {});
  }, []);

  const filtered = notes.filter((n) => filter === 'all' || n.subject === filter);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSending(true);
    try {
      await api.post('/messages', { body: message });
      setMessage('');
      setNotice(t('messageSent'));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="pageH">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div className="cols">
        <div className="col">
          <div className="filters" role="group">
            <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
              {t('filterAll', { count: notes.length })}
            </button>
            <button className={filter === 'glycemie' ? 'on' : ''} onClick={() => setFilter('glycemie')}>
              {t('filterGlycemia')}
            </button>
            <button className={filter === 'hba1c' ? 'on' : ''} onClick={() => setFilter('hba1c')}>
              {t('filterHba1c')}
            </button>
          </div>

          {filtered.map((note, i) => {
            const doc = note.doctorId as DoctorProfile;
            const name = typeof doc === 'object' ? `Dr ${doc.firstName} ${doc.lastName}` : '';
            const initials = typeof doc === 'object' ? `${doc.firstName[0]}${doc.lastName[0]}`.toUpperCase() : '—';
            return (
              <article className="cardB" style={{ gap: 14 }} key={note._id}>
                <div className="person">
                  <span className="ini">{initials}</span>
                  <div className="grow">
                    <b>{name}</b>
                    <small>{formatDate(note.createdAt, locale)}</small>
                  </div>
                  {i === 0 && <span className="tag g">{t('new')}</span>}
                </div>
                <p className="noteTxt">{note.message}</p>
              </article>
            );
          })}
          {filtered.length === 0 && <p className="muted">{t('noNotes')}</p>}
        </div>
        <div className="colR">
          <section className="cardB">
            <h2>{t('myDoctor')}</h2>
            <div className="person">
              <span className="ini lg">
                {doctor ? `${doctor.firstName[0]}${doctor.lastName[0]}`.toUpperCase() : '—'}
              </span>
              <div>
                <b>{doctor ? `Dr ${doctor.firstName} ${doctor.lastName}` : '—'}</b>
              </div>
            </div>
          </section>
          <section className="cardB">
            <h2>{t('writeToDoctor')}</h2>
            <form onSubmit={handleSend}>
              <div className="fld">
                <label htmlFor="msgDoc">{tMsg('message')}</label>
                <textarea
                  id="msgDoc"
                  rows={4}
                  placeholder={t('messagePlaceholder')}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>
              {notice && <div className="formAlert ok" style={{ marginTop: 10 }}>{notice}</div>}
              {error && <div className="formAlert" style={{ marginTop: 10 }}>{error}</div>}
              <button className="btnB pri full" style={{ marginTop: 12 }} disabled={sending}>
                {t('sendMessage')}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
