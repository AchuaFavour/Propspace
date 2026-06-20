import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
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
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to manage your listings.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <div className="form-group">
          <label className="form-label">Email</label>
          <input name="email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="you@example.com" value={form.email} onChange={handleChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} />
          {errors.email && <div className="form-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input name="password" type="password" className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="••••••••" value={form.password} onChange={handleChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} />
          {errors.password && <div className="form-error">{errors.password}</div>}
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }}
          onClick={handleSubmit} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: '#8888aa' }}>
          Don't have an account? <Link to="/register" style={{ color: '#5b4fcf', fontWeight: 500 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
