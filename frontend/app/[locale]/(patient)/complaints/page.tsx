'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { api, uploadFile, ApiError } from '@/lib/apiClient';
import { formatDate } from '@/lib/dateUtils';
import type { Complaint } from '@/lib/types';

const MOTIFS = ['motifIncorrectResult', 'motifDelay', 'motifAppointment', 'motifOther'] as const;

export default function ComplaintsPage() {
  const t = useTranslations('complaints');
  const tc = useTranslations('common');
  const locale = useLocale();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [motif, setMotif] = useState('');
  const [relatedAnalysis, setRelatedAnalysis] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function refresh() {
    api.get<Complaint[]>('/complaints/me').then(setComplaints).catch(() => {});
  }

  useEffect(refresh, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      let attachmentUrl: string | undefined;
      if (file) {
        const uploaded = await uploadFile(file);
        attachmentUrl = uploaded.url;
      }
      await api.post('/complaints', { motif, relatedAnalysis, message, attachmentUrl });
      setMotif('');
      setRelatedAnalysis('');
      setMessage('');
      setFile(null);
      setNotice(t('submitted'));
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  const statusTag: Record<string, { cls: string; label: string }> = {
    open: { cls: 'p', label: t('statusOpen') },
    prog: { cls: 'p', label: t('statusInProgress') },
    done: { cls: 'g', label: t('statusResolved') },
  };

  return (
    <>
      <div className="pageH">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div className="cols" style={{ gridTemplateColumns: 'minmax(0,1fr) 480px' }}>
        <form className="cardB" onSubmit={handleSubmit}>
          <h2>{t('newComplaint')}</h2>
          <div className="fld">
            <label htmlFor="r1">{t('motif')}</label>
            <select id="r1" value={motif} onChange={(e) => setMotif(e.target.value)} required>
              <option value="">{t('motifPlaceholder')}</option>
              {MOTIFS.map((key) => (
                <option key={key} value={t(key)}>
                  {t(key)}
                </option>
              ))}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="r2">{t('relatedAnalysis')}</label>
            <input id="r2" value={relatedAnalysis} onChange={(e) => setRelatedAnalysis(e.target.value)} />
          </div>
          <div className="fld">
            <label htmlFor="r3">{t('message')}</label>
            <textarea
              id="r3"
              rows={5}
              placeholder={t('messagePlaceholder')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <div className="fld">
            <label htmlFor="r4">{t('attachment')}</label>
            <input id="r4" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          {notice && <div className="formAlert ok">{notice}</div>}
          {error && <div className="formAlert">{error}</div>}
          <div className="btnRow">
            <button type="button" className="btnB" onClick={() => { setMotif(''); setRelatedAnalysis(''); setMessage(''); setFile(null); }}>
              {tc('cancel')}
            </button>
            <button className="btnB pri" disabled={submitting}>
              {t('submitCta')}
            </button>
          </div>
        </form>
        <section className="cardB">
          <h2>{t('myComplaints')}</h2>
          {complaints.map((c) => {
            const tag = statusTag[c.status];
            return (
              <div className="claim" key={c._id}>
                <div className="t">
                  <b>{c.relatedAnalysis || c.motif}</b>
                  <span className={`tag ${tag.cls}`}>{tag.label}</span>
                </div>
                <small>
                  {t('sentOn', { date: formatDate(c.createdAt, locale) })}
                  {c.status === 'done' ? ` · ${t('responseReceived')}` : ` · ${t('responseEta')}`}
                </small>
              </div>
            );
          })}
          {complaints.length === 0 && <p className="muted">{t('noComplaints')}</p>}
        </section>
      </div>
    </>
  );
}
