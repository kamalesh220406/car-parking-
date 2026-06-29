import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, LogIn, LogOut, History, Car, BarChart3, Settings, Crown } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Car size={28} color="#3b82f6" />
        <div>
          <h1>AutoPark</h1>
          <span className="brand-tag">MALL EDITION</span>
        </div>
      </div>

      <ul className="nav-menu">
        <li className="nav-item">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/entry" className={({ isActive }) => (isActive ? 'active' : '')}>
            <LogIn size={20} />
            Car Entry
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/exit" className={({ isActive }) => (isActive ? 'active' : '')}>
            <LogOut size={20} />
            Car Exit
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/history" className={({ isActive }) => (isActive ? 'active' : '')}>
            <History size={20} />
            Parking History
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/analytics" className={({ isActive }) => (isActive ? 'active' : '')}>
            <BarChart3 size={20} />
            Revenue Analytics
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/slots-manage" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Settings size={20} />
            Slot Management
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/reservations" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Crown size={20} />
            VIP Pre-Booking
          </NavLink>
        </li>
      </ul>

      <div className="sidebar-footer">
        <p>&copy; 2026 AutoPark Systems</p>
        <p>MySQL Enterprise Suite v2.0</p>
      </div>
    </aside>
  );
}
