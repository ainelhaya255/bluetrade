import { useEffect, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { useAdminData } from './useAdminStore'
import ProductsPage from './ProductsPage'
import ImportPage from './ImportPage'
import BrandsPage from './BrandsPage'
import OrdersPage from './OrdersPage'
import SettingsPage from './SettingsPage'

const TABS = [
  { path: '#/admin', label: 'المنتجات' },
  { path: '#/admin/import', label: 'استيراد منتجات' },
  { path: '#/admin/brands', label: 'الشركات' },
  { path: '#/admin/orders', label: 'الطلبات' },
  { path: '#/admin/settings', label: 'الإعدادات' },
]

export default function AdminApp() {
  const [route, setRoute] = useState(window.location.hash || '#/admin')
  const [authed, setAuthed] = useState(!isSupabaseConfigured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const store = useAdminData()

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || '#/admin')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setAuthed(Boolean(data.session)))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(Boolean(session))
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  // بعد الدخول بنعيد قراءة البيانات بصلاحية الأدمن
  useEffect(() => {
    if (authed) store.refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed])

  async function signIn(e: React.FormEvent) {
    e.preventDefault()
    const supabase = getSupabase()
    if (!supabase) return
    setLoginError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setLoginError('الإيميل أو كلمة السر مش صح')
    else setAuthed(true)
  }

  if (!authed) {
    return (
      <div className="container" style={{ maxWidth: 420, paddingTop: 40 }}>
        <div className="panel">
          <h2>دخول الأدمن</h2>
          <form onSubmit={signIn}>
            <div className="field">
              <label htmlFor="email">الإيميل</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
            </div>
            <div className="field">
              <label htmlFor="password">كلمة السر</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
            </div>
            {loginError && <div className="notice error" style={{ marginTop: 12 }}>{loginError}</div>}
            <button className="btn block" style={{ marginTop: 16 }} type="submit">دخول</button>
          </form>
        </div>
      </div>
    )
  }

  const active = TABS.slice().reverse().find((t) => route === t.path || route.startsWith(t.path + '/')) ?? TABS[0]

  return (
    <div className="admin-shell">
      <div className="admin-top">
        <img className="brand-mark" src="./icon-192.png" alt="" width={30} height={30} />
        <h1>بلو تريد — الداشبورد</h1>
        <a className="btn small ghost" href="#/" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.5)', textDecoration: 'none' }}>
          المتجر
        </a>
      </div>

      <nav className="admin-nav">
        {TABS.map((t) => (
          <a key={t.path} href={t.path} className={active.path === t.path ? 'active' : ''}>
            {t.label}
          </a>
        ))}
      </nav>

      <div className="admin-body">
        {!store.configured && (
          <div className="notice warn">
            <b>وضع تجربة محلي — مفيش Supabase متوصل.</b> البيانات بتتحفظ في المتصفح بس.
            <div style={{ marginTop: 6, fontSize: 12 }}>
              عشان النسخة الحقيقية: شغّل <code>supabase/01_schema.sql</code> و<code>supabase/02_seed_products.sql</code>،
              ضيف مستخدم أدمن في جدول <code>admins</code>، وحط <code>VITE_SUPABASE_URL</code> و<code>VITE_SUPABASE_ANON_KEY</code> في <code>.env</code>.
            </div>
          </div>
        )}
        {store.error && <div className="notice error">{store.error}</div>}

        {store.data ? (
          <>
            {active.path === '#/admin' && <ProductsPage store={store} />}
            {active.path === '#/admin/import' && <ImportPage store={store} />}
            {active.path === '#/admin/brands' && <BrandsPage store={store} />}
            {active.path === '#/admin/orders' && <OrdersPage store={store} />}
            {active.path === '#/admin/settings' && <SettingsPage store={store} />}
          </>
        ) : (
          <div className="panel center muted">لحظة…</div>
        )}
      </div>
    </div>
  )
}
