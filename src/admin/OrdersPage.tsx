import type { OrderStatus } from '../lib/types'
import type { useAdminData } from './useAdminStore'

type Store = ReturnType<typeof useAdminData>

const STATUS: Record<OrderStatus, string> = {
  new: 'جديد',
  confirmed: 'مؤكد',
  delivered: 'اتسلّم',
  cancelled: 'ملغي',
}

const money = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })

export default function OrdersPage({ store }: { store: Store }) {
  const data = store.data!

  return (
    <div className="panel">
      <h2>الطلبات</h2>
      <p className="muted" style={{ fontSize: 13 }}>كل طلب اتبعت على واتساب.</p>

      {data.orders.length === 0 ? (
        <div className="notice info">مفيش طلبات لسه.</div>
      ) : (
        <div className="stack">
          {data.orders.map((o) => (
            <div className="card" key={o.id}>
              <div className="inline" style={{ justifyContent: 'space-between' }}>
                <b>{o.customer_name}</b>
                <span className="muted" style={{ fontSize: 12 }}>
                  {new Date(o.created_at).toLocaleDateString('ar-EG')}
                </span>
              </div>
              <div className="muted" style={{ fontSize: 13 }} dir="ltr">{o.customer_phone}</div>
              {o.customer_address && <div className="muted" style={{ fontSize: 12 }}>{o.customer_address}</div>}
              <div style={{ marginTop: 8, fontSize: 13 }}>
                {o.items.map((i) => (
                  <div key={i.product_code} className="inline" style={{ justifyContent: 'space-between' }}>
                    <span>{i.product_name}</span>
                    <span className="muted">{i.quantity} شيكارة</span>
                  </div>
                ))}
              </div>
              <div className="inline" style={{ justifyContent: 'space-between', marginTop: 10 }}>
                <b style={{ color: 'var(--blue)' }}>{money(o.total_egp)} جنيه</b>
                <select
                  value={o.status}
                  onChange={(e) => store.changeOrderStatus(o.id, e.target.value as OrderStatus)}
                >
                  {Object.entries(STATUS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
