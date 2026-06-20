import React from 'react';
import { Link } from 'react-router-dom';
import { useMyProperties } from '../hooks/useProperties';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const TYPE_EMOJI = { Apartment: '🏢', House: '🏡', Studio: '🛋️' };

export default function DashboardPage() {
  const { user } = useAuth();
  const { properties, loading, error, refetch } = useMyProperties();

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/properties/${id}`);
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete listing.');
    }
  };

  return (
    <div>
      <div className="dashboard-header" style={{ background: '#fff', borderBottom: '1px solid #e8e8f0', padding: '28px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '1.8rem' }}>My Listings</h1>
              <p style={{ color: '#8888aa', fontSize: '0.9rem', marginTop: 4 }}>
                {user?.name || user?.username} · {!loading && `${properties.length} listing${properties.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <Link to="/properties/new" className="btn btn-primary">+ New Listing</Link>
          </div>
        </div>
      </div>

      <div className="page-padding">
        {loading && <div className="spinner-wrap"><div className="spinner" /></div>}

        {!loading && error && (
          <div className="alert alert-error">{error}</div>
        )}

        {!loading && !error && properties.length === 0 && (
          <div className="state-box">
            <span className="state-icon">🏘️</span>
            <div className="state-title">No listings yet</div>
            <div className="state-desc">Create your first property listing and reach potential buyers or renters.</div>
            <Link to="/properties/new" className="btn btn-primary" style={{ marginTop: 16 }}>Create Listing</Link>
          </div>
        )}

        {!loading && !error && properties.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {properties.map((p) => (
              <div key={p._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 20px' }}>
                <div style={{ fontSize: '2.2rem', flexShrink: 0 }}>
                  {p.images?.[0]
                    ? <img src={p.images[0]} alt={p.title} style={{ width: 72, height: 54, objectFit: 'cover', borderRadius: 8 }} />
                    : TYPE_EMOJI[p.type] || '🏠'
                  }
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem' }}>{p.title}</div>
                  <div style={{ fontSize: '0.83rem', color: '#8888aa' }}>📍 {p.city}, {p.country} · {p.type}</div>
                </div>
                <div style={{ fontWeight: 700, color: '#5b4fcf', marginRight: 8 }}>
                  ${p.price.toLocaleString()}
                  {p.listingType === 'rent' ? '/mo' : ''}
                </div>
                <span className={`property-badge badge-${p.listingType}`} style={{ flexShrink: 0 }}>
                  {p.listingType === 'rent' ? 'Rent' : 'Sale'}
                </span>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <Link to={`/properties/${p._id}`} className="btn btn-ghost btn-sm">View</Link>
                  <Link to={`/properties/${p._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
