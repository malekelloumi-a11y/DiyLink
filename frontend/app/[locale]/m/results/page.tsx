'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { ResultsChart } from '@/components/results/ResultsChart';
import { api, uploadFile, ApiError } from '@/lib/apiClient';
import type { AnalysisType, PatientProfile, Result } from '@/lib/types';

interface PatientOverview {
  patient: PatientProfile;
  lastResult: Result | null;
  trend: 'up' | 'down' | 'flat' | null;
  status: 'ok' | 'ctrl' | 'new';
}

export default function DoctorResultsPage() {
  const t = useTranslations('doctorResults');
  const tc = useTranslations('common');
  const searchParams = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');

  const [patients, setPatients] = useState<PatientOverview[]>([]);
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [patientId, setPatientId] = useState('');
  const [analysisTypeId, setAnalysisTypeId] = useState('');
  const [sampledAt, setSampledAt] = useState(new Date().toISOString().slice(0, 10));
  const [value, setValue] = useState('');
  const [labComment, setLabComment] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [recent, setRecent] = useState<Result[]>([]);
  const [patientResults, setPatientResults] = useState<Result[]>([]);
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
    api.get<AnalysisType[]>('/analysis-types').then((types) => {
      setAnalysisTypes(types);
      if (types[0]) setAnalysisTypeId(types[0]._id);
    }).catch(() => {});
    refreshRecent();
  }, []);

  function refreshRecent() {
    api.get<Result[]>('/results').then(setRecent).catch(() => {});
  }

  useEffect(() => {
    if (!patientId) return;
    api.get<Result[]>('/results', { patientId }).then(setPatientResults).catch(() => {});
  }, [patientId]);

  const selectedType = analysisTypes.find((a) => a._id === analysisTypeId);
  const numericValue = parseFloat(value.replace(',', '.'));
  const interpretation = useMemo(() => {
    if (!selectedType || Number.isNaN(numericValue)) return null;
    if (numericValue > selectedType.referenceMax) return 'above_range' as const;
    if (numericValue < selectedType.referenceMin) return 'below_range' as const;
    return 'in_range' as const;
  }, [selectedType, numericValue]);

  const selectedPatient = patients.find((p) => p.patient._id === patientId)?.patient;

  async function handleSubmit(status: 'draft' | 'published') {
    setError(null);
    setNotice(null);
    if (!patientId || !analysisTypeId || Number.isNaN(numericValue)) {
      setError(tc('error'));
      return;
    }
    setSubmitting(true);
    try {
      let attachmentUrl: string | undefined;
      if (file) {
        const uploaded = await uploadFile(file);
        attachmentUrl = uploaded.url;
      }
      await api.post('/results', {
        patientId,
        analysisTypeId,
        value: numericValue,
        unit: selectedType?.unit ?? '',
        sampledAt,
        labComment: labComment || undefined,
        attachmentUrl,
        status,
      });
      setValue('');
      setLabComment('');
      setFile(null);
      setNotice(status === 'published' ? t('publishedSuccess') : t('savedDraft'));
      refreshRecent();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  const bannerText =
    interpretation === 'in_range'
      ? t('inRangeBanner')
      : interpretation === 'above_range'
        ? t('aboveRangeBanner')
        : interpretation === 'below_range'
          ? t('belowRangeBanner')
          : null;

  return (
    <>
      <div className="headC">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 400px', gap: 18, alignItems: 'start' }}>
        <div className="cardC" style={{ padding: 24 }}>
          <h3>{t('newResult')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <div>
              <label className="lblC" htmlFor="sP">{t('patient')}</label>
              <select id="sP" className="inC" style={{ height: 50 }} value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => (
                  <option key={p.patient._id} value={p.patient._id}>
                    {p.patient.firstName} {p.patient.lastName} · {p.patient.patientCode}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lblC" htmlFor="sA">{t('analysis')}</label>
              <select id="sA" className="inC" value={analysisTypeId} onChange={(e) => setAnalysisTypeId(e.target.value)}>
                {analysisTypes.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lblC" htmlFor="sD">{t('sampleDate')}</label>
              <input id="sD" className="inC" type="date" value={sampledAt} onChange={(e) => setSampledAt(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 1fr', gap: '0 16px' }}>
            <div>
              <label className="lblC" htmlFor="sV">{t('measuredValue')}</label>
              <input
                id="sV"
                className="inC"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                style={{ borderColor: '#c4521f', boxShadow: '0 0 0 3px #fbf1eb', fontSize: 15, fontWeight: 700 }}
              />
            </div>
            <div>
              <label className="lblC" htmlFor="sU">{t('unit')}</label>
              <div className="inC" style={{ background: '#f6f7ee' }}>{selectedType?.unit ?? ''}</div>
            </div>
            <div>
              <span className="lblC">{t('referenceValues')}</span>
              <div className="inC" style={{ background: '#f6f7ee', color: '#5e6250' }}>
                {selectedType ? `${selectedType.referenceMin} – ${selectedType.referenceMax} ${selectedType.unit}` : '—'}
              </div>
            </div>
          </div>
          {bannerText && (
            <div className={`okBanner ${interpretation !== 'in_range' ? 'bad' : ''}`}>
              <Icon name="check" />
              <span>
                <b>{bannerText}</b> {t('bannerHelp')}
              </span>
            </div>
          )}
          <label className="lblC" htmlFor="sC">{t('labComment')}</label>
          <textarea id="sC" className="inC" rows={3} placeholder={t('labCommentPlaceholder')} value={labComment} onChange={(e) => setLabComment(e.target.value)} />
          <label className="lblC" htmlFor="sF">{t('attachment')}</label>
          <label className="inC" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9a9e8b', cursor: 'pointer' }}>
            <Icon name="clip" />
            {file ? file.name : t('addFile')}
            <input id="sF" type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          {notice && <div className="okBanner">{notice}</div>}
          {error && <div className="okBanner bad">{error}</div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 20 }}>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: '#5e6250', flex: 1 }}>
              <Icon name="lock" />
              {t('confidentialNotice')}
            </span>
            <button className="btnC" disabled={submitting} onClick={() => handleSubmit('draft')}>
              {t('saveDraft')}
            </button>
            <button className="btnC pri" disabled={submitting} onClick={() => handleSubmit('published')}>
              <Icon name="check" />
              {t('publish')}
            </button>
          </div>
        </div>
        <div className="colC">
          {selectedPatient && (
            <section className="cardC">
              <div className="who">
                <span className="avC lg">{`${selectedPatient.firstName[0]}${selectedPatient.lastName[0]}`.toUpperCase()}</span>
                <div>
                  <b style={{ fontSize: 14 }}>
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </b>
                  <small>{selectedPatient.patientCode}</small>
                </div>
              </div>
              {patientResults.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <ResultsChart
                    points={patientResults
                      .slice()
                      .reverse()
                      .map((r) => ({ label: r.sampledAt, value: r.value }))}
                    referenceMin={patientResults[0].referenceMin}
                    referenceMax={patientResults[0].referenceMax}
                    ariaLabel={t('newResult')}
                  />
                </div>
              )}
            </section>
          )}
          <section className="cardC">
            <h3>{t('recentEntries')}</h3>
            {recent.map((r) => {
              const p = r.patientId as PatientProfile;
              const type = r.analysisTypeId as AnalysisType;
              return (
                <div className="pRow" style={{ padding: '12px 0', cursor: 'default' }} key={r._id}>
                  <span className="avC p">{typeof p === 'object' ? `${p.firstName[0]}${p.lastName[0]}`.toUpperCase() : '—'}</span>
                  <div className="t">
                    <b>{typeof p === 'object' ? `${p.firstName} ${p.lastName}` : ''}</b>
                    <small>
                      {typeof type === 'object' ? type.name : ''} · {r.value} {r.unit}
                    </small>
                  </div>
                  <span className={`st ${r.status === 'published' ? 'ok' : 'n'}`}>
                    {r.status === 'published' ? t('published') : t('draft')}
                  </span>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </>
  );
}
