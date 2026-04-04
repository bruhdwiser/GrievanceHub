import React from 'react';

export const LiquidButton = ({
  children,
  variant = 'default',
  type = 'button',
  onClick,
  className = '',
  disabled = false
}) => {
  const variantClass =
    variant === 'primary'
      ? 'liquid-button liquid-button-primary'
      : variant === 'danger'
        ? 'liquid-button liquid-button-danger'
        : 'liquid-button';

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${variantClass} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  );
};
