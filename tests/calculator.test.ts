import { describe, expect, it } from 'vitest'
import { calculateLine, cartTotal, hasCalculator, quantityFor } from '../src/lib/calculator'
import type { Product } from '../src/lib/types'
import seed from '../src/data/products-seed.json'

const rows = seed as Array<Partial<Product> & { code: string; name: string }>
const find = (code: string) => {
  const row = rows.find((r) => r.code === code)
  if (!row) throw new Error(`منتج مش موجود: ${code}`)
  return row as Product
}

const P9 = find('P004') // ادسليكس بي 9 — معدل الفرد 3
const KERACOLOR = find('P006') // كيرا كلور — 90
const KERAPOXY = find('P008') // كيرابوكسي — 30
const MAPELASTIC = find('P010') // مابلاستيك سمارت — 11

describe('الحاسبة', () => {
  it('Adesilex P9: 100 متر = 34 شيكارة', () => {
    expect(quantityFor(100, P9.coverage_m2_per_unit)).toBe(34)
  })

  it('Keracolor: 100 متر = 2 شيكارة', () => {
    expect(quantityFor(100, KERACOLOR.coverage_m2_per_unit)).toBe(2)
  })

  it('Kerapoxy: 100 متر = 4 شيكارة (معدل الفرد 30)', () => {
    expect(KERAPOXY.coverage_m2_per_unit).toBe(30)
    expect(quantityFor(100, KERAPOXY.coverage_m2_per_unit)).toBe(4)
  })

  it('Mapelastic Smart: 100 متر = 10 شيكارة', () => {
    expect(quantityFor(100, MAPELASTIC.coverage_m2_per_unit)).toBe(10)
  })

  it('9 متر Adesilex P9 = 3 بالظبط من غير تقريب زيادة', () => {
    expect(quantityFor(9, 3)).toBe(3)
  })

  it('التقريب دايمًا لأعلى: 9.5 متر = 4 شيكارة', () => {
    expect(quantityFor(9.5, 3)).toBe(4)
  })

  it('المنتج اللي مالوش معدل فرد مالوش حاسبة', () => {
    const noCoverage = rows.find((r) => !r.coverage_m2_per_unit) as Product
    expect(hasCalculator(noCoverage)).toBe(false)
    expect(calculateLine(noCoverage, 100)).toBeNull()
  })

  it('التكلفة = الكمية × السعر الحالي', () => {
    const line = calculateLine(P9, 100)
    expect(line).not.toBeNull()
    expect(line!.quantity).toBe(34)
    expect(line!.unit_price_egp).toBe(P9.price_egp)
    expect(line!.line_total_egp).toBe(34 * (P9.price_egp as number))
  })

  it('مساحة صفر أو فاضية مالهاش نتيجة، والإجمالي بيجمع البنود', () => {
    expect(calculateLine(P9, 0)).toBeNull()
    expect(quantityFor(Number.NaN, 3)).toBeNull()
    expect(
      cartTotal([
        { product_code: 'P004', product_name: 'x', area_m2: 100, quantity: 34, unit_price_egp: 600, line_total_egp: 20400 },
        { product_code: 'P008', product_name: 'y', area_m2: 100, quantity: 4, unit_price_egp: 2550, line_total_egp: 10200 },
      ]),
    ).toBe(30600)
  })
})
