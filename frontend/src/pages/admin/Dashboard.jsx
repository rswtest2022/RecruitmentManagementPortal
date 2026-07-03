import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Badge } from 'react-bootstrap';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FaLink, FaUserPlus, FaFileAlt, FaClock, FaCheck, FaTimes, FaBan, FaCalendarAlt, FaStar, FaEye, FaArrowRight } from 'react-icons/fa';
import { dashboardService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, getStatusBadge, getStatusLabel } from '../../utils/helpers';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await dashboardService.getData();
        setData(response.data.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  if (!data) {
    return (
      <div className="text-center py-5">
        <p className="text-muted">Failed to load dashboard data. Please refresh the page.</p>
      </div>
    );
  }

  const { summary, recent_candidates, notifications, monthly_trend } = data;
  const status_counts = summary?.status_counts || {};

  const statusColors = {
    submitted: '#4f46e5', under_review: '#0891b2', pending: '#d97706',
    approved: '#059669', rejected: '#dc2626', cancelled: '#64748b',
    interview_scheduled: '#3b82f6', interview_completed: '#8b5cf6', selected: '#16a34a',
  };

  const chartData = Object.entries(status_counts || {}).map(([key, value]) => ({
    name: getStatusLabel(key), value, key, color: statusColors[key],
  })).filter(item => item.value > 0);

  const statCards = [
    { label: 'Links Generated', value: summary?.total_links ?? 0, icon: FaLink, color: '#4f46e5', bg: '#eef2ff', link: '/admin/registration-links' },
    { label: 'Registrations', value: summary?.total_registrations ?? 0, icon: FaUserPlus, color: '#059669', bg: '#ecfdf5', link: '/admin/candidates' },
    { label: 'Applications', value: summary?.total_applications ?? 0, icon: FaFileAlt, color: '#0891b2', bg: '#ecfeff', link: '/admin/applications' },
    { label: 'Pending', value: status_counts.pending || 0, icon: FaClock, color: '#d97706', bg: '#fffbeb', link: '/admin/applications?status=pending' },
    { label: 'Under Review', value: status_counts.under_review || 0, icon: FaEye, color: '#3b82f6', bg: '#eff6ff', link: '/admin/applications?status=under_review' },
    { label: 'Approved', value: status_counts.approved || 0, icon: FaCheck, color: '#16a34a', bg: '#f0fdf4', link: '/admin/applications?status=approved' },
    { label: 'Rejected', value: status_counts.rejected || 0, icon: FaTimes, color: '#dc2626', bg: '#fef2f2', link: '/admin/applications?status=rejected' },
    { label: 'Cancelled', value: status_counts.cancelled || 0, icon: FaBan, color: '#64748b', bg: '#f8fafc', link: '/admin/applications?status=cancelled' },
    { label: 'Interview Scheduled', value: status_counts.interview_scheduled || 0, icon: FaCalendarAlt, color: '#3b82f6', bg: '#eff6ff', link: '/admin/applications?status=interview_scheduled' },
    { label: 'Selected', value: status_counts.selected || 0, icon: FaStar, color: '#16a34a', bg: '#f0fdf4', link: '/admin/applications?status=selected' },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-0">Dashboard Overview</h4>
          <p className="text-muted mb-0">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/registration-links" className="btn btn-primary btn-sm">
            <FaLink className="me-1" /> Generate Link
          </Link>
          <Link to="/admin/applications" className="btn btn-outline-primary btn-sm">
            <FaFileAlt className="me-1" /> View Applications
          </Link>
        </div>
      </div>

      {/* Clickable Stat Cards */}
      <Row className="g-3 mb-4">
        {statCards.map((card, idx) => (
          <Col key={idx} xs={6} md={4} lg={2} xl={2}>
            <Link to={card.link} className="text-decoration-none">
              <div className="stat-card h-100" style={{ cursor: 'pointer', position: 'relative', transition: 'all 0.3s' }}>
                <div className="d-flex justify-content-between align-items-start">
                  <div className="stat-icon" style={{ background: card.bg, color: card.color }}>
                    <card.icon />
                  </div>
                  <FaArrowRight className="text-muted" style={{ fontSize: '0.7rem', opacity: 0.4 }} />
                </div>
                <div className="stat-value mt-3" style={{ color: card.color }}>{card.value}</div>
                <div className="stat-label">{card.label}</div>
              </div>
            </Link>
          </Col>
        ))}
      </Row>

      <Row className="g-3 mb-4">
        {/* Chart */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 py-3">
              <h6 className="fw-bold mb-0">Application Status Distribution</h6>
            </Card.Header>
            <Card.Body>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                      label={({ name, percent }) => name + ': ' + Math.round(percent * 100) + '%'}>
                      {chartData.map((entry, index) => (
                        <Cell key={'cell-' + index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-muted py-5">No data available</p>}
            </Card.Body>
          </Card>
        </Col>

        {/* Monthly Trend */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 py-3">
              <h6 className="fw-bold mb-0">Monthly Trend (Last 6 Months)</h6>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthly_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="registrations" name="Registrations" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="applications" name="Applications" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-3">
        {/* Recent Registrations */}
        <Col lg={7}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Recent Registrations</h6>
              <Link to="/admin/candidates" className="btn btn-sm btn-link text-decoration-none">View All</Link>
            </Card.Header>
            <Card.Body className="p-0">
              {recent_candidates && recent_candidates.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Name</th><th>Email</th><th>Experience</th><th>Status</th><th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent_candidates.map((c) => (
                        <tr key={c.id}>
                          <td><Link to={'/admin/candidates/' + c.id} className="text-decoration-none fw-semibold">{c.full_name}</Link></td>
                          <td style={{ fontSize: '0.85rem' }}>{c.email}</td>
                          <td>{c.total_experience} yrs</td>
                          <td>{c.latest_application && <Badge bg={getStatusBadge(c.latest_application.status)}>{getStatusLabel(c.latest_application.status)}</Badge>}</td>
                          <td style={{ fontSize: '0.8rem' }}>{formatDate(c.registration_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-center text-muted py-4">No recent registrations</p>}
            </Card.Body>
          </Card>
        </Col>

        {/* Notifications */}
        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-0 py-3">
              <h6 className="fw-bold mb-0">Recent Notifications</h6>
            </Card.Header>
            <Card.Body className="p-0" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {notifications && notifications.length > 0 ? (
                notifications.map((n) => (
                  <div key={n.id} className={'notification-item ' + (!n.read_at ? 'unread' : '')}>
                    <div className="d-flex justify-content-between">
                      <strong style={{ fontSize: '0.85rem' }}>{n.title}</strong>
                      <small className="text-muted" style={{ fontSize: '0.7rem' }}>{formatDateTime(n.created_at)}</small>
                    </div>
                    <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>{n.message}</p>
                  </div>
                ))
              ) : <p className="text-center text-muted py-4">No notifications</p>}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;