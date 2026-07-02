import { useState, useEffect } from 'react';
import { Card, Button } from 'react-bootstrap';
import { FaBell, FaCheckDouble } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { notificationService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/helpers';

const CandidateNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await notificationService.candidateList();
      setNotifications(response.data.data?.data || response.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleMarkAllRead = async () => {
    try { await notificationService.candidateMarkAllAsRead(); toast.success('All marked as read.'); fetchData(); }
    catch (err) { toast.error('Failed.'); }
  };

  const handleMarkRead = async (id) => {
    try { await notificationService.candidateMarkAsRead(id); fetchData(); }
    catch (err) { toast.error('Failed.'); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Notifications</h4>
        <Button variant="outline-primary" size="sm" onClick={handleMarkAllRead}><FaCheckDouble className="me-1" /> Mark All Read</Button>
      </div>
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          {loading ? <LoadingSpinner /> : notifications.length > 0 ? (
            notifications.map((n) => (
              <div key={n.id} className={`notification-item ${n.read_at ? '' : 'unread'}`} onClick={() => !n.read_at && handleMarkRead(n.id)}>
                <div className="d-flex justify-content-between">
                  <strong style={{ fontSize: '0.9rem' }}>{n.data?.title || 'Notification'}</strong>
                  <small className="text-muted" style={{ fontSize: '0.75rem' }}>{formatDateTime(n.created_at)}</small>
                </div>
                <p className="mb-0 text-muted" style={{ fontSize: '0.85rem' }}>{n.data?.message || ''}</p>
              </div>
            ))
          ) : <EmptyState icon={FaBell} title="No Notifications" />}
        </Card.Body>
      </Card>
    </div>
  );
};

export default CandidateNotifications;