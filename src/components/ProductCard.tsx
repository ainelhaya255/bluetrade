import { hasCalculator } from '../lib/calculator'
import { money } from '../lib/format'
import { links } from '../lib/routes'
import { productImage } from '../lib/selectors'
import type { Product } from '../lib/types'

export default function ProductCard({ product }: { product: Product }) {
  const href = links.product(product.code)
  return (
    <article className="p-card">
      <a className="p-card-media" href={href} aria-label={product.name}>
        <img src={productImage(product.code)} alt={product.name} width={620} height={620} loading="lazy" />
      </a>
      <div className="p-card-body">
        <span className="p-code">{product.code}</span>
        <a className="p-name" href={href}>{product.name}</a>
        <span className="p-weight">{product.weight_text}</span>
        {product.coverage_m2_per_unit ? (
          <span className="p-coverage">الشيكارة تغطي {product.coverage_m2_per_unit} متر مربع</span>
        ) : null}
        <div className="p-price">
          {money(product.price_egp)} <small>/ شيكارة</small>
        </div>
        <a className="btn block" href={href}>
          {hasCalculator(product) ? 'اطلب الآن' : 'تفاصيل المنتج'}
        </a>
      </div>
    </article>
  )
}
