import React, { useState } from 'react';

export default function FilterBar({ onFilter }) {
  const [city, setCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [type, setType] = useState('');
  const [listingType, setListingType] = useState('');

  const handleApply = () => {
    onFilter({ city, minPrice, maxPrice, type, listingType, page: 1 });
  };

  const handleReset = () => {
    setCity(''); setMinPrice(''); setMaxPrice(''); setType(''); setListingType('');
    onFilter({});
  };

  return (
    <div className="filter-bar">
      <div className="form-group">
        <label className="form-label">City</label>
        <input className="form-input" placeholder="e.g. London" value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleApply()} />
      </div>
      <div className="form-group">
        <label className="form-label">Type</label>
        <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="Apartment">Apartment</option>
          <option value="House">House</option>
          <option value="Studio">Studio</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Listing</label>
        <select className="form-select" value={listingType} onChange={(e) => setListingType(e.target.value)}>
          <option value="">Rent & Sale</option>
          <option value="rent">For Rent</option>
          <option value="sale">For Sale</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Min Price ($)</label>
        <input className="form-input" type="number" placeholder="0" value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="form-label">Max Price ($)</label>
        <input className="form-input" type="number" placeholder="No limit" value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)} />
      </div>
      <div className="form-group" style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <button className="btn btn-primary" onClick={handleApply}>Search</button>
        <button className="btn btn-ghost btn-sm" onClick={handleReset}>Reset</button>
      </div>
    </div>
  );
}
