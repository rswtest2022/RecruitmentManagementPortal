import { Link } from 'react-router-dom';
import { FaUserTie, FaUserCheck, FaFileAlt, FaChartLine, FaShieldAlt, FaBell, FaArrowRight } from 'react-icons/fa';

const LandingPage = () => {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Hero Section */}
      <section style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)', color: '#fff', padding: '80px 0' }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="fw-bold mb-3" style={{ fontSize: '3rem' }}>Recruitment Management Portal</h1>
              <p className="mb-4" style={{ fontSize: '1.2rem', opacity: 0.9 }}>
                Streamline your hiring process with our enterprise-grade recruitment management system.
                Track candidates, manage applications, and make data-driven hiring decisions.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/login" className="btn btn-light btn-lg fw-semibold px-4">
                  Admin Login <FaArrowRight className="ms-2" />
                </Link>
                <Link to="/candidate/login" className="btn btn-outline-light btn-lg px-4">
                  Candidate Login
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-center d-none d-lg-block">
              <div style={{ fontSize: '12rem', opacity: 0.2 }}>
                <FaUserTie />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Comprehensive Recruitment Solution</h2>
          <div className="row g-4">
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaUserCheck size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Candidate Management</h5>
                <p className="text-muted">Complete CRUD operations with advanced search, filters, and candidate profiles.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaFileAlt size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Application Tracking</h5>
                <p className="text-muted">Full lifecycle tracking from submission to selection with timeline views.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaChartLine size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Analytics & Reports</h5>
                <p className="text-muted">Real-time dashboards with charts, exportable reports in Excel and PDF.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaShieldAlt size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Secure & RBAC</h5>
                <p className="text-muted">Role-based access control with Super Admin, HR Admin, and Recruiter roles.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaBell size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Smart Notifications</h5>
                <p className="text-muted">Email and in-app notifications for registrations, interviews, and status updates.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="text-center p-4 rounded" style={{ background: '#f8fafc', height: '100%' }}>
                <FaUserTie size={48} className="text-primary mb-3" />
                <h5 className="fw-bold">Candidate Portal</h5>
                <p className="text-muted">Self-service portal for candidates to track their application status.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ background: '#1e293b', color: '#fff', padding: '60px 0' }}>
        <div className="container text-center">
          <h2 className="fw-bold mb-3">Ready to Get Started?</h2>
          <p className="mb-4" style={{ opacity: 0.8 }}>Access the admin portal or login as a candidate to track your application.</p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to="/login" className="btn btn-primary btn-lg px-4">Admin Portal</Link>
            <Link to="/candidate/login" className="btn btn-outline-light btn-lg px-4">Candidate Portal</Link>
          </div>
        </div>
      </section>

      <footer className="py-4 text-center" style={{ background: '#0f172a', color: '#64748b' }}>
        <p className="mb-0">&copy; 2026 Recruitment Management Portal. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;