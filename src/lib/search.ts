/** تطبيع عربي + إنجليزي للبحث: يشيل التشكيل ويوحّد الألف والياء والتاء المربوطة */
export function normalizeText(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/**
 * الأسماء في ملف الأسعار مكتوبة غلط (Adsliex، Kerpond، maplestic).
 * البحث لازم يلاقيها بالاسم الرسمي كمان.
 */
const ALIASES: Array<[string, string]> = [
  ['adsliex', 'adesilex'],
  ['kerpond', 'kerabond'],
  ['maplestic', 'mapelastic'],
  ['kerpoxy', 'kerapoxy'],
  ['planseel', 'planiseal'],
  ['kerflex', 'keraflex'],
  ['mapeset', 'mapeset'],
]

function expand(text: string): string {
  let out = text
  for (const [wrong, right] of ALIASES) {
    if (out.includes(wrong)) out += ' ' + right
  }
  return out
}

export function searchText(product: { code: string; name: string; notes?: string; category_name?: string }): string {
  return expand(
    normalizeText([product.code, product.name, product.notes ?? '', product.category_name ?? ''].join(' ')),
  )
}

export function matchesQuery(
  product: { code: string; name: string; notes?: string; category_name?: string },
  query: string,
): boolean {
  const q = normalizeText(query)
  if (!q) return true
  const haystack = searchText(product)
  return q.split(' ').every((token) => haystack.includes(token))
}
