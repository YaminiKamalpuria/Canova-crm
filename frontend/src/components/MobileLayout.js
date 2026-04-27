import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';


export default function MobileLayout() {
  return (
    <div className="mob-app">
      <div style={{ flex: 1 }}><Outlet /></div>
      <nav className="mob-nav">
        <NavLink to="/" end className={({ isActive }) => `mob-nav-item${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              <svg width="22" height="22" fill={isActive?'#3358D4':'none'} stroke={isActive?'#3358D4':'#9CA3AF'} strokeWidth="2" viewBox="0 0 24 24">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              Home
            </>
          )}
        </NavLink>
        <NavLink to="/leads" className={({ isActive }) => `mob-nav-item${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              <svg width="22" height="22" fill="none" stroke={isActive?'#3358D4':'#9CA3AF'} strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Leads
            </>
          )}
        </NavLink>
        <NavLink to="/schedule" className={({ isActive }) => `mob-nav-item${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              <svg width="22" height="22" fill="none" stroke={isActive?'#3358D4':'#9CA3AF'} strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Schedule
            </>
          )}
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `mob-nav-item${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              <svg width="22" height="22" fill="none" stroke={isActive?'#3358D4':'#9CA3AF'} strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              Profile
            </>
          )}
        </NavLink>
      </nav>
    </div>
  );
}
