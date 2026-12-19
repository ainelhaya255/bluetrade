import { useCallback, useEffect, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { loadLocalState, saveLocalState, resetLocalState, buildLocalCatalog } from '../lib/catalog'
import { applyImport, type ImportPlan } from '../lib/csv-import'
import type { Brand, Category, Order, OrderStatus, Product, Settings } from '../lib/types'

export interface AdminData {
  brands: Brand[]
  categories: Category[]
  products: Product[]
  settings: Settings
  orders: Order[]
  source: 'supabase' | 'local'
}

const slug = (name: string) =>
  name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

export function useAdminData() {
  const [data, setData] = useState<AdminData | null>(null)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const supabase = getSupabase()
    if (!supabase) {
      const s = loadLocalState()
      setData({ ...s, source: 'local' })
      return
    }
    try {
      const [brands, cats, products, settings, orders] = await Promise.all([
        supabase.from('brands').select('*').order('sort_order'),
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('products').select('*').order('code'),
        supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
      ])
      if (brands.error || products.error) {
        setError(products.error?.message ?? brands.error?.message ?? 'مشكلة في القراءة')
        return
      }
      const brandList = (brands.data ?? []) as Brand[]
      const catList = (cats.data ?? []) as Category[]
      const brandById = new Map(brandList.map((b) => [b.id, b]))
      const catById = new Map(catList.map((c) => [c.id, c]))
      setData({
        brands: brandList,
        categories: catList,
        products: ((products.data ?? []) as Product[]).map((p) => ({
          ...p,
          image_urls: p.image_urls ?? [],
          brand_name: brandById.get(p.brand_id)?.name ?? '',
          category_name: p.category_id ? catById.get(p.category_id)?.name ?? '' : '',
        })),
        settings: (settings.data as Settings) ?? buildLocalCatalog().settings,
        orders: (orders.data ?? []) as Order[],
        source: 'supabase',
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'مشكلة في الاتصال')
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const writeLocal = useCallback((mutate: (s: ReturnType<typeof loadLocalState>) => void) => {
    const state = loadLocalState()
    mutate(state)
    saveLocalState(state)
    setData({ ...state, source: 'local' })
  }, [])

  const saveProduct = useCallback(
    async (product: Product) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          const idx = state.products.findIndex((p) => p.id === product.id)
          if (idx >= 0) state.products[idx] = product
          else state.products.unshift(product)
        })
        return ''
      }
      const payload = { ...product }
      delete (payload as Partial<Product>).brand_name
      delete (payload as Partial<Product>).category_name
      const { error: err } = product.id.startsWith('new-')
        ? await supabase.from('products').insert({ ...payload, id: undefined })
        : await supabase.from('products').update(payload).eq('id', product.id)
      await refresh()
      return err ? err.message : ''
    },
    [refresh, writeLocal],
  )

  const toggleProduct = useCallback(
    async (product: Product) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          const p = state.products.find((x) => x.id === product.id)
          if (p) p.is_active = !p.is_active
        })
        return
      }
      await supabase.from('products').update({ is_active: !product.is_active }).eq('id', product.id)
      await refresh()
    },
    [refresh, writeLocal],
  )

  const deleteProduct = useCallback(
    async (product: Product) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          state.products = state.products.filter((p) => p.id !== product.id)
        })
        return
      }
      await supabase.from('products').delete().eq('id', product.id)
      await refresh()
    },
    [refresh, writeLocal],
  )

  const importProducts = useCallback(
    async (plan: ImportPlan) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          for (const name of plan.newCategories) {
            if (!state.categories.some((c) => c.name === name)) {
              state.categories.push({ id: `cat-${slug(name)}`, name, sort_order: state.categories.length + 1 })
            }
          }
          const brandIdFor = (name: string) =>
            state.brands.find((b) => b.name.trim() === name.trim())?.id ?? ''
          const catIdFor = (name: string) =>
            state.categories.find((c) => c.name.trim() === name.trim())?.id ?? null
          state.products = applyImport(state.products, plan, brandIdFor, catIdFor)
        })
        return
      }
      const brandRows = (await supabase.from('brands').select('*')).data as Brand[]
      const catRows = (await supabase.from('categories').select('*')).data as Category[]
      const brandIdFor = (name: string) => brandRows.find((b) => b.name.trim() === name.trim())?.id ?? ''
      const catIdFor = async (name: string) => {
        const found = catRows.find((c) => c.name.trim() === name.trim())
        if (found) return found.id
        const { data: created } = await supabase
          .from('categories')
          .insert({ name: name.trim(), sort_order: catRows.length + 1 })
          .select('id')
          .single()
        return (created as { id: string } | null)?.id ?? null
      }

      const toRow = async (row: ImportPlan['creates'][number]) => ({
        code: row.code,
        brand_id: brandIdFor(row.brand),
        category_id: row.category ? await catIdFor(row.category) : null,
        name: row.name,
        weight_text: row.weight_text,
        stock: row.stock,
        price_egp: row.price_egp,
        coverage_m2_per_unit: row.coverage_m2_per_unit,
        notes: row.notes,
        video_url: row.video_url,
        datasheet_url: row.datasheet_url,
        is_active: row.is_active,
      })

      for (const row of plan.creates) {
        await supabase.from('products').insert(await toRow(row))
      }
      for (const row of plan.updates) {
        const body = await toRow(row)
        delete (body as { code?: string }).code
        await supabase.from('products').update(body).eq('code', row.code)
      }
      await refresh()
    },
    [refresh, writeLocal],
  )

  const saveBrand = useCallback(
    async (brand: Brand) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          const idx = state.brands.findIndex((b) => b.id === brand.id)
          if (idx >= 0) state.brands[idx] = brand
          else state.brands.push(brand)
        })
        return
      }
      const payload = { name: brand.name, slug: brand.slug, logo_url: brand.logo_url, sort_order: brand.sort_order, is_active: brand.is_active }
      if (brand.id.startsWith('new-')) await supabase.from('brands').insert(payload)
      else await supabase.from('brands').update(payload).eq('id', brand.id)
      await refresh()
    },
    [refresh, writeLocal],
  )

  const saveSettings = useCallback(
    async (settings: Settings) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          state.settings = settings
        })
        return
      }
      await supabase.from('settings').upsert({ id: 1, ...settings })
      await refresh()
    },
    [refresh, writeLocal],
  )

  const changeOrderStatus = useCallback(
    async (id: string, status: OrderStatus) => {
      const supabase = getSupabase()
      if (!supabase) {
        writeLocal((state) => {
          const order = state.orders.find((o) => o.id === id)
          if (order) order.status = status
        })
        return
      }
      await supabase.from('orders').update({ status }).eq('id', id)
      await refresh()
    },
    [refresh, writeLocal],
  )

  const resetDemo = useCallback(() => {
    const state = resetLocalState()
    setData({ ...state, source: 'local' })
  }, [])

  return {
    data,
    error,
    configured: isSupabaseConfigured,
    refresh,
    saveProduct,
    toggleProduct,
    deleteProduct,
    importProducts,
    saveBrand,
    saveSettings,
    changeOrderStatus,
    resetDemo,
  }
}
