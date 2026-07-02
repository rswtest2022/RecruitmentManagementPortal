import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FaTachometerAlt, FaUser, FaFileAlt, FaBell, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const CandidateLayout = () => {
  const { candidateUser, candidateLogout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await candidateLogout();
    navigate('/candidate/login');
  };

  return (
    <div className="candidate-portal-bg min-vh-100">
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark" style={{ background: 'linear-gradient(90deg, #4f46e5, #4338ca)' }}>
        <div className="container">
          <a className="navbar-brand fw-bold" href="/candidate/dashboard">
            Candidate Portal
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#candidateNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="candidateNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li className="nav-item">
                <NavLink to="/candidate/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}>
                  <FaTachometerAlt className="me-1" /> Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/candidate/application" className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}>
                  <FaFileAlt className="me-1" /> Application
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/candidate/profile" className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}>
                  <FaUser className="me-1" /> Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/candidate/notifications" className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}>
                  <FaBell className="me-1" /> Notifications
                </NavLink>
              </li>
              <li className="nav-item">
                <button className="btn btn-outline-light btn-sm ms-lg-2" onClick={handleLogout}>
                  <FaSignOutAlt className="me-1" /> Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <Outlet />
      </div>
    </div>
  );
};

export default CandidateLayout;