import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Home from './pages/Home';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Notifications from './pages/Notifications';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    // Only authenticate if both token and user exist
    if (token && user) {
      setIsAuthenticated(true);
    } else {
      // Clear any partial data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tweets');
    localStorage.removeItem('notifications');
    setIsAuthenticated(false);
  };

  return (
    <Routes>
      <Route 
        path="/login" 
        element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/home" />} 
      />
      <Route 
        path="/register" 
        element={!isAuthenticated ? <Register onLogin={handleLogin} /> : <Navigate to="/home" />} 
      />
      <Route 
        path="/home" 
        element={isAuthenticated ? <Home onLogout={handleLogout} /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/profile" 
        element={isAuthenticated ? <Profile onLogout={handleLogout} /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/notifications" 
        element={isAuthenticated ? <Notifications onLogout={handleLogout} /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/edit-profile" 
        element={isAuthenticated ? <EditProfile onLogout={handleLogout} /> : <Navigate to="/login" />} 
      />
      <Route path="/" element={<Navigate to={isAuthenticated ? "/home" : "/login"} />} />
    </Routes>
  );
}

export default App;