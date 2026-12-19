import { useState } from 'react'
import { addProductToCart } from '../lib/cart-actions'
import { hasCalculator } from '../lib/calculator'
import { money } from '../lib/format'
import { links } from '../lib/routes'
import { categoryLabel, findByCode, productImage, similarProducts, visibleProducts } from '../lib/selectors'
import Calculator from '../components/Calculator'
import ProductCard from '../components/ProductCard'
import type { Catalog, Product } from '../lib/types'

export default function ProductPage({ catalog, code }: { catalog: Catalog; code: string }) {
  const [added, setAdded] = useState(false)
  const product = findByCode(catalog, code)
  const products = visibleProducts(catalog)
  const isVisible = product ? products.some((p) => p.code === product.code) : false

  if (!product || !isVisible) {
    return (
      <main className="container">
        <div className="card center">
          <h2>المنتج مش موجود</h2>
          <p className="muted">يمكن الكود اتغيّر أو المنتج مش متاح دلوقتي.</p>
          <a className="btn block" href={links.store()}>ارجع للمتجر</a>
        </div>
      </main>
    )
  }

  const similar = similarProducts(catalog, product)

  function handleAdd(p: Product, area: number) {
    if (addProductToCart(p, area)) {
      setAdded(true)
      window.setTimeout(() => setAdded(false), 2500)
    }
  }

  return (
    <main className="container">
      <nav className="crumbs" aria-label="مسار">
        <a href={links.store()}>المتجر</a>
        {product.category_id && product.category_name && (
          <>
            <span>/</span>
            <a href={links.store(product.category_id)}>{categoryLabel(product.category_name)}</a>
          </>
        )}
        <span>/</span>
        <span className="crumb-current">{product.name}</span>
      </nav>

      <article className="pdp">
        <div className="pdp-media">
          <img src={productImage(product.code)} alt={product.name} width={620} height={620} />
        </div>

        <div className="pdp-info">
          <span className="p-code">{product.code}</span>
          <h1>{product.name}</h1>
          <div className="pdp-meta">
            {product.brand_name && <span className="badge">{product.brand_name}</span>}
            {product.weight_text && <span className="badge off">{product.weight_text}</span>}
            {hasCalculator(product) && <span className="badge ok">تغطية {product.coverage_m2_per_unit} متر مربع</span>}
          </div>
          <div className="pdp-price">
            {money(product.price_egp)} <small>/ شيكارة</small>
          </div>
          {product.notes && <p className="pdp-notes">{product.notes}</p>}
          <div className="pdp-calc">
            <Calculator product={product} whatsapp={catalog.settings.whatsapp_orders} onAdd={handleAdd} />
            {added && <div className="notice ok" style={{ marginTop: 10 }}>تمت الإضافة للسلة.</div>}
          </div>
        </div>
      </article>

      <section className="section-tight">
        <h2 className="block-title">المواصفات</h2>
        <div className="spec-wrap">
          <table className="spec-table">
            <tbody>
              <tr><th>الكود</th><td>{product.code}</td></tr>
              <tr><th>الشركة</th><td>{product.brand_name || 'غير محدد'}</td></tr>
              <tr><th>القسم</th><td>{product.category_name ? categoryLabel(product.category_name) : 'غير محدد'}</td></tr>
              <tr><th>الوزن / الوحدة</th><td>{product.weight_text || 'غير محدد'}</td></tr>
              <tr>
                <th>معدل الفرد</th>
                <td>{product.coverage_m2_per_unit ? `${product.coverage_m2_per_unit} متر مربع للشيكارة` : 'غير محدد'}</td>
              </tr>
              <tr><th>السعر</th><td>{product.price_egp === null ? 'غير محدد' : `${money(product.price_egp)} / شيكارة`}</td></tr>
              {product.datasheet_url && (
                <tr>
                  <th>الداتا شيت</th>
                  <td>
                    <a href={product.datasheet_url} target="_blank" rel="noopener">تحميل</a>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>منتجات مشابهة</h2>
            <a className="link-more" href={links.store(product.category_id)}>كل القسم</a>
          </div>
          <div className="product-grid">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
