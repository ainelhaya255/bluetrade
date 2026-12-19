export type Route =
  | { name: 'home' }
  | { name: 'store'; category: string | null }
  | { name: 'product'; code: string }
  | { name: 'brands' }
  | { name: 'admin' }

export function parseRoute(rawHash: string): Route {
  const hash = (rawHash || '').replace(/^#/, '')
  const [path, search] = hash.split('?')
  const params = new URLSearchParams(search ?? '')
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'admin') return { name: 'admin' }
  if (parts[0] === 'brands') return { name: 'brands' }
  if (parts[0] === 'p' && parts[1]) return { name: 'product', code: decodeURIComponent(parts[1]) }
  if (parts[0] === 'store') return { name: 'store', category: params.get('cat') }
  return { name: 'home' }
}

export const links = {
  home: '#/',
  store: (cat?: string | null) => (cat ? `#/store?cat=${encodeURIComponent(cat)}` : '#/store'),
  product: (code: string) => `#/p/${encodeURIComponent(code)}`,
  brands: '#/brands',
  admin: '#/admin',
}
