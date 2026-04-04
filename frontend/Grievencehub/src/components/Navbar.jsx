import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LiquidButton } from './LiquidButton';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const roleName = typeof user?.role === 'object' ? user?.role?.name : user?.role;

  if (!user) return null;

  return (
    <div className="navbar">
      <div className="container navbar-inner">
        <div className="brand">GrievanceHub</div>
        <div className="navbar-actions">
          <ThemeToggle />
          <span className="navbar-user">
            {user.fullName || user.username}
            <span className="navbar-role">{roleName}</span>
          </span>
          <LiquidButton variant="danger" onClick={logout}>Sign out</LiquidButton>
        </div>
      </div>
    </div>
  );
};
