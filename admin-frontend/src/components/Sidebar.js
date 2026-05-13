import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { path: '/', label: 'Dashboard', end: true },
    { path: '/leads', label: 'Leads' },
    { path: '/employees', label: 'Employees' },
    { path: '/settings', label: 'Settings' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-text">CanovaCRM</span>
      </div>

      <div className="sidebar-divider"></div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
