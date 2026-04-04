import React from 'react';

export const LiquidCard = ({ children, className = '', surface = 'default' }) => {
  const surfaceClass = surface === 'soft' ? 'liquid-card liquid-card-soft' : 'liquid-card';
  return <div className={`${surfaceClass} ${className}`}>{children}</div>;
};
