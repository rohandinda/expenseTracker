import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Create axios instance
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
  });

  // Add request interceptor to include token in every request
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      console.log('🔐 API Request:', config.method?.toUpperCase(), config.url, 'with token:', !!token);
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Check authentication on app start
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    console.log('🔐 Auth Check - Token from localStorage:', token);
    console.log('🔐 Auth Check - User from localStorage:', storedUser);
    
    if (!token) {
      console.log('🔐 No token found, skipping auth check');
      setLoading(false);
      return;
    }

    try {
      console.log('🔐 Making profile request with token...');
      
      // The interceptor will automatically add the Authorization header
      const response = await api.get('/auth/profile');
      console.log('🔐 Auth check SUCCESS - User:', response.data);
      
      // Update state with fresh user data
      setUser(response.data);
      
    } catch (error) {
      console.error('🔐 Auth check FAILED:', error.response?.data || error.message);
      
      // Clear invalid token
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log('🔐 Making login request...');
      
      const response = await api.post('/auth/login', { email, password });
      console.log('🔐 Login response received:', response.data);
      
      const { token, ...userData } = response.data;
      
      // Store token and update state
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      console.error('🔐 Login error:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const register = async (username, email, password) => {
    try {
      const response = await api.post('/auth/register', { 
        username, 
        email, 
        password 
      });
      
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    console.log('🔐 Logging out...');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    api,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};