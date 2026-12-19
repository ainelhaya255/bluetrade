export interface Brand {
  id: string
  name: string
  slug: string
  logo_url: string | null
  sort_order: number
  is_active: boolean
}

export interface Category {
  id: string
  name: string
  sort_order: number
}

export interface Product {
  id: string
  code: string
  brand_id: string
  category_id: string | null
  name: string
  weight_text: string
  stock: number
  price_egp: number | null
  coverage_m2_per_unit: number | null
  notes: string
  video_url: string
  datasheet_url: string
  is_active: boolean
  image_urls: string[]
  brand_name?: string
  category_name?: string
}

export interface OrderItem {
  product_code: string
  product_name: string
  area_m2: number
  quantity: number
  unit_price_egp: number | null
  line_total_egp: number | null
}

export type OrderStatus = 'new' | 'confirmed' | 'delivered' | 'cancelled'

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  customer_address: string
  notes: string
  items: OrderItem[]
  total_egp: number
  status: OrderStatus
  created_at: string
}

export interface Settings {
  store_name: string
  whatsapp_orders: string
  whatsapp_support: string
}

export interface Catalog {
  brands: Brand[]
  categories: Category[]
  products: Product[]
  settings: Settings
  source: 'supabase' | 'local'
}
