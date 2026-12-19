export const money = (n: number | null | undefined): string =>
  n === null || n === undefined ? '—' : `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} جنيه`

/** الرقم المحلي للعرض: 201035502772 ← 01035502772 */
export function phoneDisplay(raw: string): string {
  const d = (raw || '').replace(/\D/g, '')
  if (d.startsWith('20')) return `0${d.slice(2)}`
  return d
}
