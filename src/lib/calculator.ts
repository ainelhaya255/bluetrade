import type { Product, OrderItem } from './types'

/**
 * الكمية = تقريب لأعلى (المساحة ÷ معدل الفرد).
 * المنتج اللي مالوش معدل فرد مالوش حاسبة.
 */
export function quantityFor(areaM2: number, coverageM2PerUnit: number | null): number | null {
  if (!Number.isFinite(areaM2) || areaM2 <= 0) return null
  if (!coverageM2PerUnit || coverageM2PerUnit <= 0) return null
  return Math.ceil(areaM2 / coverageM2PerUnit)
}

export function hasCalculator(product: Pick<Product, 'coverage_m2_per_unit'>): boolean {
  return typeof product.coverage_m2_per_unit === 'number' && product.coverage_m2_per_unit > 0
}

export interface LineCalculation {
  area_m2: number
  quantity: number
  unit_price_egp: number | null
  line_total_egp: number | null
}

/** التكلفة = الكمية × السعر الحالي من قاعدة البيانات */
export function calculateLine(
  product: Pick<Product, 'price_egp' | 'coverage_m2_per_unit'>,
  areaM2: number,
): LineCalculation | null {
  const quantity = quantityFor(areaM2, product.coverage_m2_per_unit)
  if (quantity === null) return null
  const unit = typeof product.price_egp === 'number' ? product.price_egp : null
  return {
    area_m2: areaM2,
    quantity,
    unit_price_egp: unit,
    line_total_egp: unit === null ? null : Math.round(quantity * unit * 100) / 100,
  }
}

export function cartTotal(items: OrderItem[]): number {
  return items.reduce((sum, i) => sum + (i.line_total_egp ?? 0), 0)
}

export function isPurchasable(product: Pick<Product, 'is_active' | 'price_egp' | 'brand_name'> & { brand_active?: boolean }): boolean {
  return product.is_active && typeof product.price_egp === 'number' && product.price_egp > 0 && product.brand_active !== false
}
