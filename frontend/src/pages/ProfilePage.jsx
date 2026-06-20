import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function ProfilePage() {
  const { user, updateUserLocally } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMsg, setProfileMsg] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwMsg, setPwMsg] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  const handleProfileChange = (e) => {
    setProfile((f) => ({ ...f, [e.target.name]: e.target.value }));
    setProfileErrors((err) => ({ ...err, [e.target.name]: '' }));
    setProfileMsg('');
  };

  const handleProfileSave = async () => {
    setProfileLoading(true);
    setProfileMsg('');
    try {
      const { data } = await api.put('/users/me', profile);
      updateUserLocally(data);
      setProfileMsg('✓ Profile updated successfully.');
    } catch (err) {
      setProfileMsg('⚠ ' + (err.response?.data?.message || 'Failed to update profile.'));
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePwChange = (e) => {
    setPasswords((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPwErrors((err) => ({ ...err, [e.target.name]: '' }));
    setPwMsg('');
  };

  const validatePassword = () => {
    const e = {};
    if (!passwords.oldPassword) e.oldPassword = 'Current password is required.';
    if (!passwords.newPassword || passwords.newPassword.length < 6) e.newPassword = 'New password must be at least 6 characters.';
    if (passwords.newPassword !== passwords.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  const handlePasswordSave = async () => {
    const e = validatePassword();
    if (Object.keys(e).length) return setPwErrors(e);
    setPwLoading(true);
    setPwMsg('');
    try {
      await api.put('/users/me/password', {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      setPwMsg('✓ Password changed successfully.');
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwMsg('⚠ ' + (err.response?.data?.message || 'Failed to update password.'));
    } finally {
      setPwLoading(false);
    }
  };

  const isSuccess = (msg) => msg.startsWith('✓');

  return (
    <div className="page-padding" style={{ maxWidth: 640 }}>
      <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '2rem', marginBottom: 6 }}>Account Settings</h1>
      <p style={{ color: '#8888aa', marginBottom: 32 }}>Manage your profile and security settings.</p>

      {/* Profile section */}
      <div className="card" style={{ padding: 28, marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.1rem', fontFamily: 'Inter', fontWeight: 600, marginBottom: 20 }}>Profile Information</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#ede9ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: '#5b4fcf', fontWeight: 600, overflow: 'hidden', flexShrink: 0 }}>
            {profile.avatar ? <img src={profile.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{user?.username}</div>
            <div style={{ fontSize: '0.83rem', color: '#8888aa' }}>{user?.email}</div>
          </div>
        </div>

        {profileMsg && (
          <div className={`alert ${isSuccess(profileMsg) ? 'alert-success' : 'alert-error'}`}>{profileMsg}</div>
        )}

        <div className="form-group">
          <label className="form-label">Display Name</label>
          <input name="name" className="form-input" placeholder="Your full name" value={profile.name} onChange={handleProfileChange} />
        </div>
        <div className="form-group">
          <label className="form-label">Contact Phone</label>
          <input name="phone" className="form-input" placeholder="+44 7700 900000" value={profile.phone} onChange={handleProfileChange} />
        </div>
        <div className="form-group">
          <label className="form-label">Avatar URL</label>
          <input name="avatar" className="form-input" placeholder="https://..." value={profile.avatar} onChange={handleProfileChange} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleProfileSave} disabled={profileLoading}>
            {profileLoading ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </div>

      {/* Password section */}
      <div className="card" style={{ padding: 28 }}>
        <h2 style={{ fontSize: '1.1rem', fontFamily: 'Inter', fontWeight: 600, marginBottom: 20 }}>Change Password</h2>

        {pwMsg && (
          <div className={`alert ${isSuccess(pwMsg) ? 'alert-success' : 'alert-error'}`}>{pwMsg}</div>
        )}

        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input name="oldPassword" type="password" className={`form-input ${pwErrors.oldPassword ? 'error' : ''}`}
            placeholder="••••••••" value={passwords.oldPassword} onChange={handlePwChange} />
          {pwErrors.oldPassword && <div className="form-error">{pwErrors.oldPassword}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input name="newPassword" type="password" className={`form-input ${pwErrors.newPassword ? 'error' : ''}`}
            placeholder="Min. 6 characters" value={passwords.newPassword} onChange={handlePwChange} />
          {pwErrors.newPassword && <div className="form-error">{pwErrors.newPassword}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input name="confirmPassword" type="password" className={`form-input ${pwErrors.confirmPassword ? 'error' : ''}`}
            placeholder="Repeat new password" value={passwords.confirmPassword} onChange={handlePwChange} />
          {pwErrors.confirmPassword && <div className="form-error">{pwErrors.confirmPassword}</div>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handlePasswordSave} disabled={pwLoading}>
            {pwLoading ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </div>
    </div>
  );
}
