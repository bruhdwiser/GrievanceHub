import React from 'react';
import { useAuth } from '../context/AuthContext';
import { MinecraftButton } from './MinecraftButton';

export const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="mc-card mc-card-stone" style={{ margin: 0, borderBottom: '4px solid #000' }}>
      <div className="flex justify-between items-center mc-container">
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>🏰 GrievancePortal</h2>
        <div className="flex items-center" style={{ gap: '20px' }}>
          <span style={{ fontSize: '0.8rem' }}>Welcome, {user.fullName || user.username} [{user.role}]</span>
          <MinecraftButton variant="danger" onClick={logout}>🚪 Logout</MinecraftButton>
        </div>
      </div>
    </div>
  );
};
