import type { Product } from './types'

export const IMPORT_COLUMNS = [
  'code',
  'brand',
  'category',
  'name',
  'weight_text',
  'stock',
  'price_egp',
  'coverage_m2_per_unit',
  'notes',
  'video_url',
  'datasheet_url',
  'is_active',
] as const

export interface ImportRow {
  rowNumber: number
  code: string
  brand: string
  category: string
  name: string
  weight_text: string
  stock: number
  price_egp: number | null
  coverage_m2_per_unit: number | null
  notes: string
  video_url: string
  datasheet_url: string
  is_active: boolean
}

export interface ImportError {
  rowNumber: number
  message: string
}

export interface ImportPlan {
  creates: ImportRow[]
  updates: ImportRow[]
  errors: ImportError[]
  newCategories: string[]
  total: number
}

/** يقرأ CSV بسيط مع دعم علامات التنصيص والسطور الجديدة جوه الخلية و BOM */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }
    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (ch === '\r') {
      // تجاهل
    } else {
      field += ch
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

function toNumber(value: string): number | null {
  const v = (value || '').trim().replace(/,/g, '').replace(/[^\d.\-]/g, '')
  if (v === '' || v === '-' || v === '.') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function toBoolean(value: string): boolean {
  const v = (value || '').trim().toLowerCase()
  return !(v === 'false' || v === '0' || v === 'لا' || v === 'no')
}

/**
 * يقرأ الملف ويتحقق منه. الشركة لازم تكون موجودة، والقسم الجديد بيتعمل تلقائي.
 * رقم الصف في الخطأ هو رقم السطر في الملف (الهيدر = 1).
 */
export function parseImport(text: string, brandNames: string[]): { rows: ImportRow[]; errors: ImportError[] } {
  const table = parseCsv(text)
  const errors: ImportError[] = []
  const rows: ImportRow[] = []
  if (table.length === 0) {
    return { rows, errors: [{ rowNumber: 1, message: 'الملف فاضي' }] }
  }

  const header = table[0].map((h) => h.trim().toLowerCase())
  const missing = IMPORT_COLUMNS.filter((c) => !header.includes(c))
  if (missing.length > 0) {
    return { rows, errors: [{ rowNumber: 1, message: `أعمدة ناقصة: ${missing.join(', ')}` }] }
  }
  const idx = (name: string) => header.indexOf(name)
  const known = new Set(brandNames.map((b) => b.trim().toLowerCase()))

  table.slice(1).forEach((cells, i) => {
    const rowNumber = i + 2
    const get = (name: string) => (cells[idx(name)] ?? '').trim()
    const code = get('code')
    const name = get('name')
    const brand = get('brand')

    if (!code) {
      errors.push({ rowNumber, message: 'الكود فاضي' })
      return
    }
    if (!name) {
      errors.push({ rowNumber, message: `الصف ${rowNumber}: الاسم فاضي` })
      return
    }
    if (!brand) {
      errors.push({ rowNumber, message: 'الشركة فاضية' })
      return
    }
    if (!known.has(brand.toLowerCase())) {
      errors.push({ rowNumber, message: `الشركة «${brand}» مش موجودة` })
      return
    }

    const priceRaw = get('price_egp')
    const price = toNumber(priceRaw)
    if (priceRaw !== '' && price === null) {
      errors.push({ rowNumber, message: `السعر «${priceRaw}» مش رقم` })
      return
    }
    const coverageRaw = get('coverage_m2_per_unit')
    const coverage = toNumber(coverageRaw)
    if (coverageRaw !== '' && (coverage === null || coverage <= 0)) {
      errors.push({ rowNumber, message: `معدل الفرد «${coverageRaw}» مش رقم صحيح` })
      return
    }

    rows.push({
      rowNumber,
      code,
      brand,
      category: get('category'),
      name,
      weight_text: get('weight_text'),
      stock: toNumber(get('stock')) ?? 0,
      price_egp: price,
      coverage_m2_per_unit: coverage,
      notes: get('notes'),
      video_url: get('video_url'),
      datasheet_url: get('datasheet_url'),
      is_active: toBoolean(get('is_active')),
    })
  })

  return { rows, errors }
}

/** المنتج بيتعرف بالـ code: الموجود بيتحدّث والجديد بيتضاف */
export function planImport(rows: ImportRow[], existing: Pick<Product, 'code' | 'category_name'>[]): ImportPlan {
  const existingCodes = new Set(existing.map((p) => p.code.trim().toLowerCase()))
  const knownCategories = new Set(
    existing.map((p) => (p.category_name ?? '').trim()).filter((c) => c !== ''),
  )
  const creates: ImportRow[] = []
  const updates: ImportRow[] = []
  const newCategories: string[] = []

  for (const row of rows) {
    const cat = row.category.trim()
    if (cat && !knownCategories.has(cat)) {
      knownCategories.add(cat)
      if (!newCategories.includes(cat)) newCategories.push(cat)
    }
    if (existingCodes.has(row.code.trim().toLowerCase())) updates.push(row)
    else creates.push(row)
  }

  return { creates, updates, errors: [], newCategories, total: creates.length + updates.length }
}

export function applyImport(
  products: Product[],
  plan: ImportPlan,
  brandIdFor: (name: string) => string,
  categoryIdFor: (name: string) => string | null,
): Product[] {
  const next = products.map((p) => ({ ...p }))
  const byCode = new Map(next.map((p) => [p.code.trim().toLowerCase(), p]))

  const toProduct = (row: ImportRow): Product => ({
    id: `imp-${row.code}`,
    code: row.code,
    brand_id: brandIdFor(row.brand),
    category_id: row.category ? categoryIdFor(row.category) : null,
    name: row.name,
    weight_text: row.weight_text,
    stock: row.stock,
    price_egp: row.price_egp,
    coverage_m2_per_unit: row.coverage_m2_per_unit,
    notes: row.notes,
    video_url: row.video_url,
    datasheet_url: row.datasheet_url,
    is_active: row.is_active,
    image_urls: [],
    brand_name: row.brand,
    category_name: row.category,
  })

  for (const row of plan.creates) {
    const product = toProduct(row)
    next.push(product)
    byCode.set(row.code.trim().toLowerCase(), product)
  }
  for (const row of plan.updates) {
    const current = byCode.get(row.code.trim().toLowerCase())
    if (!current) continue
    // الصور مش بتتمسح بالاستيراد
    Object.assign(current, toProduct(row), { id: current.id, image_urls: current.image_urls })
  }
  return next
}

/** يحوّل النص اللي المستخدم هيستورده من Excel: ملف ← حفظ باسم ← CSV UTF-8 */
export function parsePriceText(value: string): number | null {
  return toNumber(value)
}
