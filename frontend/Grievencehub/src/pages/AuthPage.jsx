import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { LiquidButton } from '../components/LiquidButton';
import { LiquidCard } from '../components/LiquidCard';

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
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
    try {
      if (isLogin) {
        const res = await api.login({ username: formData.username, password: formData.password });
        login(res);
        redirectBasedOnRole(res.role);
      } else {
        const roleMap = { '1': 'STUDENT', '3': 'FACULTY' };

        const res = await api.register({
          username: formData.username,
          password: formData.password,
          email: formData.email,
          fullName: formData.fullName,
          role: roleMap[formData.roleId]
        });

        const normalizedRole = typeof res.role === 'object' ? res.role.name : res.role;
        const normalizedUser = { ...res, role: normalizedRole };
        login(normalizedUser);
        redirectBasedOnRole(normalizedRole);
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
            <input
              name="username"
              placeholder="Username"
              className="liquid-input"
              value={formData.username}
              onChange={handleChange}
              required
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="liquid-input"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {!isLogin && (
              <div className="form-stack">
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  className="liquid-input"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <input
                  name="fullName"
                  placeholder="Full name"
                  className="liquid-input"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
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
