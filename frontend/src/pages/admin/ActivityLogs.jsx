import { useState, useEffect } from 'react';
import { Badge, Form, Row, Col } from 'react-bootstrap';
import { FaHistory } from 'react-icons/fa';
import { activityLogService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/helpers';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const response = await activityLogService.list(params);
      setLogs(response.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const timer = setTimeout(fetchData, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => { fetchData(); }, []);

  const actionColors = {
    login: 'success', logout: 'secondary', create: 'primary', update: 'info',
    delete: 'danger', activate: 'success', deactivate: 'warning', update_status: 'info',
    schedule_interview: 'info', upload_resume: 'primary', download_resume: 'secondary',
  };

  return (
    <div>
      <h4 className="fw-bold mb-4">Activity Logs</h4>
      <div className="filter-card">
        <Row><Col md={6}><Form.Control placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} /></Col></Row>
      </div>
      <div className="data-table">
        {loading ? <LoadingSpinner /> : logs.data && logs.data.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>User</th><th>Action</th><th>Module</th><th>Description</th><th>IP</th><th>Date</th></tr></thead>
              <tbody>
                {logs.data.map((l) => (
                  <tr key={l.id}>
                    <td className="fw-semibold">{l.user?.name || 'System'}</td>
                    <td><Badge bg={actionColors[l.action] || 'secondary'}>{l.action.replace(/_/g, ' ')}</Badge></td>
                    <td>{l.module || 'N/A'}</td>
                    <td style={{ fontSize: '0.85rem' }}>{l.description}</td>
                    <td style={{ fontSize: '0.8rem' }}>{l.ip_address}</td>
                    <td style={{ fontSize: '0.8rem' }}>{formatDateTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon={FaHistory} title="No Activity Logs" />}
      </div>
    </div>
  );
};

export default ActivityLogs;