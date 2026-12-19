import { cartTotal } from '../lib/calculator'
import { useCart } from '../lib/cart-store'
import { money } from '../lib/format'

const WA = (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.28 4.86L2 22l5.32-1.32a9.9 9.9 0 0 0 4.72 1.2c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm0 18.06c-1.5 0-2.92-.4-4.16-1.12l-.3-.18-3.16.78.8-3.08-.2-.32a8.06 8.06 0 0 1-1.24-4.28c0-4.46 3.62-8.08 8.08-8.08s8.08 3.62 8.08 8.08-3.62 8.1-8.08 8.1Zm4.44-6.06c-.24-.12-1.44-.7-1.66-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.42-1.34-1.66-.14-.24-.02-.38.1-.5.12-.12.26-.3.38-.46.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.32-.74-1.8-.2-.48-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.72 4.12 3.72.58.24 1.02.38 1.38.5.58.18 1.1.16 1.52.1.46-.08 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
  </svg>
)

export default function BottomBar({
  whatsapp,
  onOpenCart,
}: {
  whatsapp: string
  onOpenCart: () => void
}) {
  const items = useCart()
  const hasItems = items.length > 0

  return (
    <div className={`bottom-bar ${hasItems ? 'with-cart' : ''}`}>
      {whatsapp && (
        <a
          className="bb-wa"
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('عايز أستفسر عن منتجات ماباي')}`}
          target="_blank"
          rel="noopener"
        >
          {WA}
          <span>اطلب على واتساب</span>
        </a>
      )}
      {hasItems && (
        <button className="bb-cart" onClick={onOpenCart}>
          <span className="bb-sum">{items.length} بند · {money(cartTotal(items))}</span>
          <b>إتمام الطلب</b>
        </button>
      )}
    </div>
  )
}
