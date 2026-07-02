import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Row, Col, Badge, Button, Form, Tabs, Tab } from 'react-bootstrap';
import { FaArrowLeft, FaDownload, FaEdit, FaPowerOff, FaUpload } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { candidateService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate, formatCurrency, getStatusBadge, getStatusLabel, formatDateTime } from '../../utils/helpers';

const CandidateDetail = () => {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [showDeactivate, setShowDeactivate] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await candidateService.get(id);
      setCandidate(response.data.data);
      setEditData(response.data.data);
    } catch (err) {
      toast.error('Failed to load candidate.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleSave = async () => {
    try {
      await candidateService.update(id, editData);
      toast.success('Candidate updated successfully.');
      setEditing(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to update candidate.');
    }
  };

  const handleToggleStatus = async () => {
    try {
      await candidateService.toggleStatus(id);
      toast.success('Status updated.');
      setShowDeactivate(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await candidateService.downloadResume(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = candidate.resume_original_name || 'resume.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to download resume.');
    }
  };

  if (loading) return <LoadingSpinner message="Loading candidate details..." />;
  if (!candidate) return <p className="text-center mt-5">Candidate not found.</p>;

  return (
    <div>
      <Link to="/admin/candidates" className="text-decoration-none mb-3 d-inline-block">
        <FaArrowLeft className="me-1" /> Back to Candidates
      </Link>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">{candidate.full_name}</h4>
          <p className="text-muted mb-0">{candidate.candidate_id} | Registered on {formatDate(candidate.registration_date)}</p>
        </div>
        <div className="d-flex gap-2">
          {candidate.resume_path && (
            <Button variant="outline-success" size="sm" onClick={handleDownload}>
              <FaDownload className="me-1" /> Resume
            </Button>
          )}
          <Button variant={editing ? 'success' : 'outline-primary'} size="sm" onClick={() => editing ? handleSave() : setEditing(true)}>
            <FaEdit className="me-1" /> {editing ? 'Save' : 'Edit'}
          </Button>
          <Button variant="outline-warning" size="sm" onClick={() => setShowDeactivate(true)}>
            <FaPowerOff className="me-1" /> {candidate.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </div>

      <Tabs defaultActiveKey="profile" className="mb-3">
        <Tab eventKey="profile" title="Profile">
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h6 className="fw-bold mb-3 text-primary">Personal Information</h6>
              <Row className="g-3 mb-4">
                <Col md={4}>
                  <small className="text-muted d-block">Full Name</small>
                  {editing ? <Form.Control size="sm" value={editData.full_name || ''} onChange={(e) => setEditData({ ...editData, full_name: e.target.value })} /> : <strong>{candidate.full_name}</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Email</small>
                  <strong>{candidate.email}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Mobile</small>
                  {editing ? <Form.Control size="sm" value={editData.mobile || ''} onChange={(e) => setEditData({ ...editData, mobile: e.target.value })} /> : <strong>{candidate.mobile}</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">WhatsApp</small>
                  <strong>{candidate.whatsapp_number || 'N/A'}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">DOB</small>
                  <strong>{formatDate(candidate.dob)}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Gender</small>
                  <strong>{candidate.gender ? candidate.gender.charAt(0).toUpperCase() + candidate.gender.slice(1) : 'N/A'}</strong>
                </Col>
                <Col md={12}>
                  <small className="text-muted d-block">Address</small>
                  <strong>{candidate.address || 'N/A'}</strong>
                </Col>
              </Row>

              <h6 className="fw-bold mb-3 text-primary">Education</h6>
              <Row className="g-3 mb-4">
                <Col md={4}>
                  <small className="text-muted d-block">Highest Qualification</small>
                  {editing ? <Form.Control size="sm" value={editData.highest_qualification || ''} onChange={(e) => setEditData({ ...editData, highest_qualification: e.target.value })} /> : <strong>{candidate.highest_qualification || 'N/A'}</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Specialization</small>
                  <strong>{candidate.specialization || 'N/A'}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Passing Year</small>
                  <strong>{candidate.passing_year || 'N/A'}</strong>
                </Col>
              </Row>

              <h6 className="fw-bold mb-3 text-primary">Professional Information</h6>
              <Row className="g-3">
                <Col md={4}>
                  <small className="text-muted d-block">Total Experience</small>
                  {editing ? <Form.Control size="sm" type="number" value={editData.total_experience || ''} onChange={(e) => setEditData({ ...editData, total_experience: e.target.value })} /> : <strong>{candidate.total_experience} years</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Current Company</small>
                  {editing ? <Form.Control size="sm" value={editData.current_company || ''} onChange={(e) => setEditData({ ...editData, current_company: e.target.value })} /> : <strong>{candidate.current_company || 'N/A'}</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Current Designation</small>
                  {editing ? <Form.Control size="sm" value={editData.current_designation || ''} onChange={(e) => setEditData({ ...editData, current_designation: e.target.value })} /> : <strong>{candidate.current_designation || 'N/A'}</strong>}
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Current Salary</small>
                  <strong>{candidate.current_salary ? formatCurrency(candidate.current_salary) : 'N/A'}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Expected Salary</small>
                  <strong>{candidate.expected_salary ? formatCurrency(candidate.expected_salary) : 'N/A'}</strong>
                </Col>
                <Col md={4}>
                  <small className="text-muted d-block">Preferred Location</small>
                  <strong>{candidate.preferred_location || 'N/A'}</strong>
                </Col>
                <Col md={12}>
                  <small className="text-muted d-block">Technical Skills</small>
                  <strong>{candidate.technical_skills || 'N/A'}</strong>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="applications" title={`Applications (${candidate.applications?.length || 0})`}>
          {candidate.applications && candidate.applications.length > 0 ? (
            candidate.applications.map((app) => (
              <Card key={app.id} className="border-0 shadow-sm mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <strong>{app.application_id}</strong>
                      <Badge bg={getStatusBadge(app.status)} className="ms-2">{getStatusLabel(app.status)}</Badge>
                    </div>
                    <small className="text-muted">{formatDateTime(app.created_at)}</small>
                  </div>
                  {app.remarks && <p className="mb-2"><strong>Remarks:</strong> {app.remarks}</p>}
                  {app.interview_scheduled_at && (
                    <div className="mb-2">
                      <strong>Interview:</strong> {formatDateTime(app.interview_scheduled_at)} - {app.interview_location} ({app.interview_type})
                    </div>
                  )}
                </Card.Body>
              </Card>
            ))
          ) : <p className="text-muted">No applications yet.</p>}
        </Tab>

        <Tab eventKey="timeline" title="Timeline">
          <Card className="border-0 shadow-sm">
            <Card.Body>
              {candidate.applications && candidate.applications.length > 0 ? (
                <div className="timeline">
                  {candidate.applications.flatMap(a => a.timelines || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((t, i) => (
                    <div key={i} className="timeline-item">
                      <div className="timeline-dot"></div>
                      <div className="d-flex justify-content-between">
                        <strong>{getStatusLabel(t.new_status)}</strong>
                        <small className="text-muted">{formatDateTime(t.created_at)}</small>
                      </div>
                      {t.notes && <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>{t.notes}</p>}
                      {t.previous_status && <small className="text-muted">From: {getStatusLabel(t.previous_status)}</small>}
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted">No timeline data.</p>}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      <ConfirmDialog
        show={showDeactivate}
        title={candidate.status === 'active' ? 'Deactivate Candidate' : 'Activate Candidate'}
        message={`Are you sure you want to ${candidate.status === 'active' ? 'deactivate' : 'activate'} ${candidate.full_name}?`}
        confirmText={candidate.status === 'active' ? 'Deactivate' : 'Activate'}
        confirmVariant="warning"
        onConfirm={handleToggleStatus}
        onCancel={() => setShowDeactivate(false)}
      />
    </div>
  );
};

export default CandidateDetail;