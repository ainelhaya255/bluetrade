import type { Catalog, Category, Product } from './types'

/** تصحيح إملائي للعرض بس — بيانات القاعدة ما تتغيرش */
const CATEGORY_FIXES: Array<[RegExp, string]> = [
  [/سقيه/g, 'سقية'],
  [/مونه/g, 'مونة'],
  [/خرسانه/g, 'خرسانة'],
  [/لتجهز/g, 'لتجهيز'],
  [/ارضيات/g, 'أرضيات'],
  [/الاسمنتي/g, 'الإسمنتي'],
]

export function categoryLabel(name: string): string {
  return CATEGORY_FIXES.reduce((out, [re, rep]) => out.replace(re, rep), name || '')
}

export function productImage(code: string): string {
  return `./products/${code}.png`
}

/** المنتج المخفي أو اللي مالوش سعر أو شركته موقوفة مش بيظهر للعميل */
export function visibleProducts(catalog: Catalog): Product[] {
  const activeBrands = new Set(catalog.brands.filter((b) => b.is_active).map((b) => b.id))
  return catalog.products
    .filter(
      (p) =>
        p.is_active &&
        typeof p.price_egp === 'number' &&
        p.price_egp > 0 &&
        (activeBrands.size === 0 || activeBrands.has(p.brand_id)),
    )
    .slice()
    .sort((a, b) => a.code.localeCompare(b.code, 'en'))
}

/** الأقسام اللي فيها منتجات ظاهرة بس */
export function activeCategories(catalog: Catalog, products: Product[]): Category[] {
  const used = new Set(products.map((p) => p.category_id).filter(Boolean) as string[])
  return catalog.categories.filter((c) => used.has(c.id)).sort((a, b) => a.sort_order - b.sort_order)
}

/** صورة القسم = صورة أول منتج ظاهر فيه (مش صورة مخترعة) */
export function categoryImage(products: Product[], categoryId: string): string | null {
  const first = products.find((p) => p.category_id === categoryId)
  return first ? productImage(first.code) : null
}

export function findByCode(catalog: Catalog, code: string): Product | null {
  return catalog.products.find((p) => p.code.toLowerCase() === code.toLowerCase()) ?? null
}

export function similarProducts(catalog: Catalog, product: Product, limit = 4): Product[] {
  return visibleProducts(catalog)
    .filter((p) => p.code !== product.code && p.category_id === product.category_id)
    .slice(0, limit)
}
