import React from 'react';

export const MinecraftCard = ({ children, isStone = false, className = '' }) => {
  return (
    <div className={`mc-card ${isStone ? 'mc-card-stone' : 'mc-chest'} ${className}`}>
      {children}
    </div>
  );
};
