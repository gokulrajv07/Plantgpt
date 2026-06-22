import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth state from LocalStorage on load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedUser = localStorage.getItem('ikip_user');
      const storedToken = localStorage.getItem('ikip_token');

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
        // Set Axios authorization header globally
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        
        // Optionally verify token freshness against backend /me
        try {
          const res = await axios.get('/api/auth/me');
          setUser(res.data);
          localStorage.setItem('ikip_user', JSON.stringify(res.data));
        } catch (error) {
          console.warn('Session verification failed, logging out.', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: userToken, ...userData } = response.data;
      
      setUser(userData);
      setToken(userToken);
      
      localStorage.setItem('ikip_user', JSON.stringify(userData));
      localStorage.setItem('ikip_token', userToken);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
      return { success: true };
    } catch (error) {
      console.error('Login action error:', error);
      const msg = error.response?.data?.message || 'Invalid credentials or connection error.';
      return { success: false, message: msg };
    }
  };

  // Register handler
  const register = async (username, email, password) => {
    try {
      const response = await axios.post('/api/auth/register', { username, email, password });
      const { token: userToken, ...userData } = response.data;
      
      setUser(userData);
      setToken(userToken);
      
      localStorage.setItem('ikip_user', JSON.stringify(userData));
      localStorage.setItem('ikip_token', userToken);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
      return { success: true };
    } catch (error) {
      console.error('Registration action error:', error);
      const msg = error.response?.data?.message || 'Registration failed.';
      return { success: false, message: msg };
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ikip_user');
    localStorage.removeItem('ikip_token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
