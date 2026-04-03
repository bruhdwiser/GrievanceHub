import React from 'react';

export const MinecraftButton = ({ 
  children, 
  variant = 'default', // 'default', 'primary', 'danger'
  type = 'button',
  onClick,
  className = '',
  disabled = false
}) => {
  let btnClass = 'mc-btn ';
  if (variant === 'primary') btnClass += 'mc-btn-primary ';
  if (variant === 'danger') btnClass += 'mc-btn-danger ';

  return (
    <button 
      type={type} 
      onClick={onClick} 
      className={`${btnClass} ${className}`}
      disabled={disabled}
      style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
    >
      {children}
    </button>
  );
};
