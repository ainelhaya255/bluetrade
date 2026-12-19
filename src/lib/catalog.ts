import seedRows from '../data/products-seed.json'
import { getSupabase, isSupabaseConfigured } from './supabase'
import type { Brand, Catalog, Category, Order, Product, Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  store_name: 'بلو تريد BlueTrade',
  whatsapp_orders: '201035502772',
  whatsapp_support: '',
}

interface SeedRow {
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

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
}

/** يبني كتالوج محلي من ملف المنتجات المدمج — من غير .env */
export function buildLocalCatalog(): Catalog {
  const rows = seedRows as SeedRow[]
  const brandNames = Array.from(new Set(rows.map((r) => r.brand.trim()).filter(Boolean)))
  const brands: Brand[] = brandNames.map((name, i) => ({
    id: `brand-${slugify(name)}`,
    name,
    slug: slugify(name),
    logo_url: null,
    sort_order: i + 1,
    is_active: true,
  }))
  const catNames = Array.from(new Set(rows.map((r) => r.category.trim()).filter(Boolean)))
  const categories: Category[] = catNames.map((name, i) => ({
    id: `cat-${slugify(name)}`,
    name,
    sort_order: i + 1,
  }))

  const brandByName = new Map(brands.map((b) => [b.name, b]))
  const catByName = new Map(categories.map((c) => [c.name, c]))

  const products: Product[] = rows.map((r) => {
    const brand = brandByName.get(r.brand.trim())
    const cat = catByName.get(r.category.trim())
    return {
      id: `seed-${r.code}`,
      code: r.code,
      brand_id: brand ? brand.id : '',
      category_id: cat ? cat.id : null,
      name: r.name,
      weight_text: r.weight_text,
      stock: r.stock,
      price_egp: r.price_egp,
      coverage_m2_per_unit: r.coverage_m2_per_unit,
      notes: r.notes,
      video_url: r.video_url,
      datasheet_url: r.datasheet_url,
      is_active: r.is_active,
      image_urls: [],
      brand_name: r.brand.trim(),
      category_name: r.category.trim(),
    }
  })

  return { brands, categories, products, settings: { ...DEFAULT_SETTINGS }, source: 'local' }
}

/** من غير .env المتجر بيشتغل بالمنتجات المدمجة */
export async function loadCatalog(): Promise<Catalog> {
  const local = buildLocalCatalog()
  const supabase = getSupabase()
  if (!supabase) return local

  try {
    const [brandsRes, catsRes, productsRes, settingsRes] = await Promise.all([
      supabase.from('brands').select('*').order('sort_order'),
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('products').select('*').order('code'),
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    ])
    if (brandsRes.error || productsRes.error) return local

    const brands = (brandsRes.data ?? []) as Brand[]
    const categories = (catsRes.data ?? []) as Category[]
    const brandById = new Map(brands.map((b) => [b.id, b]))
    const catById = new Map(categories.map((c) => [c.id, c]))
    const products = ((productsRes.data ?? []) as Product[]).map((p) => ({
      ...p,
      image_urls: p.image_urls ?? [],
      brand_name: brandById.get(p.brand_id)?.name ?? '',
      category_name: p.category_id ? catById.get(p.category_id)?.name ?? '' : '',
    }))
    const settings = { ...DEFAULT_SETTINGS, ...((settingsRes.data as Partial<Settings> | null) ?? {}) }
    return { brands, categories, products, settings, source: 'supabase' }
  } catch {
    return local
  }
}

/** وضع التجربة المحلي للداشبورد: نفس الشكل، محفوظ في المتصفح */
const LOCAL_KEY = 'bluetrade.local.v1'

export interface LocalState {
  brands: Brand[]
  categories: Category[]
  products: Product[]
  settings: Settings
  orders: Order[]
}

export function loadLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as LocalState
      if (parsed && Array.isArray(parsed.products)) return parsed
    }
  } catch {
    /* أول مرة */
  }
  const base = buildLocalCatalog()
  return { brands: base.brands, categories: base.categories, products: base.products, settings: base.settings, orders: [] }
}

export function saveLocalState(state: LocalState): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state))
  } catch {
    /* التخزين مقفول */
  }
}

export function resetLocalState(): LocalState {
  try {
    localStorage.removeItem(LOCAL_KEY)
  } catch {
    /* ignore */
  }
  return loadLocalState()
}

export { isSupabaseConfigured }
