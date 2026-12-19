import { useSyncExternalStore } from 'react'
import type { OrderItem } from './types'

let items: OrderItem[] = []
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export const cart = {
  get(): OrderItem[] {
    return items
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  add(item: OrderItem) {
    items = [...items, item]
    emit()
  },
  removeAt(index: number) {
    items = items.filter((_, i) => i !== index)
    emit()
  },
  clear() {
    items = []
    emit()
  },
}

export function useCart(): OrderItem[] {
  return useSyncExternalStore(cart.subscribe, cart.get, cart.get)
}
