'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api, ApiError } from '@/lib/apiClient';
import { useAuth } from '@/lib/auth-context';
import type { Lab, PatientProfile } from '@/lib/types';

export default function ProfilePage() {
  const t = useTranslations('profile');
  const tc = useTranslations('common');
  const { user } = useAuth();

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [lab, setLab] = useState<Lab | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<PatientProfile>('/patients/me').then((p) => {
      setProfile(p);
      if (p.labId && typeof p.labId === 'object') setLab(p.labId);
    }).catch(() => {});
  }, []);

  function update<K extends keyof PatientProfile>(field: K, value: PatientProfile[K]) {
    setProfile((p) => (p ? { ...p, [field]: value } : p));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patch<PatientProfile>('/patients/me', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        birthDate: profile.birthDate,
        sex: profile.sex,
        phone: profile.phone,
        height: profile.height,
        weight: profile.weight,
        bloodGroup: profile.bloodGroup,
        followUpType: profile.followUpType,
        medicalHistory: profile.medicalHistory,
        currentTreatments: profile.currentTreatments,
      });
      setProfile(updated);
      setNotice(t('saved'));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tc('error'));
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return null;

  return (
    <>
      <div className="pageH">
        <h1>{t('title')}</h1>
        <p>{t('lead')}</p>
      </div>
      <div className="cols">
        <form className="col" onSubmit={handleSubmit}>
          <section className="cardB">
            <div className="person">
              <span className="ini lg ol">
                {`${profile.firstName[0]}${profile.lastName[0]}`.toUpperCase()}
              </span>
              <div>
                <b style={{ fontSize: 17 }}>
                  {profile.firstName} {profile.lastName}
                </b>
                <small>
                  {lab?.name}
                </small>
              </div>
            </div>
            <div className="row2">
              <div className="fld">
                <label htmlFor="p1">{t('firstName')}</label>
                <input id="p1" value={profile.firstName} onChange={(e) => update('firstName', e.target.value)} />
              </div>
              <div className="fld">
                <label htmlFor="p2">{t('lastName')}</label>
                <input id="p2" value={profile.lastName} onChange={(e) => update('lastName', e.target.value)} />
              </div>
            </div>
            <div className="row2">
              <div className="fld">
                <label htmlFor="p3">{t('birthDate')}</label>
                <input
                  id="p3"
                  placeholder={t('birthDatePlaceholder')}
                  value={profile.birthDate ?? ''}
                  onChange={(e) => update('birthDate', e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="p4">{t('sex')}</label>
                <select id="p4" value={profile.sex ?? ''} onChange={(e) => update('sex', e.target.value as 'F' | 'M')}>
                  <option value="F">{t('sexFemale')}</option>
                  <option value="M">{t('sexMale')}</option>
                </select>
              </div>
            </div>
            <div className="row2">
              <div className="fld">
                <label htmlFor="p5">{t('phone')}</label>
                <input id="p5" type="tel" value={profile.phone ?? ''} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div className="fld">
                <label htmlFor="p6">{t('email')}</label>
                <input id="p6" type="email" value={user?.email ?? ''} disabled />
              </div>
            </div>
          </section>
          <section className="cardB">
            <h2>{t('medicalInfo')}</h2>
            <div className="row2">
              <div className="fld">
                <label htmlFor="m1">{t('height')}</label>
                <input id="m1" value={profile.height ?? ''} onChange={(e) => update('height', e.target.value)} />
              </div>
              <div className="fld">
                <label htmlFor="m2">{t('weight')}</label>
                <input id="m2" value={profile.weight ?? ''} onChange={(e) => update('weight', e.target.value)} />
              </div>
            </div>
            <div className="row2">
              <div className="fld">
                <label htmlFor="m3">{t('bloodGroup')}</label>
                <input id="m3" value={profile.bloodGroup ?? ''} onChange={(e) => update('bloodGroup', e.target.value)} />
              </div>
              <div className="fld">
                <label htmlFor="m4">{t('followUpType')}</label>
                <input id="m4" value={profile.followUpType ?? ''} onChange={(e) => update('followUpType', e.target.value)} />
              </div>
            </div>
            <div className="fld">
              <label htmlFor="m5">{t('history')}</label>
              <textarea
                id="m5"
                rows={2}
                placeholder={t('historyPlaceholder')}
                value={profile.medicalHistory ?? ''}
                onChange={(e) => update('medicalHistory', e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="m6">{t('treatments')}</label>
              <textarea
                id="m6"
                rows={2}
                placeholder={t('treatmentsPlaceholder')}
                value={profile.currentTreatments ?? ''}
                onChange={(e) => update('currentTreatments', e.target.value)}
              />
            </div>
            {notice && <div className="formAlert ok">{notice}</div>}
            {error && <div className="formAlert">{error}</div>}
            <div className="btnRow">
              <button className="btnB pri" disabled={saving}>
                {tc('save')}
              </button>
            </div>
          </section>
        </form>
        <div className="colR">
          <section className="cardB">
            <h2>{t('myLab')}</h2>
            <div>
              <b style={{ fontSize: 15, fontWeight: 600, display: 'block' }}>{lab?.name ?? '—'}</b>
            </div>
          </section>
          <section className="cardB">
            <h2>{t('confidentiality')}</h2>
            <p className="muted">{t('confidentialityText')}</p>
          </section>
        </div>
      </div>
    </>
  );
}
