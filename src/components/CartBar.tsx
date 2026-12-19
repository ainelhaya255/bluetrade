import { cartTotal } from '../lib/calculator'
import { useCart } from '../lib/cart-store'
import { money } from '../lib/format'

export default function CartBar({ onOpen }: { onOpen: () => void }) {
  const items = useCart()
  if (items.length === 0) return null
  return (
    <div className="cart-bar">
      <div className="sum">
        {items.length} بند في الطلب
        <b>{money(cartTotal(items))}</b>
      </div>
      <button className="btn" onClick={onOpen}>إتمام الطلب</button>
    </div>
  )
}
