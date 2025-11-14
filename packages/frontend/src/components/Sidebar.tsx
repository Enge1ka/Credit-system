import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const linkClasses = "flex items-center px-4 py-2 text-gray-700 rounded-md hover:bg-gray-200";
  const activeLinkClasses = "bg-gray-300";

  return (
    <div className="flex flex-col w-64 bg-white border-r">
      <div className="flex items-center justify-center h-16 border-b">
        <h1 className="text-2xl font-bold text-indigo-600">Starlink CMS</h1>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-2">
        <NavLink to="/" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Dashboard
        </NavLink>
        <NavLink to="/clients" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Clients
        </NavLink>
        <NavLink to="/sales" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Sales / Contracts
        </NavLink>
        <NavLink to="/payments/new" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Record Payment
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Reports
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>
          Settings
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
