import { calculateLine } from './calculator'
import { cart } from './cart-store'
import type { Product } from './types'

export function addProductToCart(product: Product, areaM2: number): boolean {
  const line = calculateLine(product, areaM2)
  if (!line) return false
  cart.add({
    product_code: product.code,
    product_name: product.name,
    area_m2: line.area_m2,
    quantity: line.quantity,
    unit_price_egp: line.unit_price_egp,
    line_total_egp: line.line_total_egp,
  })
  return true
}
