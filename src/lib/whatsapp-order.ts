import type { OrderItem } from './types'

export const NO_SHIPPING_NOTE = 'تكلفة النقل تُؤكد على واتساب'

export interface OrderMessageInput {
  storeName: string
  customerName: string
  customerPhone: string
  customerAddress: string
  notes?: string
  items: OrderItem[]
  total: number
}

/** يحوّل الرقم لصيغة دولية: 0101234567 ← 20101234567 */
export function normalizePhone(raw: string): string {
  const digits = (raw || '').replace(/[^\d+]/g, '')
  let d = digits.replace(/^\+/, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '20' + d.slice(1)
  return d
}

export function buildOrderMessage(input: OrderMessageInput): string {
  const lines: string[] = []
  lines.push(`طلب جديد من ${input.storeName}`)
  lines.push('')
  lines.push(`الاسم: ${input.customerName}`)
  lines.push(`الموبايل: ${input.customerPhone}`)
  if (input.customerAddress) lines.push(`العنوان: ${input.customerAddress}`)
  lines.push('')
  lines.push('المنتجات:')
  input.items.forEach((item, i) => {
    const price = item.unit_price_egp === null ? 'السعر يُحدَّد' : `${item.unit_price_egp} جنيه`
    const total = item.line_total_egp === null ? '' : ` = ${item.line_total_egp} جنيه`
    lines.push(
      `${i + 1}) ${item.product_name} (${item.product_code}) — ${item.area_m2} م² — ${item.quantity} شيكارة × ${price}${total}`,
    )
  })
  lines.push('')
  lines.push(`الإجمالي: ${Math.round(input.total * 100) / 100} جنيه`)
  lines.push(NO_SHIPPING_NOTE)
  if (input.notes) {
    lines.push('')
    lines.push(`ملاحظات: ${input.notes}`)
  }
  return lines.join('\n')
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`
}

export function openWhatsApp(phone: string, message: string): void {
  window.open(buildWhatsAppUrl(phone, message), '_blank', 'noopener')
}
