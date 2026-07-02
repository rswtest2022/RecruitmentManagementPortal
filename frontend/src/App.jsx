import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import { AuthProvider, useAuth } from './context/AuthContext';

// Admin Layout & Pages
import AdminLayout from './components/layout/AdminLayout';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Candidates from './pages/admin/Candidates';
import CandidateDetail from './pages/admin/CandidateDetail';
import RegistrationLinks from './pages/admin/RegistrationLinks';
import Applications from './pages/admin/Applications';
import ApplicationDetail from './pages/admin/ApplicationDetail';
import Users from './pages/admin/Users';
import Reports from './pages/admin/Reports';
import ChangePassword from './pages/admin/ChangePassword';
import ActivityLogs from './pages/admin/ActivityLogs';

// Candidate Layout & Pages
import CandidateLayout from './components/layout/CandidateLayout';
import CandidateLogin from './pages/candidate/CandidateLogin';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateProfile from './pages/candidate/CandidateProfile';
import CandidateApplication from './pages/candidate/CandidateApplication';
import CandidateNotifications from './pages/candidate/CandidateNotifications';

// Public Pages
import PublicRegistration from './pages/public/PublicRegistration';
import RegistrationSuccess from './pages/public/RegistrationSuccess';
import ForgotPassword from './pages/admin/ForgotPassword';
import LandingPage from './pages/public/LandingPage';

const ProtectedRoute = ({ children }) => {
  const { adminUser } = useAuth();
  if (!adminUser) return <Navigate to="/login" />;
  return children;
};

const CandidateProtectedRoute = ({ children }) => {
  const { candidateUser } = useAuth();
  if (!candidateUser) return <Navigate to="/candidate/login" />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/register/:token" element={<PublicRegistration />} />
      <Route path="/register/success" element={<RegistrationSuccess />} />

      {/* Admin Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin Protected Routes */}
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="candidates/:id" element={<CandidateDetail />} />
        <Route path="registration-links" element={<RegistrationLinks />} />
        <Route path="applications" element={<Applications />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />
        <Route path="users" element={<Users />} />
        <Route path="reports" element={<Reports />} />
        <Route path="activity-logs" element={<ActivityLogs />} />
        <Route path="change-password" element={<ChangePassword />} />
      </Route>

      {/* Candidate Auth */}
      <Route path="/candidate/login" element={<CandidateLogin />} />

      {/* Candidate Protected Routes */}
      <Route path="/candidate" element={<CandidateProtectedRoute><CandidateLayout /></CandidateProtectedRoute>}>
        <Route index element={<Navigate to="/candidate/dashboard" />} />
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="profile" element={<CandidateProfile />} />
        <Route path="application" element={<CandidateApplication />} />
        <Route path="notifications" element={<CandidateNotifications />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;