'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api, uploadFile } from '@/lib/apiClient';
import type { Lab, Product, ProductStatus } from '@/lib/types';

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  brand: '',
  price: '',
  stock: '',
  stockAlertThreshold: '10',
  description: '',
  labIds: [] as string[],
  images: [] as string[],
  status: 'draft' as ProductStatus,
};

export default function AdminProductsPage() {
  const t = useTranslations('adminProducts');
  const tc = useTranslations('common');

  const [products, setProducts] = useState<Product[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);

  function refresh() {
    api.get<Product[]>('/admin/products', { search }).then(setProducts).catch(() => {});
  }

  useEffect(refresh, [search]);
  useEffect(() => {
    api.get<Lab[]>('/labs').then(setLabs).catch(() => {});
  }, []);

  function update<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function loadForEdit(product: Product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      brand: product.brand ?? '',
      price: String(product.price),
      stock: String(product.stock),
      stockAlertThreshold: String(product.stockAlertThreshold),
      description: product.description ?? '',
      labIds: product.labIds.map((l) => (typeof l === 'object' ? l._id : l)),
      images: product.images,
      status: product.status,
    });
  }

  function toggleLab(labId: string) {
    setForm((f) => ({
      ...f,
      labIds: f.labIds.includes(labId) ? f.labIds.filter((id) => id !== labId) : [...f.labIds, labId],
    }));
  }

  async function handleImageUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadFile(file);
      update('images', [...form.images, uploaded.url]);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    update(
      'images',
      form.images.filter((i) => i !== url),
    );
  }

  async function save(status: ProductStatus) {
    if (!form.name || !form.sku || !form.category || !form.price) return;
    const payload = {
      name: form.name,
      sku: form.sku,
      category: form.category,
      brand: form.brand || undefined,
      price: Number(form.price),
      stock: form.stock ? Number(form.stock) : 0,
      stockAlertThreshold: form.stockAlertThreshold ? Number(form.stockAlertThreshold) : 10,
      description: form.description || undefined,
      labIds: form.labIds,
      images: form.images,
      status,
    };
    if (editingId) {
      await api.patch(`/admin/products/${editingId}`, payload);
    } else {
      await api.post('/admin/products', payload);
    }
    resetForm();
    refresh();
  }

  async function removeProduct(id: string) {
    await api.del(`/admin/products/${id}`);
    if (editingId === id) resetForm();
    refresh();
  }

  const lowStockCount = products.filter((p) => p.stock <= p.stockAlertThreshold).length;

  function stockBadge(p: Product) {
    if (p.stock <= 0) return { label: t('stockOut'), cls: 'hi' };
    if (p.stock <= p.stockAlertThreshold) return { label: t('stockLow'), cls: 'mid' };
    return { label: t('stockOk'), cls: 'on' };
  }

  return (
    <>
      <div className="headD">
        <div>
          <h1>{t('title')}</h1>
          <p>{t('lead')}</p>
        </div>
        <div className="acts">
          <input className="searchD" placeholder={t('searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
          {editingId && (
            <button className="btnD" onClick={resetForm}>
              {t('newProduct')}
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, alignItems: 'start' }}>
        <section className="cardD">
          <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>{t('formTitle')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="lblC">{t('fieldName')}</label>
              <input className="inC" placeholder={t('fieldNamePlaceholder')} value={form.name} onChange={(e) => update('name', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldSku')}</label>
              <input className="inC" placeholder={t('fieldSkuPlaceholder')} value={form.sku} onChange={(e) => update('sku', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldCategory')}</label>
              <input className="inC" placeholder={t('fieldCategoryPlaceholder')} value={form.category} onChange={(e) => update('category', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldBrand')}</label>
              <input className="inC" placeholder={t('fieldBrandPlaceholder')} value={form.brand} onChange={(e) => update('brand', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldPrice')}</label>
              <input className="inC" type="number" min="0" step="0.001" value={form.price} onChange={(e) => update('price', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldStock')}</label>
              <input className="inC" type="number" min="0" value={form.stock} onChange={(e) => update('stock', e.target.value)} />
            </div>
            <div>
              <label className="lblC">{t('fieldStockAlert')}</label>
              <input className="inC" type="number" min="0" value={form.stockAlertThreshold} onChange={(e) => update('stockAlertThreshold', e.target.value)} />
            </div>
          </div>

          <label className="lblC">{t('fieldDescription')}</label>
          <textarea
            className="inC"
            rows={3}
            placeholder={t('fieldDescriptionPlaceholder')}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />

          <label className="lblC">{t('fieldLabs')}</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {labs.map((lab) => (
              <button
                key={lab._id}
                type="button"
                className={`chipC ${form.labIds.includes(lab._id) ? 'on' : ''}`}
                onClick={() => toggleLab(lab._id)}
              >
                {lab.name}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <label className="lblC" style={{ margin: '0 0 6px' }}>
              {t('fieldImages')}
            </label>
            <input type="file" accept="image/png,image/jpeg" disabled={uploading} onChange={(e) => handleImageUpload(e.target.files?.[0])} />
            {form.images.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {form.images.map((url) => (
                  <div key={url} style={{ position: 'relative' }}>
                    <img src={url} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid #ece8db' }} />
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      style={{ position: 'absolute', top: -6, insetInlineEnd: -6, width: 18, height: 18, borderRadius: 9, border: 'none', background: '#c0392b', color: '#fff', fontSize: 10, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 20 }}>
            <input
              type="checkbox"
              checked={form.status === 'published'}
              onChange={(e) => update('status', e.target.checked ? 'published' : 'draft')}
              id="publishNow"
            />
            <label htmlFor="publishNow" style={{ fontSize: 12.5 }}>
              <b style={{ display: 'block' }}>{t('publishNow')}</b>
              <span style={{ color: '#6b6d5a' }}>{t('publishNowHint')}</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            {editingId && (
              <button className="bS2 warn" onClick={() => removeProduct(editingId)}>
                {t('deleteProduct')}
              </button>
            )}
            <button className="bS2" onClick={resetForm}>
              {tc('cancel')}
            </button>
            <button className="bS2" onClick={() => save('draft')}>
              {t('saveDraft')}
            </button>
            <button className="bS2 d" onClick={() => save(form.status)}>
              {editingId ? t('submitUpdate') : t('submitAdd')}
            </button>
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="statsD" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="stD">
              <small>{t('statTotal')}</small>
              <b>{products.length}</b>
            </div>
            <div className="stD g">
              <small>{t('statLowStock')}</small>
              <b>{lowStockCount}</b>
            </div>
          </div>

          <section className="cardD">
            <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>{t('previewTitle')}</h2>
            <div style={{ border: '1px solid #ece8db', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ height: 100, background: '#f6f5ef' }} />
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="chipC">{form.category || t('fieldCategory')}</span>
                  <span className={`bd ${form.status === 'published' ? 'on' : 'mid'}`}>
                    {form.status === 'published' ? t('statusPublished') : t('statusDraft')}
                  </span>
                </div>
                <b style={{ fontSize: 14 }}>{form.name || t('previewPlaceholderName')}</b>
                <span style={{ fontSize: 12, color: '#6b6d5a' }}>{form.description || t('previewPlaceholderDesc')}</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <b>
                    {form.price ? Number(form.price).toFixed(3) : '0,000'} <span style={{ fontWeight: 400, fontSize: 12 }}>TND</span>
                  </b>
                  <span style={{ fontSize: 12, color: '#6b6d5a' }}>
                    {t('colStock')} : {form.stock || 0}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="cardD">
            <h2 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700 }}>{t('listTitle')}</h2>
            <table className="tblD plain">
              <thead>
                <tr>
                  <th>{t('colProduct')}</th>
                  <th>{t('colPrice')}</th>
                  <th>{t('colStatus')}</th>
                  <th style={{ textAlign: 'right' }}>{t('colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const stock = stockBadge(p);
                  return (
                    <tr key={p._id} className={editingId === p._id ? 'sel' : ''}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        <small style={{ color: '#6b6d5a' }}>
                          {p.sku} · {stock.label}
                        </small>
                      </td>
                      <td>{p.price.toFixed(3)} TND</td>
                      <td>
                        <span className={`bd ${p.status === 'published' ? 'on' : 'mid'}`}>
                          {p.status === 'published' ? t('statusPublished') : t('statusDraft')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="bS2" onClick={() => loadForEdit(p)}>
                          {t('editAction')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty">
                      {t('noProducts')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </>
  );
}
