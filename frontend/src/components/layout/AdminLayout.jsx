import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FaTachometerAlt, FaUsers, FaLink, FaFileAlt, FaUserCog, FaChartBar, FaSignOutAlt, FaBars, FaBell, FaLock, FaHistory } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services';

const AdminLayout = () => {
  const { adminUser, adminLogout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = async () => {
    await adminLogout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: FaTachometerAlt, label: 'Dashboard', permission: 'view dashboard' },
    { to: '/admin/candidates', icon: FaUsers, label: 'Candidates', permission: 'view candidates' },
    { to: '/admin/applications', icon: FaFileAlt, label: 'Applications', permission: 'view applications' },
    { to: '/admin/registration-links', icon: FaLink, label: 'Registration Links', permission: 'view registration-links' },
    { to: '/admin/users', icon: FaUserCog, label: 'User Management', permission: 'view users' },
    { to: '/admin/reports', icon: FaChartBar, label: 'Reports', permission: 'view reports' },
    { to: '/admin/activity-logs', icon: FaHistory, label: 'Activity Logs', permission: 'view activity-logs' },
    { to: '/admin/change-password', icon: FaLock, label: 'Change Password' },
  ];

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h4>Recruitment Portal</h4>
          <small className="text-muted" style={{ color: 'rgba(255,255,255,0.5)' }}>Admin Panel</small>
        </div>
        <nav className="nav flex-column mt-3">
          {navItems.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon /> {item.label}
            </NavLink>
          ))}
          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
            <FaSignOutAlt /> Logout
          </a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content flex-grow-1">
        {/* Top Navbar */}
        <div className="top-navbar d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-link d-md-none p-0" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FaBars size={22} />
            </button>
            <h5 className="mb-0 fw-bold">Admin Dashboard</h5>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="dropdown">
              <button className="btn btn-light position-relative" onClick={() => setShowNotif(!showNotif)}>
                <FaBell />
              </button>
            </div>
            <div className="d-flex align-items-center gap-2">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                style={{ width: '36px', height: '36px', fontSize: '0.85rem', fontWeight: 600 }}>
                {adminUser?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="d-none d-md-block">
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{adminUser?.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{adminUser?.roles?.[0]}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;