import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export default function DesktopLayout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">Canova<span>CRM</span></div>
        <nav className="sidebar-nav">
          <NavLink to="/"          end className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
          <NavLink to="/leads"         className={({ isActive }) => isActive ? 'active' : ''}>Leads</NavLink>
          <NavLink to="/employees"     className={({ isActive }) => isActive ? 'active' : ''}>Employees</NavLink>
          <NavLink to="/settings"      className={({ isActive }) => isActive ? 'active' : ''}>Settings</NavLink>
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="search-wrap">
            <svg width="16" height="16" fill="none" stroke="#9CA3AF" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input type="text" placeholder="Search here..." />
          </div>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  );
}
