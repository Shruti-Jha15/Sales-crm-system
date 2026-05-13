import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MdChevronRight, MdSearch } from 'react-icons/md';
import Sidebar from './Sidebar';
import './Layout.css';

const pageTitles = {
  '/': 'Dashboard',
  '/leads': 'Leads',
  '/employees': 'Employees',
  '/settings': 'Settings',
};

const Layout = () => {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
  const [search, setSearch] = useState('');

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-wrapper">
        <div className="top-navbar">
          <div className="navbar-search">
            <MdSearch className="navbar-search-icon" />
            <input
              type="text"
              placeholder="Search here..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="breadcrumb">
          <span className="breadcrumb-text">Home</span>
          <MdChevronRight className="breadcrumb-chevron" />
          <span className="breadcrumb-text">{pageTitle}</span>
        </div>
        <main className="main-content">
          <Outlet context={{ search }} />
        </main>
      </div>
    </div>
  );
};

export default Layout;
