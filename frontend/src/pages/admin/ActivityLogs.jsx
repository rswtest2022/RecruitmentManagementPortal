import { useState, useEffect } from 'react';
import { Badge, Form, Row, Col, Card, Table } from 'react-bootstrap';
import { FaHistory, FaUser, FaCalendarAlt } from 'react-icons/fa';
import { activityLogService, userService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/helpers';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', user_id: '', start_date: '', end_date: '', module: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.user_id) params.user_id = filters.user_id;
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.module) params.module = filters.module;
      const response = await activityLogService.list(params);
      setLogs(response.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const response = await userService.list({ per_page: 100 });
      setUsers(response.data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => { fetchData(); }, [filters.user_id, filters.start_date, filters.end_date, filters.module]);
  useEffect(() => {
    const timer = setTimeout(fetchData, 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const actionColors = {
    login: 'success', logout: 'secondary', create: 'primary', update: 'info',
    delete: 'danger', activate: 'success', deactivate: 'warning', update_status: 'info',
    schedule_interview: 'info', upload_resume: 'primary', download_resume: 'secondary',
    lock: 'danger', unlock: 'success', reset_password: 'warning',
  };

  const modules = ['auth', 'candidates', 'registration_links', 'applications', 'users', 'roles', 'reports'];

  return (
    <div>
      <h4 className="fw-bold mb-4">Activity Logs</h4>

      <Card className="border-0 shadow-sm mb-3">
        <Card.Body>
          <Row className="g-2">
            <Col md={3}><Form.Control placeholder="Search description..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></Col>
            <Col md={2}>
              <Form.Select value={filters.user_id} onChange={(e) => setFilters({ ...filters, user_id: e.target.value })}>
                <option value="">All Employees</option>
                {users.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </Form.Select>
            </Col>
            <Col md={2}><Form.Select value={filters.module} onChange={(e) => setFilters({ ...filters, module: e.target.value })}>
              <option value="">All Modules</option>
              {modules.map(m => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
            </Form.Select></Col>
            <Col md={2}><Form.Control type="date" value={filters.start_date} onChange={(e) => setFilters({ ...filters, start_date: e.target.value })} title="Start Date" /></Col>
            <Col md={2}><Form.Control type="date" value={filters.end_date} onChange={(e) => setFilters({ ...filters, end_date: e.target.value })} title="End Date" /></Col>
          </Row>
        </Card.Body>
      </Card>

      <div className="data-table">
        {loading ? <LoadingSpinner /> : logs.data && logs.data.length > 0 ? (
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead><tr><th>User</th><th>Action</th><th>Module</th><th>Description</th><th>IP Address</th><th>Date & Time</th></tr></thead>
              <tbody>
                {logs.data.map((l) => (
                  <tr key={l.id}>
                    <td className="fw-semibold"><FaUser className="me-1 text-muted" size={12} />{l.user?.name || 'System'}</td>
                    <td><Badge bg={actionColors[l.action] || 'secondary'} style={{ textTransform: 'capitalize' }}>{l.action.replace(/_/g, ' ')}</Badge></td>
                    <td style={{ fontSize: '0.85rem', textTransform: 'capitalize' }}>{(l.module || 'N/A').replace(/_/g, ' ')}</td>
                    <td style={{ fontSize: '0.85rem' }}>{l.description}</td>
                    <td style={{ fontSize: '0.8rem' }}>{l.ip_address}</td>
                    <td style={{ fontSize: '0.8rem' }}><FaCalendarAlt className="me-1 text-muted" size={10} />{formatDateTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        ) : <EmptyState icon={FaHistory} title="No Activity Logs" message="No logs match your filters." />}
      </div>
    </div>
  );
};

export default ActivityLogs;