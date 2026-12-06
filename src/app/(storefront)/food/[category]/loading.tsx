export default function CategoryLoading() {
  return <main className="loading-shell page-width" aria-busy="true" aria-label="در حال بارگذاری دسته‌بندی">
    <div className="skeleton-line loading-heading" />
    <div className="skeleton-block loading-banner" />
    <div className="loading-grid">{Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><div className="skeleton-block loading-image" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}</div>
  </main>;
}
