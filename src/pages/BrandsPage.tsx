import { links } from '../lib/routes'
import { visibleProducts } from '../lib/selectors'
import ProductCard from '../components/ProductCard'
import type { Catalog } from '../lib/types'

export default function BrandsPage({ catalog }: { catalog: Catalog }) {
  const products = visibleProducts(catalog)
  const brands = catalog.brands.filter((b) => b.is_active)

  return (
    <main className="container">
      <div className="page-head">
        <h1>الشركات</h1>
        <p className="muted">كل منتجات المتجر من ماباي، وبأسعار الشركة.</p>
      </div>

      <div className="brand-list">
        {brands.map((b) => {
          const count = products.filter((p) => p.brand_id === b.id).length
          return (
            <article className="brand-card" key={b.id}>
              <div className="brand-card-body">
                <div className="brand-card-head">
                  <span className="brand-pill">MAPEI</span>
                  <b>{b.name}</b>
                </div>
                <p>{count} منتج متاح في المتجر بأسعار الشركة.</p>
                <a className="btn" href={links.store()}>شوف منتجات {b.name.split(' ')[0]}</a>
              </div>
              <div className="brand-tile" aria-hidden="true">
                <span>MAPEI</span>
              </div>
            </article>
          )
        })}
      </div>

      <section className="brand-picks">
        <div className="store-head">
          <h2>منتجات ماباي الأكثر طلبًا</h2>
          <a className="muted" href={links.store()}>كل المنتجات</a>
        </div>
        <div className="product-grid">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  )
}
