import { useState } from 'react'
import type { Brand } from '../lib/types'
import type { useAdminData } from './useAdminStore'

type Store = ReturnType<typeof useAdminData>

export default function BrandsPage({ store }: { store: Store }) {
  const data = store.data!
  const [name, setName] = useState('')

  async function add() {
    const trimmed = name.trim()
    if (!trimmed) return
    const brand: Brand = {
      id: `new-${Date.now()}`,
      name: trimmed,
      slug: trimmed.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-'),
      logo_url: null,
      sort_order: data.brands.length + 1,
      is_active: false,
    }
    await store.saveBrand(brand)
    setName('')
  }

  return (
    <div className="panel">
      <h2>الشركات</h2>
      <p className="muted" style={{ fontSize: 13 }}>الشركة غير المفعّلة تظهر للعميل «قريبًا».</p>

      <div className="stack" style={{ marginTop: 10 }}>
        {data.brands.map((b) => (
          <div key={b.id} className="card">
            <div className="inline" style={{ justifyContent: 'space-between' }}>
              <b>{b.name}</b>
              {b.is_active ? <span className="badge ok">مفعّلة</span> : <span className="badge off">قريبًا</span>}
            </div>
            <div className="inline" style={{ justifyContent: 'space-between', marginTop: 10 }}>
              <span className="muted" style={{ fontSize: 12 }}>الترتيب: {b.sort_order}</span>
              <button className="btn small gray" onClick={() => store.saveBrand({ ...b, is_active: !b.is_active })}>
                {b.is_active ? 'إيقاف' : 'تفعيل'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="field">
        <label>شركة جديدة</label>
        <div className="inline">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الشركة" />
          <button className="btn small" onClick={add}>إضافة</button>
        </div>
      </div>
    </div>
  )
}
