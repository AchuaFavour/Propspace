import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProperty } from '../hooks/useProperties';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const TYPE_EMOJI = { Apartment: '🏢', House: '🏡', Studio: '🛋️' };

export default function PropertyDetailPage() {
  const { id } = useParams();
  const { property, loading, error } = useProperty(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const isAuthor = user && property && property.author._id === user.id;

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this listing?')) return;
    setDeleting(true);
    try {
      await api.delete(`/properties/${id}`);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
      setDeleting(false);
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  if (error) return (
    <div className="page-padding">
      <div className="state-box">
        <span className="state-icon">⚠️</span>
        <div className="state-title">Property not found</div>
        <div className="state-desc">{error}</div>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 12 }}>Browse Listings</Link>
      </div>
    </div>
  );

  return (
    <div className="page-padding">
      <Link to="/" style={{ color: '#8888aa', fontSize: '0.88rem' }}>← Back to listings</Link>

      <div style={{ marginTop: 20 }}>
        <div className="property-detail-img">
          {property.images?.[0]
            ? <img src={property.images[0]} alt={property.title} style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 14 }} />
            : <div style={{ width: '100%', height: 320, background: '#e8e8f0', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                {TYPE_EMOJI[property.type] || '🏠'}
              </div>
          }
        </div>

        <div className="property-detail-grid">
          <div>
            <div className="detail-meta" style={{ marginTop: 16 }}>
              <span className={`property-badge badge-${property.listingType}`}>
                {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
              </span>
              <span className="property-badge badge-type">{property.type}</span>
            </div>
            <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '2rem', marginBottom: 8 }}>{property.title}</h1>
            <div className="detail-location">📍 {property.city}, {property.country}</div>
            <div className="detail-price">
              ${property.price.toLocaleString()}
              {property.listingType === 'rent' && <span style={{ fontSize: '1rem', color: '#8888aa', fontWeight: 400 }}>/month</span>}
            </div>

            <div style={{ marginTop: 24 }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 10, fontFamily: 'Inter' }}>About this property</h3>
              <p style={{ color: '#4a4a6a', lineHeight: 1.7 }}>{property.description}</p>
            </div>

            {property.images?.length > 1 && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 10, fontFamily: 'Inter' }}>Photos</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                  {property.images.slice(1).map((img, i) => (
                    <img key={i} src={img} alt={`view ${i + 2}`}
                      style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 8 }} />
                  ))}
                </div>
              </div>
            )}

            {isAuthor && (
              <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
                <Link to={`/properties/${id}/edit`} className="btn btn-outline">Edit Listing</Link>
                <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting…' : 'Delete Listing'}
                </button>
              </div>
            )}
          </div>

          <div className="contact-card">
            <h3 style={{ marginBottom: 16, fontFamily: 'Inter', fontSize: '1rem' }}>Listed by</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              {property.author.avatar
                ? <img src={property.author.avatar} alt="avatar" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
                : <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#ede9ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: '#5b4fcf', fontWeight: 600 }}>
                    {property.author.username?.[0]?.toUpperCase()}
                  </div>
              }
              <div>
                <div style={{ fontWeight: 600 }}>{property.author.name || property.author.username}</div>
                <div style={{ fontSize: '0.82rem', color: '#8888aa' }}>@{property.author.username}</div>
              </div>
            </div>
            {property.author.phone && (
              <a href={`tel:${property.author.phone}`} className="btn btn-primary" style={{ width: '100%', marginBottom: 8 }}>
                📞 {property.author.phone}
              </a>
            )}
            <div style={{ fontSize: '0.78rem', color: '#8888aa', textAlign: 'center', marginTop: 12 }}>
              Listed {new Date(property.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
