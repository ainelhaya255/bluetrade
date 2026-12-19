import { useEffect, useMemo, useState } from 'react'
import { matchesQuery } from '../lib/search'
import { links } from '../lib/routes'
import { activeCategories, categoryImage, categoryLabel, visibleProducts } from '../lib/selectors'
import ProductCard from '../components/ProductCard'
import type { Catalog } from '../lib/types'

export default function StorePage({ catalog, category }: { catalog: Catalog; category: string | null }) {
  const [cat, setCat] = useState<string | null>(category)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setCat(category)
  }, [category])

  const products = useMemo(() => visibleProducts(catalog), [catalog])
  const categories = useMemo(() => activeCategories(catalog, products), [catalog, products])

  const shown = useMemo(
    () => products.filter((p) => (cat ? p.category_id === cat : true) && matchesQuery(p, query)),
    [products, cat, query],
  )

  const activeCategory = categories.find((c) => c.id === cat) ?? null

  return (
    <main className="container">
      <div className="search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم المنتج أو الكود"
          aria-label="بحث"
        />
      </div>

      <section id="categories" className="section-tight">
        <div className="cat-strip">
          <button className={`cat-chip ${cat === null ? 'active' : ''}`} onClick={() => setCat(null)}>
            كل الأقسام
          </button>
          {categories.map((c) => {
            const img = categoryImage(products, c.id)
            return (
              <button
                key={c.id}
                className={`cat-chip ${cat === c.id ? 'active' : ''}`}
                onClick={() => {
                  setCat(c.id)
                  window.location.hash = links.store(c.id)
                }}
              >
                {img && <img src={img} alt="" loading="lazy" />}
                {categoryLabel(c.name)}
              </button>
            )
          })}
        </div>
      </section>

      <div className="store-head">
        <h2>{activeCategory ? categoryLabel(activeCategory.name) : 'المتجر'}</h2>
        <span className="muted">{shown.length} منتج</span>
      </div>

      {shown.length === 0 ? (
        <div className="card center empty-card">
          <div className="state-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>
          <h3>مفيش منتجات مطابقة</h3>
          <p className="muted">جرّب كلمة تانية، أو شوف كل الأقسام.</p>
          <button
            className="btn"
            onClick={() => {
              setQuery('')
              setCat(null)
              window.location.hash = links.store()
            }}
          >
            اعرض كل المنتجات
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  )
}
