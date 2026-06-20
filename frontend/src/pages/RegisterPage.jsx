import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '', name: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.username || form.username.length < 3) e.username = 'Username must be at least 3 characters.';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters.';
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

    setLoading(true);
    try {
      await register(form.username, form.email, form.password, form.name);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Start listing properties today — it's free.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Username *</label>
            <input name="username" className={`form-input ${errors.username ? 'error' : ''}`}
              placeholder="johndoe" value={form.username} onChange={handleChange} />
            {errors.username && <div className="form-error">{errors.username}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input name="name" className="form-input" placeholder="John Doe"
              value={form.name} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email *</label>
          <input name="email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="you@example.com" value={form.email} onChange={handleChange} />
          {errors.email && <div className="form-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Password *</label>
          <input name="password" type="password" className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="Min. 6 characters" value={form.password} onChange={handleChange} />
          {errors.password && <div className="form-error">{errors.password}</div>}
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }}
          onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: '#8888aa' }}>
          Already have an account? <Link to="/login" style={{ color: '#5b4fcf', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
