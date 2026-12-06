export default function ProductLoading() {
  return <main className="loading-shell page-width" aria-busy="true" aria-label="در حال بارگذاری محصول">
    <div className="loading-product"><div className="skeleton-block loading-product-image" /><div className="loading-product-copy"><div className="skeleton-line short" /><div className="skeleton-line loading-heading" /><div className="skeleton-line" /><div className="skeleton-line" /><div className="skeleton-line short" /></div></div>
  </main>;
}
