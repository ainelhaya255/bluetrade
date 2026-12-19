import { useState } from 'react'
import { calculateLine, hasCalculator } from '../lib/calculator'
import { money } from '../lib/format'
import { openWhatsApp } from '../lib/whatsapp-order'
import type { Product } from '../lib/types'

export default function Calculator({
  product,
  whatsapp,
  onAdd,
}: {
  product: Product
  whatsapp: string
  onAdd: (product: Product, area: number) => void
}) {
  const [area, setArea] = useState('')
  const numeric = Number(area.replace(',', '.'))
  const line = hasCalculator(product) ? calculateLine(product, numeric) : null

  if (!hasCalculator(product)) {
    return (
      <div className="calc-panel">
        <div className="notice info">
          المنتج ده مالوش معدل فرد، فالحاسبة مش متاحة. اطلبه على واتساب والكمية تتحدد معاك.
        </div>
        <button
          className="btn block"
          onClick={() => openWhatsApp(whatsapp, `استفسار عن ${product.name} (${product.code})`)}
        >
          استفسار على واتساب
        </button>
      </div>
    )
  }

  return (
    <div className="calc-panel">
      <div className="field">
        <label htmlFor="area">المساحة بالمتر المربع</label>
        <input
          id="area"
          inputMode="decimal"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="مثال: 100"
        />
      </div>
      <div className="calc-box">
        <div className="row">
          <span>معدل الفرد</span>
          <span>{product.coverage_m2_per_unit} متر مربع للشيكارة</span>
        </div>
        <div className="row">
          <span>الكمية المطلوبة</span>
          <b>{line ? `${line.quantity} شيكارة` : 'ادخل المساحة'}</b>
        </div>
        <div className="row">
          <span>التكلفة</span>
          <b>{line ? money(line.line_total_egp) : '0 جنيه'}</b>
        </div>
        <div className="note">التقريب دايمًا لأعلى.</div>
      </div>
      <button className="btn block" style={{ marginTop: 14 }} disabled={!line} onClick={() => onAdd(product, numeric)}>
        أضف للطلب
      </button>
    </div>
  )
}
