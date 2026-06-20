import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">Prop<span>Space</span></Link>
        <div className="navbar-links">
          <Link to="/" className="nav-link">Browse</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">My Listings</Link>
              <Link to="/profile" className="nav-link">
                {user.avatar
                  ? <img src={user.avatar} alt="avatar" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }} />
                  : user.username
                }
              </Link>
              <button className="nav-btn outline" onClick={handleLogout}>Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn outline">Sign In</Link>
              <Link to="/register" className="nav-btn">Join Free</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
