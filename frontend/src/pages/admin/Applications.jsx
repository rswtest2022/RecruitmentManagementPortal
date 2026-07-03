import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Row, Col, Form, Badge, Pagination } from 'react-bootstrap';
import { FaSearch, FaEye, FaFileAlt, FaTimesCircle } from 'react-icons/fa';
import { applicationService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, getStatusBadge, getStatusLabel } from '../../utils/helpers';

const Applications = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || '';
  
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 15 };
      if (search) params.search = search;
      if (status) params.status = status;
      const response = await applicationService.list(params);
      setApps(response.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [page, status]);
  useEffect(() => {
    const timer = setTimeout(() => { if (page !== 1) setPage(1); else fetchData(); }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    setPage(1);
    // Update URL
    if (newStatus) {
      setSearchParams({ status: newStatus });
    } else {
      setSearchParams({});
    }
  };

  const renderPagination = () => {
    if (!apps.last_page || apps.last_page <= 1) return null;
    const items = [];
    for (let i = 1; i <= apps.last_page; i++) {
      items.push(<Pagination.Item key={i} active={i === apps.current_page} onClick={() => setPage(i)}>{i}</Pagination.Item>);
    }
    return <Pagination className="justify-content-center mt-3">{items}</Pagination>;
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h4 className="fw-bold mb-0">Applications</h4>
        {status && (
          <Badge bg="primary" className="py-2 px-3 d-flex align-items-center gap-2" style={{ fontSize: '0.85rem' }}>
            Filtered: {getStatusLabel(status)}
            <FaTimesCircle style={{ cursor: 'pointer' }} onClick={() => handleStatusChange('')} />
          </Badge>
        )}
      </div>

      <div className="filter-card">
        <Row className="g-2">
          <Col md={5}><Form.Control placeholder="Search by name, email, mobile..." value={search} onChange={(e) => setSearch(e.target.value)} /></Col>
          <Col md={3}>
            <Form.Select value={status} onChange={(e) => handleStatusChange(e.target.value)}>
              <option value="">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
              <option value="interview_scheduled">Interview Scheduled</option>
              <option value="interview_completed">Interview Completed</option>
              <option value="selected">Selected</option>
            </Form.Select>
          </Col>
        </Row>
      </div>

      <div className="data-table">
        {loading ? (
          <LoadingSpinner />
        ) : apps.data && apps.data.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>App ID</th><th>Name</th><th>Mobile</th><th>Qualification</th><th>Experience</th>
                  <th>Registered</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.data.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontSize: '0.8rem' }}>{a.application_id}</td>
                    <td>
                      <Link to={'/admin/applications/' + a.id} className="text-decoration-none fw-semibold">
                        {a.candidate?.full_name}
                      </Link>
                    </td>
                    <td>{a.candidate?.mobile}</td>
                    <td>{a.candidate?.highest_qualification || 'N/A'}</td>
                    <td>{a.candidate?.total_experience} yrs</td>
                    <td style={{ fontSize: '0.85rem' }}>{formatDate(a.candidate?.registration_date)}</td>
                    <td><Badge bg={getStatusBadge(a.status)}>{getStatusLabel(a.status)}</Badge></td>
                    <td>
                      <Link to={'/admin/applications/' + a.id} className="btn btn-sm btn-outline-primary"><FaEye /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={FaFileAlt} title="No Applications" message="No applications match your criteria." />
        )}
      </div>
      {!loading && renderPagination()}
    </div>
  );
};

export default Applications;