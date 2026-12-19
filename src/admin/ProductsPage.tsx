import { useMemo, useState } from 'react'
import { matchesQuery } from '../lib/search'
import type { Product } from '../lib/types'
import type { useAdminData } from './useAdminStore'

type Store = ReturnType<typeof useAdminData>

const money = (n: number | null) => (n === null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: 2 }))

function emptyProduct(brandId: string, categoryId: string | null): Product {
  return {
    id: `new-${Date.now()}`,
    code: '',
    brand_id: brandId,
    category_id: categoryId,
    name: '',
    weight_text: '',
    stock: 0,
    price_egp: null,
    coverage_m2_per_unit: null,
    notes: '',
    video_url: '',
    datasheet_url: '',
    is_active: true,
    image_urls: [],
  }
}

export default function ProductsPage({ store }: { store: Store }) {
  const data = store.data!
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const list = useMemo(
    () => data.products.filter((p) => matchesQuery(p, query)),
    [data.products, query],
  )

  const noPrice = data.products.filter((p) => p.price_egp === null).length
  const withCalc = data.products.filter((p) => p.coverage_m2_per_unit).length

  async function save() {
    if (!editing) return
    if (!editing.code.trim() || !editing.name.trim()) {
      setMessage('الكود والاسم مطلوبين')
      return
    }
    setSaving(true)
    const err = await store.saveProduct(editing)
    setSaving(false)
    if (err) setMessage(err)
    else {
      setEditing(null)
      setMessage('تم الحفظ')
    }
  }

  return (
    <>
      <div className="stats" style={{ marginBottom: 14 }}>
        <div className="stat"><b>{data.products.length}</b><span>منتج</span></div>
        <div className="stat"><b>{withCalc}</b><span>فيهم حاسبة</span></div>
        <div className="stat"><b>{noPrice}</b><span>من غير سعر (مخفي)</span></div>
        <div className="stat"><b>{data.products.filter((p) => !p.is_active).length}</b><span>مخفي يدوي</span></div>
      </div>

      <div className="panel">
        <div className="inline" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>المنتجات</h2>
          <button
            className="btn small"
            onClick={() => {
              setMessage('')
              setEditing(emptyProduct(data.brands[0]?.id ?? '', data.categories[0]?.id ?? null))
            }}
          >
            + منتج جديد
          </button>
        </div>

        <div className="search" style={{ marginBottom: 10 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="بحث بالكود أو الاسم" />
        </div>

        {message && <div className="notice info">{message}</div>}

        <div className="stack">
          {list.map((p) => (
            <div key={p.id} className="card admin-product">
              <img className="admin-thumb" src={`./products/${p.code}.png`} alt="" loading="lazy" />
              <div className="admin-product-body">
              <div className="inline" style={{ justifyContent: 'space-between' }}>
                <span className="code muted">{p.code}</span>
                {!p.is_active ? (
                  <span className="badge off">مخفي</span>
                ) : p.price_egp === null ? (
                  <span className="badge warn">من غير سعر</span>
                ) : (
                  <span className="badge ok">ظاهر</span>
                )}
              </div>
              <h3 style={{ margin: '6px 0 4px', fontSize: 16 }}>{p.name}</h3>
              <div className="muted" style={{ fontSize: 12 }}>
                {p.weight_text} — {p.category_name || 'بدون قسم'}
              </div>
              <div className="inline" style={{ justifyContent: 'space-between', marginTop: 10 }}>
                <b style={{ color: 'var(--blue)' }}>{money(p.price_egp)} جنيه</b>
                <span className="muted" style={{ fontSize: 12 }}>
                  {p.coverage_m2_per_unit ? `معدل الفرد ${p.coverage_m2_per_unit} م²` : 'مفيش حاسبة'}
                </span>
              </div>
              <div className="row-actions" style={{ marginTop: 10 }}>
                <button className="btn small gray" onClick={() => { setMessage(''); setEditing({ ...p }) }}>تعديل</button>
                <button className="btn small gray" onClick={() => store.toggleProduct(p)}>
                  {p.is_active ? 'إخفاء' : 'إظهار'}
                </button>
                <button
                  className="btn small danger"
                  onClick={() => {
                    if (confirm(`حذف ${p.name}؟`)) store.deleteProduct(p)
                  }}
                >
                  حذف
                </button>
              </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <div className="sheet-backdrop" onClick={() => setEditing(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <button className="sheet-close" onClick={() => setEditing(null)} aria-label="إغلاق">✕</button>
            <h2>{editing.id.startsWith('new-') ? 'منتج جديد' : 'تعديل منتج'}</h2>

            <div className="field">
              <label>الكود</label>
              <input value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value })} dir="ltr" />
            </div>
            <div className="field">
              <label>الاسم</label>
              <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="field">
              <label>الشركة</label>
              <select value={editing.brand_id} onChange={(e) => setEditing({ ...editing, brand_id: e.target.value })}>
                {data.brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>القسم</label>
              <select
                value={editing.category_id ?? ''}
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value || null })}
              >
                <option value="">بدون قسم</option>
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>الوزن</label>
              <input value={editing.weight_text} onChange={(e) => setEditing({ ...editing, weight_text: e.target.value })} />
            </div>
            <div className="field">
              <label>السعر بالجنيه (سيبه فاضي لو مش محدد — المنتج يبقى مخفي)</label>
              <input
                inputMode="decimal"
                value={editing.price_egp ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, price_egp: e.target.value === '' ? null : Number(e.target.value.replace(',', '.')) })
                }
              />
            </div>
            <div className="field">
              <label>معدل الفرد (م² للشيكارة) — فاضي يعني مفيش حاسبة</label>
              <input
                inputMode="decimal"
                value={editing.coverage_m2_per_unit ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    coverage_m2_per_unit: e.target.value === '' ? null : Number(e.target.value.replace(',', '.')),
                  })
                }
              />
            </div>
            <div className="field">
              <label>المخزون</label>
              <input
                inputMode="numeric"
                value={editing.stock}
                onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="field">
              <label>الوصف / ملاحظات</label>
              <textarea rows={2} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            </div>
            <div className="field">
              <label>فيديو (رابط)</label>
              <input value={editing.video_url} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} dir="ltr" />
            </div>
            <div className="field">
              <label>داتا شيت (رابط)</label>
              <input value={editing.datasheet_url} onChange={(e) => setEditing({ ...editing, datasheet_url: e.target.value })} dir="ltr" />
            </div>
            <div className="field">
              <label>صور (روابط، حتى 6)</label>
              {editing.image_urls.map((url, i) => (
                <div className="inline" key={i} style={{ marginBottom: 6 }}>
                  <input
                    value={url}
                    dir="ltr"
                    onChange={(e) => {
                      const next = [...editing.image_urls]
                      next[i] = e.target.value
                      setEditing({ ...editing, image_urls: next })
                    }}
                  />
                  <button
                    className="btn small danger"
                    onClick={() => setEditing({ ...editing, image_urls: editing.image_urls.filter((_, idx) => idx !== i) })}
                  >
                    حذف
                  </button>
                </div>
              ))}
              {editing.image_urls.length < 6 && (
                <button className="btn small gray" onClick={() => setEditing({ ...editing, image_urls: [...editing.image_urls, ''] })}>
                  + صورة
                </button>
              )}
            </div>

            <label className="inline" style={{ marginTop: 14 }}>
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              />
              ظاهر للعميل
            </label>

            <button className="btn block" style={{ marginTop: 16 }} disabled={saving} onClick={save}>
              {saving ? 'بيتحفظ…' : 'حفظ'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
