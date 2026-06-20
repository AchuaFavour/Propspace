import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';

const EMPTY_FORM = {
  title: '', description: '', price: '', city: '', country: '',
  type: '', listingType: '', images: '',
};

export default function CreateEditPropertyPage() {
  const { id } = useParams(); // present when editing
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);

  // Load existing property when editing
  useEffect(() => {
    if (!isEditing) return;
    let cancelled = false;
    const fetchProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        if (!cancelled) {
          setForm({
            title: data.title,
            description: data.description,
            price: String(data.price),
            city: data.city,
            country: data.country,
            type: data.type,
            listingType: data.listingType,
            images: data.images?.join(', ') || '',
          });
        }
      } catch (err) {
        if (!cancelled) setApiError('Failed to load property for editing.');
      } finally {
        if (!cancelled) setFetchLoading(false);
      }
    };
    fetchProperty();
    return () => { cancelled = true; };
  }, [id, isEditing]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required.';
    if (!form.description.trim()) e.description = 'Description is required.';
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = 'Enter a valid price.';
    if (!form.city.trim()) e.city = 'City is required.';
    if (!form.country.trim()) e.country = 'Country is required.';
    if (!form.type) e.type = 'Property type is required.';
    if (!form.listingType) e.listingType = 'Listing type is required.';
    return e;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((err) => ({ ...err, [e.target.name]: '' }));
    setApiError('');
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);

    const payload = {
      ...form,
      price: Number(form.price),
      images: form.images ? form.images.split(',').map((s) => s.trim()).filter(Boolean) : [],
    };

    setLoading(true);
    try {
      if (isEditing) {
        await api.put(`/properties/${id}`, payload);
      } else {
        await api.post('/properties', payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to save listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-padding" style={{ maxWidth: 740 }}>
      <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '2rem', marginBottom: 6 }}>
        {isEditing ? 'Edit Listing' : 'New Listing'}
      </h1>
      <p style={{ color: '#8888aa', marginBottom: 28 }}>
        {isEditing ? 'Update the details of your property.' : 'Fill in the details to publish your property.'}
      </p>

      {apiError && <div className="alert alert-error">{apiError}</div>}

      <div className="card" style={{ padding: 32 }}>
        <div className="form-group">
          <label className="form-label">Listing Title *</label>
          <input name="title" className={`form-input ${errors.title ? 'error' : ''}`}
            placeholder="e.g. Modern 2-bed apartment in city centre"
            value={form.title} onChange={handleChange} />
          {errors.title && <div className="form-error">{errors.title}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Description *</label>
          <textarea name="description" className={`form-textarea ${errors.description ? 'error' : ''}`}
            placeholder="Describe the property — size, features, nearby amenities…"
            value={form.description} onChange={handleChange} />
          {errors.description && <div className="form-error">{errors.description}</div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Property Type *</label>
            <select name="type" className={`form-select ${errors.type ? 'error' : ''}`}
              value={form.type} onChange={handleChange}>
              <option value="">Select type</option>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Studio">Studio</option>
            </select>
            {errors.type && <div className="form-error">{errors.type}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Listing Type *</label>
            <select name="listingType" className={`form-select ${errors.listingType ? 'error' : ''}`}
              value={form.listingType} onChange={handleChange}>
              <option value="">Rent or Sale?</option>
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </select>
            {errors.listingType && <div className="form-error">{errors.listingType}</div>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Price (USD) *</label>
          <input name="price" type="number" className={`form-input ${errors.price ? 'error' : ''}`}
            placeholder="e.g. 1500" value={form.price} onChange={handleChange} />
          {errors.price && <div className="form-error">{errors.price}</div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">City *</label>
            <input name="city" className={`form-input ${errors.city ? 'error' : ''}`}
              placeholder="e.g. London" value={form.city} onChange={handleChange} />
            {errors.city && <div className="form-error">{errors.city}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Country *</label>
            <input name="country" className={`form-input ${errors.country ? 'error' : ''}`}
              placeholder="e.g. United Kingdom" value={form.country} onChange={handleChange} />
            {errors.country && <div className="form-error">{errors.country}</div>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Image URLs</label>
          <input name="images" className="form-input"
            placeholder="Comma-separated URLs: https://…, https://…"
            value={form.images} onChange={handleChange} />
          <div style={{ fontSize: '0.78rem', color: '#8888aa', marginTop: 4 }}>Separate multiple image URLs with commas.</div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving…' : isEditing ? 'Save Changes' : 'Publish Listing'}
          </button>
        </div>
      </div>
    </div>
  );
}
