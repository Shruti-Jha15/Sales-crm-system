import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';
import Sidebar from './Sidebar';
import './Layout.css';

const pageTitles = {
  '/': 'My Leads',
  '/settings': 'Settings',
};

const Layout = () => {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'My Leads';

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-wrapper">
        <div className="top-navbar"></div>
        <div className="breadcrumb">
          <span className="breadcrumb-text">Home</span>
          <MdChevronRight className="breadcrumb-chevron" />
          <span className="breadcrumb-text">{pageTitle}</span>
        </div>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
