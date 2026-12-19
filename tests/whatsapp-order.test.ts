import { describe, expect, it } from 'vitest'
import { buildOrderMessage, buildWhatsAppUrl, normalizePhone, NO_SHIPPING_NOTE } from '../src/lib/whatsapp-order'
import type { OrderItem } from '../src/lib/types'

const items: OrderItem[] = [
  {
    product_code: 'P004',
    product_name: 'ادسليكس بي 9 Adsliex P9',
    area_m2: 100,
    quantity: 34,
    unit_price_egp: 600,
    line_total_egp: 20400,
  },
  {
    product_code: 'P008',
    product_name: 'كيرابوكسي kerpoxy',
    area_m2: 100,
    quantity: 4,
    unit_price_egp: 2550,
    line_total_egp: 10200,
  },
]

const message = buildOrderMessage({
  storeName: 'بلو تريد BlueTrade',
  customerName: 'مصطفى',
  customerPhone: '01035502772',
  customerAddress: 'القاهرة',
  notes: 'الدور الرابع',
  items,
  total: 30600,
})

describe('رسالة واتساب', () => {
  it('بتشمل الاسم والكمية والمساحة والإجمالي', () => {
    expect(message).toContain('مصطفى')
    expect(message).toContain('ادسليكس بي 9 Adsliex P9')
    expect(message).toContain('34 شيكارة')
    expect(message).toContain('100 م²')
    expect(message).toContain('30600')
    expect(message).toContain('الدور الرابع')
  })

  it('بتوضح إن تكلفة النقل تتأكد على واتساب', () => {
    expect(message).toContain(NO_SHIPPING_NOTE)
    expect(message).toContain('تكلفة النقل تُؤكد على واتساب')
  })

  it('بتظبط رقم الموبايل المصري', () => {
    expect(normalizePhone('01035502772')).toBe('201035502772')
    expect(normalizePhone('+20 1035502772')).toBe('201035502772')
    expect(normalizePhone('00201035502772')).toBe('201035502772')
  })

  it('لينك wa.me بيتعمل بالرقم والرسالة متشفّرة', () => {
    const url = buildWhatsAppUrl('01035502772', message)
    expect(url.startsWith('https://wa.me/201035502772?text=')).toBe(true)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(message)
  })
})
