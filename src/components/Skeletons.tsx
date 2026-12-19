export function PageSkeleton() {
  return (
    <div className="skeleton-page" aria-busy="true" aria-label="جاري التحميل">
      <div className="sk sk-hero" />
      <div className="container">
        <div className="sk-row">
          <div className="sk sk-pill" />
          <div className="sk sk-pill" />
          <div className="sk sk-pill" />
        </div>
        <div className="product-grid">
          {[0, 1, 2, 3].map((i) => (
            <div className="sk-card" key={i}>
              <div className="sk sk-media" />
              <div className="sk sk-line" />
              <div className="sk sk-line short" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div className="card center state-card">
        <div className="state-icon">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 8v5" />
            <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>
        <h2>مش قادرين نحمّل المنتجات</h2>
        <p className="muted">جرّب تاني، أو كلّمنا على واتساب ونبعتلك الأسعار.</p>
        <button className="btn block" onClick={onRetry}>حاول تاني</button>
      </div>
    </div>
  )
}
