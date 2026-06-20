import React from 'react';
import { useNavigate } from 'react-router-dom';

const TYPE_EMOJI = { Apartment: '🏢', House: '🏡', Studio: '🛋️' };

export default function PropertyCard({ property }) {
  const navigate = useNavigate();

  const handleClick = () => navigate(`/properties/${property._id}`);

  return (
    <div className="card property-card" onClick={handleClick} role="article" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      <div className="property-card-img" style={{ position: 'relative' }}>
        {property.images?.[0] ? (
          <img src={property.images[0]} alt={property.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: '3rem' }}>{TYPE_EMOJI[property.type] || '🏠'}</span>
        )}
      </div>
      <div className="property-card-body">
        <div>
          <span className={`property-badge badge-${property.listingType}`}>
            {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          <span className="property-badge badge-type">{property.type}</span>
        </div>
        <div className="property-card-title">{property.title}</div>
        <div className="property-card-location">📍 {property.city}, {property.country}</div>
        <div className="property-card-price">
          ${property.price.toLocaleString()}
          {property.listingType === 'rent' && <span style={{ fontSize: '0.75rem', color: '#8888aa', fontWeight: 400 }}>/mo</span>}
        </div>
      </div>
    </div>
  );
}
