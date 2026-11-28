'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { LangSwitch } from '@/components/ui/LangSwitch';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth-context';
import { ApiError } from '@/lib/apiClient';
import { api, uploadFile } from '@/lib/apiClient';
import type { Lab } from '@/lib/types';

type Mode = 'login' | 'signup' | 'forgot';
type Role = 'patient' | 'medecin';

export default function AuthPage() {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const router = useRouter();
  const { login, register, user } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [role, setRole] = useState<Role>('patient');
  const [labs, setLabs] = useState<Lab[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [justificationFile, setJustificationFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    labId: '',
    licenceNumber: '',
  });

  useEffect(() => {
    api.get<Lab[]>('/labs').then(setLabs).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      router.replace(user.role === 'patient' ? '/' : user.role === 'medecin' ? '/m/appointments' : '/a/validation');
    }
  }, [user, router]);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        return;
      }
      if (mode === 'forgot') {
        const res = await api.post<{ message: string }>('/auth/forgot-password', { email: form.email });
        setNotice(res.message);
        return;
      }
      // signup
      let justificationFileUrl: string | undefined;
      if (role === 'medecin' && justificationFile) {
        const uploaded = await uploadFile(justificationFile);
        justificationFileUrl = uploaded.url;
      }
      const [firstName, ...rest] = form.fullName.trim().split(' ');
      await register({
        role,
        email: form.email,
        password: form.password,
        firstName: firstName || form.fullName,
        lastName: rest.join(' ') || '-',
        labId: form.labId,
        licenceNumber: role === 'medecin' ? form.licenceNumber : undefined,
        justificationFileUrl,
      });
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError(tc('error'));
    } finally {
      setSubmitting(false);
    }
  }

  const title =
    mode === 'forgot' ? t('forgotTitle') : mode === 'signup' ? t('signupTitle') : t('loginTitle');
  const subtitle =
    mode === 'forgot' ? t('forgotLead') : mode === 'signup' ? t('signupSubtitle') : t('loginSubtitle');
  const ctaLabel =
    mode === 'forgot'
      ? tc('send')
      : mode === 'signup'
        ? role === 'medecin'
          ? t('signupDoctorCta')
          : t('signupPatientCta')
        : t('loginCta');

  return (
    <div className="frame" style={{ minHeight: '100vh' }}>
      <div className="authL">
        <Logo />
        <h1 dangerouslySetInnerHTML={{ __html: t('heroTitle') }} />
        <p className="lead">{t('heroLead')}</p>
        <div className="feat">
          <div className="ic">
            <Icon name="cal" />
          </div>
          <div>
            <strong>{t('feature1Title')}</strong>
            <span>{t('feature1Text')}</span>
          </div>
        </div>
        <div className="feat">
          <div className="ic">
            <Icon name="chart" />
          </div>
          <div>
            <strong>{t('feature2Title')}</strong>
            <span>{t('feature2Text')}</span>
          </div>
        </div>
        <div className="feat">
          <div className="ic">
            <Icon name="file" />
          </div>
          <div>
            <strong>{t('feature3Title')}</strong>
            <span>{t('feature3Text')}</span>
          </div>
        </div>
      </div>
      <div className="authR">
        <LangSwitch wrapperClassName="langAuth" buttonClassName="" />
        <form className="authCard" onSubmit={handleSubmit}>
          <h2>{title}</h2>
          <p className="sub">{subtitle}</p>

          {mode !== 'forgot' && (
            <div className="seg" role="tablist">
              <button
                type="button"
                className={mode === 'login' ? 'on' : ''}
                onClick={() => setMode('login')}
              >
                {t('loginTab')}
              </button>
              <button
                type="button"
                className={mode === 'signup' ? 'on' : ''}
                onClick={() => setMode('signup')}
              >
                {t('signupTab')}
              </button>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <span className="lbl">{t('iAm')}</span>
              <div className="roles">
                <button
                  type="button"
                  className={`role ${role === 'patient' ? 'on' : ''}`}
                  onClick={() => setRole('patient')}
                >
                  <Icon name="user" />
                  {t('rolePatient')}
                </button>
                <button
                  type="button"
                  className={`role ${role === 'medecin' ? 'on' : ''}`}
                  onClick={() => setRole('medecin')}
                >
                  <Icon name="flask" />
                  {t('roleDoctor')}
                </button>
              </div>

              <label className="lbl" htmlFor="fullname">
                {t('fullName')}
              </label>
              <input
                id="fullname"
                className="fieldA"
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                placeholder={t('fullNamePlaceholder')}
                required
              />

              <label className="lbl" htmlFor="labId">
                {t('lab')}
              </label>
              <select
                id="labId"
                className="fieldA"
                value={form.labId}
                onChange={(e) => update('labId', e.target.value)}
                required
              >
                <option value="">—</option>
                {labs.map((lab) => (
                  <option key={lab._id} value={lab._id}>
                    {lab.name}
                  </option>
                ))}
              </select>
            </>
          )}

          <label className="lbl" htmlFor="mail">
            {t('email')}
          </label>
          <input
            id="mail"
            className="fieldA"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder={t('emailPlaceholder')}
            required
          />

          {mode === 'signup' && role === 'medecin' && (
            <>
              <label className="lbl" htmlFor="licence">
                {t('licenceNumber')}
              </label>
              <input
                id="licence"
                className="fieldA"
                value={form.licenceNumber}
                onChange={(e) => update('licenceNumber', e.target.value)}
                required
              />
              <label className="lbl" htmlFor="justif">
                {t('justification')}
              </label>
              <input
                id="justif"
                className="fieldA"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ paddingTop: 12 }}
                onChange={(e) => setJustificationFile(e.target.files?.[0] ?? null)}
              />
            </>
          )}

          {mode !== 'forgot' && (
            <>
              <div className="pwdRow">
                <label className="lbl" htmlFor="pwd">
                  {t('password')}
                </label>
                {mode === 'login' && (
                  <a href="#" onClick={(e) => { e.preventDefault(); setMode('forgot'); }}>
                    {t('forgotPassword')}
                  </a>
                )}
              </div>
              <input
                id="pwd"
                className="fieldA"
                type="password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                required
                minLength={6}
              />
            </>
          )}

          {error && <div className="formAlert" style={{ marginTop: 16 }}>{error}</div>}
          {notice && <div className="formAlert ok" style={{ marginTop: 16 }}>{notice}</div>}

          <button className="cta" disabled={submitting}>
            {ctaLabel}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              className="dropdownItem"
              style={{ marginTop: 10, textAlign: 'center', justifyContent: 'center' }}
              onClick={() => setMode('login')}
            >
              {t('loginTab')}
            </button>
          )}
        </form>
        <div className="privacy">
          <Icon name="lock" />
          <span>{t('privacy')}</span>
        </div>
      </div>
    </div>
  );
}
