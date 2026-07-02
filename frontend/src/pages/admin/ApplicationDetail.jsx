import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Row, Col, Badge, Button, Form, Modal, Tabs, Tab } from 'react-bootstrap';
import { FaArrowLeft, FaDownload, FaCalendarAlt, FaCheckCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { applicationService, candidateService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, formatCurrency, getStatusBadge, getStatusLabel } from '../../utils/helpers';

const ApplicationDetail = () => {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showStatus, setShowStatus] = useState(false);
  const [showInterview, setShowInterview] = useState(false);
  const [statusData, setStatusData] = useState({ status: '', remarks: '' });
  const [interviewData, setInterviewData] = useState({ interview_scheduled_at: '', interview_location: '', interview_type: 'online', interview_notes: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await applicationService.get(id);
      setApp(response.data.data);
      setStatusData({ status: response.data.data.status, remarks: '' });
    } catch (err) { toast.error('Failed to load.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleStatusUpdate = async () => {
    try {
      await applicationService.updateStatus(id, statusData);
      toast.success('Status updated.');
      setShowStatus(false);
      fetchData();
    } catch (err) { toast.error('Failed to update.'); }
  };

  const handleScheduleInterview = async () => {
    try {
      await applicationService.scheduleInterview(id, interviewData);
      toast.success('Interview scheduled.');
      setShowInterview(false);
      fetchData();
    } catch (err) { toast.error('Failed to schedule.'); }
  };

  const handleDownload = async () => {
    try {
      const response = await candidateService.downloadResume(app.candidate_id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = app.candidate?.resume_original_name || 'resume.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) { toast.error('Failed to download.'); }
  };

  if (loading) return <LoadingSpinner />;
  if (!app) return <p className="text-center mt-5">Not found.</p>;

  const statusOptions = ['submitted','under_review','pending','approved','rejected','cancelled','interview_scheduled','interview_completed','selected'];

  return (
    <div>
      <Link to="/admin/applications" className="text-decoration-none mb-3 d-inline-block"><FaArrowLeft className="me-1" /> Back</Link>

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold mb-0">{app.candidate?.full_name}</h4>
          <p className="text-muted mb-0">{app.application_id} | <Badge bg={getStatusBadge(app.status)}>{getStatusLabel(app.status)}</Badge></p>
        </div>
        <div className="d-flex gap-2">
          {app.candidate?.resume_path && <Button variant="outline-success" size="sm" onClick={handleDownload}><FaDownload className="me-1" /> Resume</Button>}
          <Button variant="primary" size="sm" onClick={() => setShowStatus(true)}>Update Status</Button>
          <Button variant="info" size="sm" onClick={() => setShowInterview(true)}><FaCalendarAlt className="me-1" /> Schedule Interview</Button>
        </div>
      </div>

      <Row className="g-3">
        <Col lg={7}>
          <Card className="border-0 shadow-sm mb-3">
            <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Candidate Information</h6></Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={6}><small className="text-muted d-block">Email</small><strong>{app.candidate?.email}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Mobile</small><strong>{app.candidate?.mobile}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Qualification</small><strong>{app.candidate?.highest_qualification}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Experience</small><strong>{app.candidate?.total_experience} yrs</strong></Col>
                <Col md={6}><small className="text-muted d-block">Current Company</small><strong>{app.candidate?.current_company}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Designation</small><strong>{app.candidate?.current_designation}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Current Salary</small><strong>{formatCurrency(app.candidate?.current_salary)}</strong></Col>
                <Col md={6}><small className="text-muted d-block">Expected Salary</small><strong>{formatCurrency(app.candidate?.expected_salary)}</strong></Col>
                <Col md={12}><small className="text-muted d-block">Skills</small><strong>{app.candidate?.technical_skills}</strong></Col>
              </Row>
            </Card.Body>
          </Card>

          {app.interview_scheduled_at && (
            <Card className="border-0 shadow-sm mb-3">
              <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Interview Details</h6></Card.Header>
              <Card.Body>
                <p><strong>Date & Time:</strong> {formatDateTime(app.interview_scheduled_at)}</p>
                <p><strong>Type:</strong> {app.interview_type}</p>
                <p><strong>Location:</strong> {app.interview_location}</p>
                {app.interview_notes && <p><strong>Notes:</strong> {app.interview_notes}</p>}
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Application Timeline</h6></Card.Header>
            <Card.Body style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <div className="timeline">
                {app.timelines && [...app.timelines].reverse().map((t, i) => (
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
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Status Update Modal */}
      <Modal show={showStatus} onHide={() => setShowStatus(false)} centered>
        <Modal.Header closeButton><Modal.Title>Update Application Status</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>New Status</Form.Label>
            <Form.Select value={statusData.status} onChange={(e) => setStatusData({ ...statusData, status: e.target.value })}>
              {statusOptions.map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
            </Form.Select>
          </Form.Group>
          <Form.Group><Form.Label>Remarks</Form.Label><Form.Control as="textarea" rows={3} value={statusData.remarks} onChange={(e) => setStatusData({ ...statusData, remarks: e.target.value })} /></Form.Group>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowStatus(false)}>Cancel</Button><Button variant="primary" onClick={handleStatusUpdate}>Update</Button></Modal.Footer>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal show={showInterview} onHide={() => setShowInterview(false)} centered>
        <Modal.Header closeButton><Modal.Title>Schedule Interview</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3"><Form.Label>Date & Time</Form.Label><Form.Control type="datetime-local" value={interviewData.interview_scheduled_at} onChange={(e) => setInterviewData({ ...interviewData, interview_scheduled_at: e.target.value })} /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Type</Form.Label><Form.Select value={interviewData.interview_type} onChange={(e) => setInterviewData({ ...interviewData, interview_type: e.target.value })}><option value="online">Online</option><option value="phone">Phone</option><option value="in-person">In-Person</option></Form.Select></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Location / Link</Form.Label><Form.Control value={interviewData.interview_location} onChange={(e) => setInterviewData({ ...interviewData, interview_location: e.target.value })} placeholder="Meeting link or address" /></Form.Group>
          <Form.Group><Form.Label>Notes</Form.Label><Form.Control as="textarea" rows={2} value={interviewData.interview_notes} onChange={(e) => setInterviewData({ ...interviewData, interview_notes: e.target.value })} /></Form.Group>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowInterview(false)}>Cancel</Button><Button variant="primary" onClick={handleScheduleInterview}>Schedule</Button></Modal.Footer>
      </Modal>
    </div>
  );
};

export default ApplicationDetail;