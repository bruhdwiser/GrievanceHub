/**
 * Validation utilities for authentication forms
 */

export const validateUsername = (username) => {
  if (!username || username.length < 8) {
    return 'Username must be at least 8 characters long';
  }
  return null;
};

export const validatePassword = (password) => {
  const errors = [];

  if (!password) {
    return 'Password is required';
  }

  if (password.length < 8) {
    errors.push('at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('at least 1 uppercase letter');
  }

  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('at least 1 special character (!@#$%^&*)');
  }

  if (errors.length > 0) {
    return `Password must contain: ${errors.join(', ')}`;
  }

  return null;
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};
