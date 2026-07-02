import { useState, useEffect } from 'react';
import { Card, Row, Col, Badge, Button } from 'react-bootstrap';
import { FaUser, FaFileAlt, FaBell, FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, getStatusBadge, getStatusLabel } from '../../utils/helpers';

const CandidateDashboard = () => {
  const { candidateUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await notificationService.candidateUnread();
        setNotifications(response.data.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchNotifications();
  }, []);

  const latestApp = candidateUser?.latest_application;

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Welcome, {candidateUser?.full_name?.split(' ')[0]}!</h4>
          <p className="text-muted mb-0">{candidateUser?.candidate_id}</p>
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col sm={6} lg={3}>
          <Card className="border-0 shadow-sm text-center p-3">
            <FaFileAlt size={32} className="text-primary mx-auto mb-2" />
            <div className="fw-bold fs-5">{candidateUser?.applications?.length || 0}</div>
            <small className="text-muted">Applications</small>
          </Card>
        </Col>
        <Col sm={6} lg={3}>
          <Card className="border-0 shadow-sm text-center p-3">
            <FaClock size={32} className="text-warning mx-auto mb-2" />
            <div className="fw-bold fs-5">{latestApp ? getStatusLabel(latestApp.status) : 'N/A'}</div>
            <small className="text-muted">Current Status</small>
          </Card>
        </Col>
        <Col sm={6} lg={3}>
          <Card className="border-0 shadow-sm text-center p-3">
            <FaBell size={32} className="text-info mx-auto mb-2" />
            <div className="fw-bold fs-5">{notifications.length}</div>
            <small className="text-muted">Unread Notifications</small>
          </Card>
        </Col>
        <Col sm={6} lg={3}>
          <Card className="border-0 shadow-sm text-center p-3">
            <FaUser size={32} className="text-success mx-auto mb-2" />
            <div className="fw-bold fs-5">{candidateUser?.total_experience} yrs</div>
            <small className="text-muted">Experience</small>
          </Card>
        </Col>
      </Row>

      <Row className="g-3">
        <Col lg={7}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Latest Application</h6></Card.Header>
            <Card.Body>
              {latestApp ? (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <strong>{latestApp.application_id}</strong>
                    <Badge bg={getStatusBadge(latestApp.status)}>{getStatusLabel(latestApp.status)}</Badge>
                  </div>
                  {latestApp.interview_scheduled_at && (
                    <div className="alert alert-info">
                      <strong>Interview Scheduled:</strong><br />
                      {formatDateTime(latestApp.interview_scheduled_at)}<br />
                      <small>Type: {latestApp.interview_type} | Location: {latestApp.interview_location}</small>
                    </div>
                  )}
                  {latestApp.remarks && <p className="mb-2"><strong>Remarks:</strong> {latestApp.remarks}</p>}
                  <Link to="/candidate/application" className="btn btn-outline-primary btn-sm">View Details</Link>
                </div>
              ) : (
                <p className="text-muted text-center py-4">No applications yet.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Recent Notifications</h6>
              <Link to="/candidate/notifications" className="btn btn-sm btn-link p-0">View All</Link>
            </Card.Header>
            <Card.Body className="p-0" style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {notifications.length > 0 ? notifications.slice(0, 5).map((n) => (
                <div key={n.id} className="notification-item unread">
                  <strong style={{ fontSize: '0.85rem' }}>{n.data?.title || 'Notification'}</strong>
                  <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>{n.data?.message || ''}</p>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>{formatDateTime(n.created_at)}</small>
                </div>
              )) : <p className="text-muted text-center py-4">No notifications</p>}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CandidateDashboard;