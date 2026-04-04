import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { MinecraftButton } from '../components/MinecraftButton';
import { MinecraftCard } from '../components/MinecraftCard';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    roleId: '1' // 1=STUDENT, 2=ADMIN, 3=FACULTY
  });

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
        const roleMap = { '1': 'STUDENT', '2': 'ADMIN', '3': 'FACULTY' };
        
        const res = await api.register({
          username: formData.username,
          password: formData.password,
          email: formData.email,
          fullName: formData.fullName,
          role: roleMap[formData.roleId]
        });
        
        // Auto-login after register logic... 
        // For simplicity, we just set the login state since we get the user back.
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
    <div className="mc-container flex items-center" style={{ height: '100vh', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '450px' }}>
        <h1 className="text-center mb-4 blockyPulse">🏰 College Portal</h1>
        
        <MinecraftCard>
          <h2 className="text-center">{isLogin ? 'Login' : 'Create Account'}</h2>
          
          {error && <div className="mc-badge badge-pending mb-4 w-full" style={{ display: 'block', backgroundColor: 'var(--mc-redstone)' }}>{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <input 
              name="username" 
              placeholder="Username" 
              className="mc-input" 
              value={formData.username} 
              onChange={handleChange} 
              required
            />
            <input 
              name="password" 
              type="password" 
              placeholder="Password" 
              className="mc-input" 
              value={formData.password} 
              onChange={handleChange}
              required
            />
            
            {!isLogin && (
              <div className="animate-slide-down">
                <input 
                  name="email" 
                  type="email" 
                  placeholder="Email" 
                  className="mc-input" 
                  value={formData.email} 
                  onChange={handleChange}
                  required
                />
                <input 
                  name="fullName" 
                  placeholder="Full Name" 
                  className="mc-input" 
                  value={formData.fullName} 
                  onChange={handleChange}
                  required
                />
                <select 
                  name="roleId" 
                  className="mc-input" 
                  value={formData.roleId} 
                  onChange={handleChange}
                >
                  <option value="1">Student</option>
                  <option value="3">Faculty</option>
                  <option value="2">Admin</option>
                </select>
              </div>
            )}
            
            <MinecraftButton type="submit" variant="primary" className="w-full mt-4" style={{ width: '100%' }}>
              {isLogin ? '🗝️ LOGIN' : '✨ REGISTER'}
            </MinecraftButton>
          </form>
          
          <div className="text-center mt-4">
            <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
            </span>
          </div>
        </MinecraftCard>
      </div>
    </div>
  );
};
