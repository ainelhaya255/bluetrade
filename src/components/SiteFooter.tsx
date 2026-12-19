import { links } from '../lib/routes'
import { phoneDisplay } from '../lib/format'
import { activeCategories, categoryLabel, visibleProducts } from '../lib/selectors'
import type { Catalog } from '../lib/types'

export default function SiteFooter({ catalog }: { catalog: Catalog }) {
  const products = visibleProducts(catalog)
  const categories = activeCategories(catalog, products).slice(0, 6)
  const orders = catalog.settings.whatsapp_orders

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <img className="brand-mark" src="./icon-192.png" alt="" width={44} height={44} />
          <div>
            <div className="footer-name">{catalog.settings.store_name}</div>
            <div className="footer-line">مواد بناء ماباي بأسعار الشركة</div>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h4>روابط سريعة</h4>
            <a href={links.home}>الرئيسية</a>
            <a href={links.store()}>المتجر</a>
            <a href={links.brands}>الشركات</a>
          </div>
          <div className="footer-col">
            <h4>الأقسام</h4>
            {categories.map((c) => (
              <a key={c.id} href={links.store(c.id)}>{categoryLabel(c.name)}</a>
            ))}
          </div>
          <div className="footer-col">
            <h4>تواصل</h4>
            {orders && (
              <a href={`https://wa.me/${orders}`} target="_blank" rel="noopener">
                واتساب: {phoneDisplay(orders)}
              </a>
            )}
            <span className="footer-note">الشحن يُتفق عليه على واتساب</span>
            <a href={links.admin} className="footer-admin">دخول الإدارة</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">© 2026 {catalog.settings.store_name}. جميع الحقوق محفوظة.</div>
    </footer>
  )
}
