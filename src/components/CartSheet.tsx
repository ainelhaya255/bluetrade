import { useState } from 'react'
import { cartTotal } from '../lib/calculator'
import { cart, useCart } from '../lib/cart-store'
import { money } from '../lib/format'
import { links } from '../lib/routes'
import { saveOrder } from '../lib/orders'
import { buildOrderMessage, NO_SHIPPING_NOTE, openWhatsApp } from '../lib/whatsapp-order'
import type { Catalog } from '../lib/types'

export default function CartSheet({ catalog, onClose }: { catalog: Catalog; onClose: () => void }) {
  const items = useCart()
  const total = cartTotal(items)
  const [form, setForm] = useState({ name: '', phone: '', address: '', notes: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState<null | { saved: boolean }>(null)

  async function submit() {
    setError('')
    if (!form.name.trim() || !form.phone.trim()) {
      setError('الاسم والموبايل مطلوبين')
      return
    }
    const message = buildOrderMessage({
      storeName: catalog.settings.store_name,
      customerName: form.name,
      customerPhone: form.phone,
      customerAddress: form.address,
      notes: form.notes,
      items,
      total,
    })
    const result = await saveOrder({
      customer_name: form.name,
      customer_phone: form.phone,
      customer_address: form.address,
      notes: form.notes,
      items,
      total_egp: total,
    })
    openWhatsApp(catalog.settings.whatsapp_orders, message)
    setSent({ saved: result.saved })
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={onClose} aria-label="إغلاق">✕</button>

        {sent ? (
          <div className="center" style={{ padding: '8px 0 4px' }}>
            <h2>تم تجهيز طلبك</h2>
            <p className="muted">
              لو واتساب مفتحش، اضغط زرار الإرسال من عندك. {NO_SHIPPING_NOTE}.
            </p>
            <button
              className="btn block"
              style={{ marginTop: 16 }}
              onClick={() => {
                cart.clear()
                onClose()
              }}
            >
              رجوع للمتجر
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="center" style={{ padding: '8px 0 4px' }}>
            <div className="state-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6h15l-1.6 8.4a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.2 4H3" />
                <circle cx="9.5" cy="20" r="1.4" />
                <circle cx="17.5" cy="20" r="1.4" />
              </svg>
            </div>
            <h2>السلة فاضية</h2>
            <p className="muted">اختار منتج من المتجر، احسب الكمية، وبعدها ابعت الطلب على واتساب.</p>
            <a className="btn block" style={{ marginTop: 16 }} href={links.store()} onClick={onClose}>
              اتفرج على المتجر
            </a>
          </div>
        ) : (
          <>
            <h2>سلة الطلب</h2>
            <p className="meta">راجع البنود وبعدين ابعت الطلب على واتساب.</p>

            <div style={{ marginTop: 14 }}>
              {items.length === 0 && <div className="card center muted">السلة فاضية.</div>}
              {items.map((item, i) => (
                <div className="cart-line" key={`${item.product_code}-${i}`}>
                  <div>
                    <div className="name">{item.product_name}</div>
                    <div className="sub">
                      {item.area_m2} م² — {item.quantity} شيكارة × {money(item.unit_price_egp)}
                    </div>
                  </div>
                  <div className="inline">
                    <b>{money(item.line_total_egp)}</b>
                    <button className="btn small danger" onClick={() => cart.removeAt(i)}>حذف</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="calc-box">
              <div className="row">
                <span>الإجمالي</span>
                <b>{money(total)}</b>
              </div>
              <div className="note">{NO_SHIPPING_NOTE}</div>
            </div>

            <div className="field">
              <label htmlFor="name">الاسم</label>
              <input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="phone">الموبايل</label>
              <input
                id="phone"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01xxxxxxxxx"
              />
            </div>
            <div className="field">
              <label htmlFor="address">العنوان</label>
              <input id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="notes">ملاحظات</label>
              <textarea id="notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>

            {error && <div className="notice error" style={{ marginTop: 12 }}>{error}</div>}

            <button className="btn block" style={{ marginTop: 16 }} disabled={items.length === 0} onClick={submit}>
              ابعت الطلب على واتساب
            </button>
          </>
        )}
      </div>
    </div>
  )
}
