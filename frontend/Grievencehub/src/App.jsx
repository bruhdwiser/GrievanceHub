import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { StudentDashboard } from './pages/StudentDashboard';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

// Route Guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/" />;
  
  const roleName = typeof user.role === 'object' ? user.role.name : user.role;
  if (!allowedRoles.includes(roleName)) {
    // Redirect to proper dashboard if trying to access unauthorized route
    if (roleName === 'STUDENT') return <Navigate to="/student" />;
    if (roleName === 'FACULTY') return <Navigate to="/faculty" />;
    if (roleName === 'ADMIN') return <Navigate to="/admin" />;
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            !user ? <HomePage /> : (
              <Navigate to={
                (typeof user.role === 'object' ? user.role.name : user.role) === 'STUDENT' ? '/student' :
                (typeof user.role === 'object' ? user.role.name : user.role) === 'FACULTY' ? '/faculty' :
                '/admin'
              } />
            )
          }
        />

        <Route
          path="/auth"
          element={
            !user ? <AuthPage /> : (
              <Navigate to={
                (typeof user.role === 'object' ? user.role.name : user.role) === 'STUDENT' ? '/student' :
                (typeof user.role === 'object' ? user.role.name : user.role) === 'FACULTY' ? '/faculty' :
                '/admin'
              } />
            )
          }
        />
        
        <Route 
          path="/student" 
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/faculty" 
          element={
            <ProtectedRoute allowedRoles={['FACULTY']}>
              <FacultyDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
