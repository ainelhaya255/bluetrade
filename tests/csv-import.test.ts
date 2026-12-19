import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { IMPORT_COLUMNS, applyImport, parseCsv, parseImport, planImport } from '../src/lib/csv-import'
import type { Product } from '../src/lib/types'

const csv = readFileSync(new URL('../data/products-import.csv', import.meta.url), 'utf8')
const BRANDS = ['ماباي Mapei']
const brandIdFor = () => 'brand-mapei'
const catIdFor = (name: string) => `cat-${name}`

function run(text: string, existing: Product[]) {
  const parsed = parseImport(text, BRANDS)
  const plan = planImport(parsed.rows, existing)
  return { parsed, plan }
}

describe('الاستيراد', () => {
  it('الملف فيه 12 عمود بالترتيب الصح', () => {
    const header = parseCsv(csv)[0]
    expect(header).toEqual([...IMPORT_COLUMNS])
  })

  it('الملف الأصلي = 33 منتج من غير أخطاء', () => {
    const { parsed } = run(csv, [])
    expect(parsed.errors).toEqual([])
    expect(parsed.rows).toHaveLength(33)
  })

  it('نفس الملف مرتين = 33 منتج من غير تكرار', () => {
    const first = run(csv, [])
    const afterFirst = applyImport([], first.plan, brandIdFor, catIdFor)
    expect(afterFirst).toHaveLength(33)

    const second = run(csv, afterFirst)
    expect(second.plan.creates).toHaveLength(0)
    expect(second.plan.updates).toHaveLength(33)

    const afterSecond = applyImport(afterFirst, second.plan, brandIdFor, catIdFor)
    expect(afterSecond).toHaveLength(33)
    expect(new Set(afterSecond.map((p) => p.code)).size).toBe(33)
  })

  it('الكود الموجود بيتحدّث مش بيتضاف', () => {
    const existing: Product[] = [
      {
        id: 'seed-P001',
        code: 'P001',
        brand_id: 'brand-mapei',
        category_id: null,
        name: 'اسم قديم',
        weight_text: '',
        stock: 0,
        price_egp: 1,
        coverage_m2_per_unit: null,
        notes: '',
        video_url: '',
        datasheet_url: '',
        is_active: true,
        image_urls: ['old.jpg'],
      },
    ]
    const { plan } = run(csv, existing)
    expect(plan.updates).toHaveLength(1)
    expect(plan.creates).toHaveLength(32)

    const merged = applyImport(existing, plan, brandIdFor, catIdFor)
    const p1 = merged.find((p) => p.code === 'P001')!
    expect(p1.name).not.toBe('اسم قديم')
    expect(p1.image_urls).toEqual(['old.jpg'])
  })

  it('الشركة الغلط والقسم الجديد: خطأ برقم الصف وقسم بيتعمل تلقائي', () => {
    const text = [
      IMPORT_COLUMNS.join(','),
      'X1,شركة مش موجودة,قسم جديد,منتج أ,25 كجم,10,100,3,,,,True',
      'X2,ماباي Mapei,قسم جديد تمامًا,منتج ب,25 كجم,10,200,4,,,,True',
    ].join('\n')
    const { parsed, plan } = run(text, [])
    expect(parsed.errors).toHaveLength(1)
    expect(parsed.errors[0].rowNumber).toBe(2)
    expect(parsed.errors[0].message).toContain('شركة مش موجودة')
    expect(parsed.rows).toHaveLength(1)
    expect(plan.newCategories).toEqual(['قسم جديد تمامًا'])
  })

  it('السعر الغلط بيترفض برقم الصف', () => {
    const text = [
      IMPORT_COLUMNS.join(','),
      'X3,ماباي Mapei,,منتج ج,25 كجم,10,سعر مش رقم,3,,,,True',
    ].join('\n')
    const { parsed } = run(text, [])
    expect(parsed.errors).toHaveLength(1)
    expect(parsed.errors[0].rowNumber).toBe(2)
    expect(parsed.errors[0].message).toContain('مش رقم')
  })
})
