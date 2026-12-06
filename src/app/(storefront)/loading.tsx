export default function StorefrontLoading() {
  return <main className="loading-shell page-width" aria-busy="true" aria-label="در حال بارگذاری صفحه">
    <div className="skeleton-block loading-hero" />
    <div className="skeleton-line loading-heading" />
    <div className="loading-grid">{Array.from({ length: 3 }, (_, index) => <div className="skeleton-card" key={index}><div className="skeleton-block loading-image" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}</div>
  </main>;
}
