import { getSupabase } from './supabase'
import { loadLocalState, saveLocalState } from './catalog'
import type { Order, OrderItem, OrderStatus } from './types'

export interface NewOrder {
  customer_name: string
  customer_phone: string
  customer_address: string
  notes: string
  items: OrderItem[]
  total_egp: number
}

/**
 * الطلب بيتحفظ في قاعدة البيانات الأول. لو الحفظ فشل، واتساب بيفتح برضه.
 * من غير Supabase بيتحفظ محليًا عشان التجربة.
 */
export async function saveOrder(order: NewOrder): Promise<{ saved: boolean; id: string | null }> {
  const supabase = getSupabase()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({ ...order, status: 'new' })
        .select('id')
        .single()
      if (error || !data) return { saved: false, id: null }
      return { saved: true, id: (data as { id: string }).id }
    } catch {
      return { saved: false, id: null }
    }
  }
  try {
    const state = loadLocalState()
    const id = `local-${Date.now()}`
    const saved: Order = {
      ...order,
      id,
      status: 'new',
      created_at: new Date().toISOString(),
    }
    state.orders.unshift(saved)
    saveLocalState(state)
    return { saved: true, id }
  } catch {
    return { saved: false, id: null }
  }
}

export async function listOrders(): Promise<Order[]> {
  const supabase = getSupabase()
  if (supabase) {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    return (data ?? []) as Order[]
  }
  return loadLocalState().orders
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const supabase = getSupabase()
  if (supabase) {
    await supabase.from('orders').update({ status }).eq('id', id)
    return
  }
  const state = loadLocalState()
  const order = state.orders.find((o) => o.id === id)
  if (order) order.status = status
  saveLocalState(state)
}
