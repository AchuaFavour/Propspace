import React, { useState } from 'react';
import { useProperties } from '../hooks/useProperties';
import PropertyCard from '../components/properties/PropertyCard';
import FilterBar from '../components/properties/FilterBar';

export default function HomePage() {
  const [filters, setFilters] = useState({});
  const { properties, total, pages, loading, error } = useProperties(filters);
  const [page, setPage] = useState(1);

  const handleFilter = (newFilters) => {
    setPage(1);
    setFilters({ ...newFilters, page: 1 });
  };

  const handlePage = (p) => {
    setPage(p);
    setFilters((f) => ({ ...f, page: p }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <div className="hero">
        <h1>Find Your Perfect Space</h1>
        <p>Thousands of apartments, houses, and studios available for rent or sale.</p>
      </div>

      <div className="page-padding">
        <FilterBar onFilter={handleFilter} />

        <div className="section-header">
          <h2 className="section-title">
            {loading ? 'Loading...' : `${total} Properties Found`}
          </h2>
        </div>

        {loading && (
          <div className="spinner-wrap"><div className="spinner" /></div>
        )}

        {!loading && error && (
          <div className="state-box">
            <span className="state-icon">⚠️</span>
            <div className="state-title">Something went wrong</div>
            <div className="state-desc">{error}</div>
          </div>
        )}

        {!loading && !error && properties.length === 0 && (
          <div className="state-box">
            <span className="state-icon">🔍</span>
            <div className="state-title">No properties found</div>
            <div className="state-desc">Try adjusting your filters to see more results.</div>
          </div>
        )}

        {!loading && !error && properties.length > 0 && (
          <>
            <div className="properties-grid">
              {properties.map((p) => <PropertyCard key={p._id} property={p} />)}
            </div>
            {pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === page ? 'active' : ''}`}
                    onClick={() => handlePage(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
