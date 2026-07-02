import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Form, Badge, Pagination } from 'react-bootstrap';
import { FaSearch, FaEye, FaDownload } from 'react-icons/fa';
import { candidateService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatCurrency } from '../../utils/helpers';

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 15 };
      if (search) params.search = search;
      if (status) params.status = status;
      const response = await candidateService.list(params);
      setCandidates(response.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, status]);
  useEffect(() => {
    const timer = setTimeout(() => { if (page !== 1) setPage(1); else fetchData(); }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const renderPagination = () => {
    if (!candidates.last_page || candidates.last_page <= 1) return null;
    const items = [];
    for (let i = 1; i <= candidates.last_page; i++) {
      items.push(
        <Pagination.Item key={i} active={i === candidates.current_page} onClick={() => setPage(i)}>
          {i}
        </Pagination.Item>
      );
    }
    return <Pagination className="justify-content-center">{items}</Pagination>;
  };

  return (
    <div>
      <h4 className="fw-bold mb-4">Candidate Management</h4>

      <div className="filter-card">
        <Row className="g-2">
          <Col md={6}>
            <Form.Control placeholder="Search by name, email, mobile, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </Col>
          <Col md={3}>
            <Form.Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Form.Select>
          </Col>
        </Row>
      </div>

      <div className="data-table">
        {loading ? (
          <LoadingSpinner />
        ) : candidates.data && candidates.data.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Candidate ID</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.data.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontSize: '0.8rem' }}>{c.candidate_id}</td>
                    <td>
                      <Link to={`/admin/candidates/${c.id}`} className="text-decoration-none fw-semibold">{c.full_name}</Link>
                    </td>
                    <td>{c.mobile}</td>
                    <td style={{ fontSize: '0.85rem' }}>{c.email}</td>
                    <td>{c.highest_qualification || 'N/A'}</td>
                    <td>{c.total_experience} yrs</td>
                    <td style={{ fontSize: '0.85rem' }}>{formatDate(c.registration_date)}</td>
                    <td>
                      <Badge bg={c.status === 'active' ? 'success' : 'danger'}>
                        {c.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <Link to={`/admin/candidates/${c.id}`} className="btn btn-sm btn-outline-primary me-1">
                        <FaEye />
                      </Link>
                      {c.resume_path && (
                        <button className="btn btn-sm btn-outline-success" title="Has Resume">
                          <FaDownload />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No Candidates Found" message="No candidates match your search criteria." />
        )}
      </div>
      {!loading && renderPagination()}
    </div>
  );
};

export default Candidates;