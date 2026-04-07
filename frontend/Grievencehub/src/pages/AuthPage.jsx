import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { LiquidButton } from '../components/LiquidButton';
import { LiquidCard } from '../components/LiquidCard';
import { validateUsername, validatePassword, validateEmail } from '../utils/validation';

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    roleId: '1' // 1=STUDENT, 3=FACULTY
  });

  useEffect(() => {
    const mode = searchParams.get('mode');
    setIsLogin(mode !== 'register');
  }, [searchParams]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setValidationErrors({});

    const errors = {};

    // Always validate username and password
    const usernameError = validateUsername(formData.username);
    if (usernameError) errors.username = usernameError;

    const passwordError = validatePassword(formData.password);
    if (passwordError) errors.password = passwordError;

    // Validate additional fields for registration
    if (!isLogin) {
      const emailError = validateEmail(formData.email);
      if (emailError) errors.email = emailError;

      if (!formData.fullName || formData.fullName.trim().length === 0) {
        errors.fullName = 'Full name is required';
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      if (isLogin) {
        const res = await api.login({ username: formData.username, password: formData.password });
        login(res);
        redirectBasedOnRole(res.role);
      } else {
        const roleMap = { '1': 'STUDENT', '3': 'FACULTY' };

        await api.register({
          username: formData.username,
          password: formData.password,
          email: formData.email,
          fullName: formData.fullName,
          role: roleMap[formData.roleId]
        });

        // Show success message and redirect to login
        setError('');
        setValidationErrors({});
        alert('Registration successful! Please log in.');
        navigate('/auth');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    }
  };

  const redirectBasedOnRole = (role) => {
    const roleStr = typeof role === 'object' ? role.name : role;
    if (roleStr === 'STUDENT') navigate('/student');
    else if (roleStr === 'FACULTY') navigate('/faculty');
    else if (roleStr === 'ADMIN') navigate('/admin');
    else navigate('/');
  };

  return (
    <div className="auth-page">
      <div className="auth-grid">
        <div className="auth-copy">
          <span className="eyebrow">Secure access</span>
          <h1 className="hero-title">Welcome to GrievanceHub.</h1>
          <p className="hero-subtitle">
            Sign in to manage grievances or create an account to submit new issues.
          </p>
        </div>

        <LiquidCard className="auth-card">
          <div className="auth-toggle">
            <button
              type="button"
              className={isLogin ? 'toggle-button active' : 'toggle-button'}
              onClick={() => setIsLogin(true)}
            >
              Sign in
            </button>
            <button
              type="button"
              className={!isLogin ? 'toggle-button active' : 'toggle-button'}
              onClick={() => setIsLogin(false)}
            >
              Create account
            </button>
          </div>

          {error && <div className="status-pill status-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            <div>
              <input
                name="username"
                placeholder={!isLogin ? "Username (min 8 characters)" : "Username"}
                className="liquid-input"
                value={formData.username}
                onChange={handleChange}
                required
              />
              {!isLogin && validationErrors.username && (
                <p style={{ color: '#f43f5e', fontSize: '0.85rem', marginTop: '4px' }}>
                  {validationErrors.username}
                </p>
              )}
            </div>

            <div>
              <input
                name="password"
                type="password"
                placeholder={!isLogin ? "Password (1 capital, 1 special char: !@#$)" : "Password"}
                className="liquid-input"
                value={formData.password}
                onChange={handleChange}
                required
              />
              {!isLogin && validationErrors.password && (
                <p style={{ color: '#f43f5e', fontSize: '0.85rem', marginTop: '4px' }}>
                  {validationErrors.password}
                </p>
              )}
            </div>

            {!isLogin && (
              <div className="form-stack">
                <div>
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    className="liquid-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                  {validationErrors.email && (
                    <p style={{ color: '#f43f5e', fontSize: '0.85rem', marginTop: '4px' }}>
                      {validationErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    name="fullName"
                    placeholder="Full name"
                    className="liquid-input"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                  {validationErrors.fullName && (
                    <p style={{ color: '#f43f5e', fontSize: '0.85rem', marginTop: '4px' }}>
                      {validationErrors.fullName}
                    </p>
                  )}
                </div>

                <select
                  name="roleId"
                  className="liquid-input"
                  value={formData.roleId}
                  onChange={handleChange}
                >
                  <option value="1">Student</option>
                  <option value="3">Faculty</option>
                </select>
              </div>
            )}

            <LiquidButton type="submit" variant="primary" className="full-width">
              {isLogin ? 'Sign in' : 'Create account'}
            </LiquidButton>
          </form>
        </LiquidCard>
      </div>
    </div>
  );
};
