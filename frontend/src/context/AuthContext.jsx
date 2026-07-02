import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [candidateUser, setCandidateUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin_user');
    const storedCandidate = localStorage.getItem('candidate_user');
    if (storedAdmin) setAdminUser(JSON.parse(storedAdmin));
    if (storedCandidate) setCandidateUser(JSON.parse(storedCandidate));
    setLoading(false);
  }, []);

  // Admin Login
  const adminLogin = async (email, password) => {
    const response = await api.post('/admin/auth/login', { email, password });
    const { token, user } = response.data.data;
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(user));
    setAdminUser(user);
    return response.data;
  };

  // Admin Logout
  const adminLogout = async () => {
    try {
      await api.post('/admin/auth/logout');
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setAdminUser(null);
  };

  // Candidate Login
  const candidateLogin = async (email, password) => {
    const response = await api.post('/candidate/auth/login', { email, password });
    const { token, candidate } = response.data.data;
    localStorage.setItem('candidate_token', token);
    localStorage.setItem('candidate_user', JSON.stringify(candidate));
    setCandidateUser(candidate);
    return response.data;
  };

  // Candidate Logout
  const candidateLogout = async () => {
    try {
      await api.post('/candidate/auth/logout');
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('candidate_token');
    localStorage.removeItem('candidate_user');
    setCandidateUser(null);
  };

  const hasPermission = (permission) => {
    if (!adminUser || !adminUser.permissions) return false;
    return adminUser.permissions.includes(permission);
  };

  const hasRole = (role) => {
    if (!adminUser || !adminUser.roles) return false;
    return adminUser.roles.includes(role);
  };

  const value = {
    adminUser,
    candidateUser,
    loading,
    adminLogin,
    adminLogout,
    candidateLogin,
    candidateLogout,
    hasPermission,
    hasRole,
    setAdminUser,
    setCandidateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};