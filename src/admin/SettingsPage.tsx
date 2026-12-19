import { useState } from 'react'
import type { useAdminData } from './useAdminStore'

type Store = ReturnType<typeof useAdminData>

export default function SettingsPage({ store }: { store: Store }) {
  const data = store.data!
  const [form, setForm] = useState(data.settings)
  const [saved, setSaved] = useState('')

  async function save() {
    await store.saveSettings(form)
    setSaved('تم الحفظ')
  }

  return (
    <div className="panel">
      <h2>الإعدادات</h2>
      <div className="field">
        <label>اسم المتجر</label>
        <input value={form.store_name} onChange={(e) => setForm({ ...form, store_name: e.target.value })} />
      </div>
      <div className="field">
        <label>رقم واتساب الطلبات (بصيغة دولية بدون +)</label>
        <input dir="ltr" value={form.whatsapp_orders} onChange={(e) => setForm({ ...form, whatsapp_orders: e.target.value })} placeholder="201012345678" />
      </div>
      <div className="field">
        <label>رقم الدعم</label>
        <input dir="ltr" value={form.whatsapp_support} onChange={(e) => setForm({ ...form, whatsapp_support: e.target.value })} />
      </div>
      {saved && <div className="notice ok">{saved}</div>}
      <button className="btn" style={{ marginTop: 14 }} onClick={save}>حفظ الإعدادات</button>

      {!store.configured && (
        <div className="notice warn" style={{ marginTop: 18 }}>
          وضع التجربة المحلي شغال على بيانات المتصفح.
          <button className="btn small gray" style={{ marginInlineStart: 10 }} onClick={store.resetDemo}>
            إرجاع البيانات الأصلية
          </button>
        </div>
      )}
    </div>
  )
}
