import { useEffect, useState } from 'react'
import AdminApp from './admin/AdminApp'
import CartSheet from './components/CartSheet'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import BottomBar from './components/BottomBar'
import WhatsAppFab from './components/WhatsAppFab'
import { ErrorState, PageSkeleton } from './components/Skeletons'
import { parseRoute } from './lib/routes'
import { useCatalog } from './lib/useCatalog'
import BrandsPage from './pages/BrandsPage'
import HomePage from './pages/HomePage'
import ProductPage from './pages/ProductPage'
import StorePage from './pages/StorePage'

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export default function App() {
  const hash = useHashRoute()
  const route = parseRoute(hash)
  const { catalog, error, retry } = useCatalog()
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])

  if (route.name === 'admin') return <AdminApp />

  if (error) {
    return (
      <div className="app">
        <SiteHeader route={route} storeName="بلو تريد BlueTrade" whatsapp="" onOpenCart={() => setCartOpen(true)} />
        <ErrorState onRetry={retry} />
      </div>
    )
  }

  if (!catalog) {
    return (
      <div className="app">
        <SiteHeader route={route} storeName="بلو تريد BlueTrade" whatsapp="" onOpenCart={() => setCartOpen(true)} />
        <PageSkeleton />
      </div>
    )
  }

  return (
    <div className="app">
      <SiteHeader
        route={route}
        storeName={catalog.settings.store_name}
        whatsapp={catalog.settings.whatsapp_orders}
        onOpenCart={() => setCartOpen(true)}
      />
      {route.name === 'home' && <HomePage catalog={catalog} />}
      {route.name === 'store' && <StorePage catalog={catalog} category={route.category} />}
      {route.name === 'product' && <ProductPage catalog={catalog} code={route.code} />}
      {route.name === 'brands' && <BrandsPage catalog={catalog} />}
      <SiteFooter catalog={catalog} />
      <BottomBar whatsapp={catalog.settings.whatsapp_orders} onOpenCart={() => setCartOpen(true)} />
      <WhatsAppFab phone={catalog.settings.whatsapp_orders} message="عايز أستفسر عن منتجات ماباي" />
      {cartOpen && <CartSheet catalog={catalog} onClose={() => setCartOpen(false)} />}
    </div>
  )
}
