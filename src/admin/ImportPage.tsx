import { useState } from 'react'
import { IMPORT_COLUMNS, parseImport, planImport, type ImportError, type ImportPlan } from '../lib/csv-import'
import type { useAdminData } from './useAdminStore'

type Store = ReturnType<typeof useAdminData>

function download(filename: string, text: string) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export default function ImportPage({ store }: { store: Store }) {
  const data = store.data!
  const [plan, setPlan] = useState<ImportPlan | null>(null)
  const [errors, setErrors] = useState<ImportError[]>([])
  const [fileName, setFileName] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')

  async function onFile(file: File | null) {
    if (!file) return
    setDone('')
    setFileName(file.name)
    const text = await file.text()
    const parsed = parseImport(text, data.brands.map((b) => b.name))
    if (parsed.rows.length === 0) {
      setPlan(null)
      setErrors(parsed.errors)
      return
    }
    const p = planImport(parsed.rows, data.products)
    setPlan(p)
    setErrors([...parsed.errors, ...p.errors])
  }

  async function confirmImport() {
    if (!plan) return
    setBusy(true)
    await store.importProducts(plan)
    setBusy(false)
    setDone(`تم: ${plan.creates.length} منتج جديد، ${plan.updates.length} منتج اتحدّث.`)
    setPlan(null)
    setErrors([])
  }

  function exportCurrent() {
    const header = IMPORT_COLUMNS.join(',')
    const rows = data.products.map((p) =>
      [
        p.code,
        p.brand_name ?? data.brands.find((b) => b.id === p.brand_id)?.name ?? '',
        p.category_name ?? '',
        p.name,
        p.weight_text,
        p.stock,
        p.price_egp ?? '',
        p.coverage_m2_per_unit ?? '',
        p.notes,
        p.video_url,
        p.datasheet_url,
        p.is_active,
      ]
        .map(csvCell)
        .join(','),
    )
    download('products-current.csv', [header, ...rows].join('\n'))
  }

  function exportTemplate() {
    download('products-import-template.csv', IMPORT_COLUMNS.join(','))
  }

  return (
    <>
      <div className="panel">
        <h2>استيراد منتجات</h2>
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.9 }}>
          من Excel: <b>ملف ← حفظ باسم ← CSV UTF-8</b>. المنتج بيتعرف بالكود: الموجود بيتحدّث والجديد بيتضاف.
          الشركة لازم تكون موجودة، والقسم الجديد بيتعمل تلقائي. الاستيراد مش بيمسح الصور.
        </p>

        <div className="inline" style={{ marginTop: 12 }}>
          <input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
          <button className="btn small gray" onClick={exportCurrent}>تنزيل المنتجات الحالية</button>
          <button className="btn small gray" onClick={exportTemplate}>قالب فاضي</button>
        </div>

        {fileName && <p className="note">الملف: {fileName}</p>}
        {done && <div className="notice ok">{done}</div>}

        {errors.length > 0 && (
          <div className="notice error">
            <b>{errors.length} صف فيه مشكلة ومش هيتضاف:</b>
            <div className="table-wrap" style={{ marginTop: 8 }}>
              <table>
                <thead>
                  <tr><th>الصف</th><th>المشكلة</th></tr>
                </thead>
                <tbody>
                  {errors.map((e, i) => (
                    <tr key={i}><td className="num">{e.rowNumber}</td><td>{e.message}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {plan && (
          <div className="panel" style={{ marginTop: 12, background: '#fbfdff' }}>
            <div className="stats" style={{ marginBottom: 10 }}>
              <div className="stat"><b>{plan.creates.length}</b><span>جديد</span></div>
              <div className="stat"><b>{plan.updates.length}</b><span>هيتحدّث</span></div>
              <div className="stat"><b>{plan.newCategories.length}</b><span>قسم جديد</span></div>
              <div className="stat"><b>{errors.length}</b><span>أخطاء</span></div>
            </div>
            {plan.newCategories.length > 0 && (
              <p className="note">أقسام هتتعمل: {plan.newCategories.join(' — ')}</p>
            )}
            <button className="btn" disabled={busy} onClick={confirmImport}>
              {busy ? 'بيستورد…' : 'تأكيد الاستيراد'}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
