import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b-4 border-indigo-600">
      <div className="flex items-center">
        {/* Search bar can be added here */}
      </div>
      <div className="flex items-center">
        {/* User profile and logout button will go here */}
        <span className="text-gray-600">User Profile</span>
      </div>
    </header>
  );
};

export default Header;
