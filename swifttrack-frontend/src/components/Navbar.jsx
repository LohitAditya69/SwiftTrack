import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">⚡ SwiftTrack</Link>
      </div>
      <div className="navbar-links">
        <Link to="/track">Track Package</Link>
        {!token && <Link to="/login">Login</Link>}
        {!token && <Link to="/register">Register</Link>}
        {token && role === 'customer' && <Link to="/dashboard">My Orders</Link>}
        {token && role === 'agent' && <Link to="/agent">My Deliveries</Link>}
        {token && role === 'admin' && <Link to="/admin">Admin Panel</Link>}
        {token && (
          <div className="navbar-user">
            <span>Hi, {name}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;