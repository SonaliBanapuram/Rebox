import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          ♻️ ReBox
        </Link>
        
        <ul className="navbar-menu">
          <li>
            <Link to="/" className="navbar-link">Home</Link>
          </li>
          {user && (
            <>
              <li>
                <Link to="/browse" className="navbar-link">Browse Items</Link>
              </li>
              <li>
                <Link to="/add-item" className="navbar-link">Add Item</Link>
              </li>
              <li>
                <Link to="/profile" className="navbar-link">Profile</Link>
              </li>
            </>
          )}
        </ul>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="navbar-user">👋 {user.name}</span>
              <button onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/signup" className="btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
