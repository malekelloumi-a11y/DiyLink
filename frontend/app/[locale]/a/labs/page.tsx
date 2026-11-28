'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/lib/apiClient';
import type { Lab } from '@/lib/types';

export default function AdminLabsPage() {
  const t = useTranslations('adminLabs');
  const tc = useTranslations('common');

  const [labs, setLabs] = useState<Lab[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newLab, setNewLab] = useState({ name: '', city: '', address: '' });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function refresh() {
    api.get<Lab[]>('/admin/labs', { search }).then(setLabs).catch(() => {});
  }

  useEffect(refresh, [search]);

  async function addLab(e: React.FormEvent) {
    e.preventDefault();
    if (!newLab.name || !newLab.city || !newLab.address) return;
    await api.post('/admin/labs', newLab);
    setNewLab({ name: '', city: '', address: '' });
    setShowAdd(false);
    refresh();
  }

  const statusLabel: Record<string, string> = {
    on: t('statusOn'),
    slow: t('statusSlow'),
    off: t('statusOff'),
  };

  return (
    <>
      <div className="headD">
        <div>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <div className="acts">
          <input className="searchD big" placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btnD pri" onClick={() => setShowAdd((s) => !s)}>
            {t('addLab')}
          </button>
        </div>
      </div>
      <div className="statsD">
        <div className="stD">
          <small>{t('statTotal')}</small>
          <b>{labs.length}</b>
        </div>
        <div className="stD g">
          <small>{t('statOnline')}</small>
          <b>{labs.filter((l) => l.status === 'on').length}</b>
        </div>
        <div className="stD">
          <small>{t('statOffline')}</small>
          <b>{labs.filter((l) => l.status === 'off').length}</b>
        </div>
        <div className="stD">
          <small>{t('statResultsToday')}</small>
          <b>386</b>
        </div>
      </div>

      {showAdd && (
        <form className="cardD" onSubmit={addLab} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
          <input className="searchD" placeholder="Nom" value={newLab.name} onChange={(e) => setNewLab((l) => ({ ...l, name: e.target.value }))} />
          <input className="searchD" placeholder="Ville" value={newLab.city} onChange={(e) => setNewLab((l) => ({ ...l, city: e.target.value }))} />
          <input className="searchD" placeholder="Adresse" value={newLab.address} onChange={(e) => setNewLab((l) => ({ ...l, address: e.target.value }))} />
          <button className="btnD pri" type="submit">
            {t('addLab')}
          </button>
        </form>
      )}

      <div className="labsGrid">
        {labs.map((lab) => (
          <article className="labCard" key={lab._id}>
            <div className="t">
              <div>
                <b>{lab.name}</b>
                <small>{lab.city}</small>
              </div>
              <span className={`bd ${lab.status}`}>{statusLabel[lab.status]}</span>
            </div>
            <div className="r">
              <span>{t('analyzer')}</span>
              <b>{lab.analyzerModel || '—'}</b>
            </div>
            <div className="r">
              <span>{t('linkedPatients')}</span>
              <b>{lab.patientsCount ?? 0}</b>
            </div>
            {expandedId === lab._id && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #ece8db', fontSize: 12, color: '#6b6d5a', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>{lab.address}</div>
                <div>{lab.openingHours}</div>
                {lab.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {lab.tags.map((tag) => (
                      <span className="chipC" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {lab.homeSampling && <div>Prélèvement à domicile disponible</div>}
              </div>
            )}
            <button className="bS2" onClick={() => setExpandedId((id) => (id === lab._id ? null : lab._id))}>
              {expandedId === lab._id ? tc('back') : t('viewDetail')}
            </button>
          </article>
        ))}
        {labs.length === 0 && <div className="empty" style={{ gridColumn: '1/-1' }}>{t('noLabs')}</div>}
      </div>
    </>
  );
}
