import { links } from '../lib/routes'
import { money } from '../lib/format'
import {
  activeCategories,
  categoryImage,
  categoryLabel,
  productImage,
  visibleProducts,
} from '../lib/selectors'
import ProductCard from '../components/ProductCard'
import type { Catalog } from '../lib/types'

export default function HomePage({ catalog }: { catalog: Catalog }) {
  const products = visibleProducts(catalog)
  const categories = activeCategories(catalog, products)
  const hero = products[0]
  const featured = products.slice(0, 8)
  const brand = catalog.brands.find((b) => b.is_active)

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="kicker">ماباي الأصلية — أسعار الشركة</span>
          <h1>كل حاجة ماباي لمونة وسيراميك بأسعار الشركة</h1>
          <p>
            {products.length} منتج ماباي بسعر الشركة، حاسبة كمية على مقاس المساحة، والطلب على واتساب في دقيقة.
          </p>
          <div className="hero-actions">
            <a className="btn" href={links.store()}>اتفرج على المتجر</a>
            {hero && <a className="btn ghost-light" href={links.product(hero.code)}>اطلب الآن</a>}
          </div>
        </div>
        {hero && (
          <div className="hero-media">
            <img src={productImage(hero.code)} alt={hero.name} />
            <div className="hero-tag">
              <b>{hero.name}</b>
              <span>{money(hero.price_egp)} / شيكارة</span>
            </div>
          </div>
        )}
      </section>

      <div className="container">
        <div className="stats-row">
          <div className="stat-pill"><b>{products.length}</b><span>منتج متاح</span></div>
          <div className="stat-pill"><b>{categories.length}</b><span>قسم</span></div>
          <div className="stat-pill"><b>ماباي</b><span>الشركة</span></div>
        </div>

        <section className="section" id="categories">
          <div className="section-head">
            <h2>الأقسام</h2>
            <a className="link-more" href={links.store()}>كل المنتجات</a>
          </div>
          <div className="cat-strip">
            {categories.map((c) => {
              const img = categoryImage(products, c.id)
              const count = products.filter((p) => p.category_id === c.id).length
              return (
                <a className="cat-card" key={c.id} href={links.store(c.id)}>
                  {img && <img src={img} alt="" loading="lazy" />}
                  <span className="cat-name">{categoryLabel(c.name)}</span>
                  <span className="cat-count">{count} منتج</span>
                </a>
              )
            })}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>منتجات مختارة</h2>
            <a className="link-more" href={links.store()}>شوف الكل</a>
          </div>
          <div className="product-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>ليه تشتري مننا</h2>
          </div>
          <div className="why-grid">
            <div className="why-item">
              <span className="why-icon">✓</span>
              <div>
                <b>أسعار الشركة</b>
                <p>الأسعار من ملف أسعار ماباي نفسه، من غير وسيط.</p>
              </div>
            </div>
            <div className="why-item">
              <span className="why-icon">✓</span>
              <div>
                <b>حساب الكمية تلقائي</b>
                <p>اكتب المساحة، والحاسبة تقولك عدد الشكاير بالتقريب لأعلى.</p>
              </div>
            </div>
            <div className="why-item">
              <span className="why-icon">✓</span>
              <div>
                <b>الطلب على واتساب</b>
                <p>من غير تسجيل ولا حساب، الطلب يوصلنا على واتساب على طول.</p>
              </div>
            </div>
            <div className="why-item">
              <span className="why-icon">✓</span>
              <div>
                <b>توصيل يُتفق عليه</b>
                <p>تكلفة النقل تُؤكد على واتساب حسب المكان والكمية.</p>
              </div>
            </div>
          </div>
        </section>

        {brand && (
          <section className="section">
            <div className="section-head">
              <h2>الشركات</h2>
              <a className="link-more" href={links.brands}>كل الشركات</a>
            </div>
            <a className="brand-card" href={links.brands}>
              <div className="brand-card-head">
                <span className="brand-pill">MAPEI</span>
                <b>{brand.name}</b>
              </div>
              <p>{products.length} منتج من ماباي متاحين في المتجر بأسعار الشركة.</p>
            </a>
          </section>
        )}
      </div>
    </main>
  )
}
