import { Card, Row, Col, Badge } from 'react-bootstrap';
import { FaFileAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatDateTime, formatCurrency, getStatusBadge, getStatusLabel } from '../../utils/helpers';

const CandidateApplication = () => {
  const { candidateUser } = useAuth();

  if (!candidateUser) return <LoadingSpinner />;

  const apps = candidateUser.applications || [];

  return (
    <div>
      <h4 className="fw-bold mb-4">My Applications</h4>
      {apps.length > 0 ? (
        apps.map((app) => (
          <Card key={app.id} className="border-0 shadow-sm mb-3">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
                <div>
                  <h6 className="fw-bold mb-1">{app.application_id}</h6>
                  <small className="text-muted">Applied on {formatDate(app.created_at)}</small>
                </div>
                <Badge bg={getStatusBadge(app.status)} className="fs-6">{getStatusLabel(app.status)}</Badge>
              </div>

              {app.interview_scheduled_at && (
                <div className="alert alert-info mb-3">
                  <strong>Interview Scheduled:</strong> {formatDateTime(app.interview_scheduled_at)}<br />
                  <small>Type: {app.interview_type} | Location: {app.interview_location}</small>
                  {app.interview_notes && <div><small>Notes: {app.interview_notes}</small></div>}
                </div>
              )}

              {app.remarks && <p className="mb-3"><strong>Remarks:</strong> {app.remarks}</p>}

              {app.timelines && app.timelines.length > 0 && (
                <div>
                  <h6 className="fw-bold mb-3 text-primary">Recruitment Timeline</h6>
                  <div className="timeline">
                    {[...app.timelines].reverse().map((t, i) => (
                      <div key={i} className="timeline-item">
                        <div className="timeline-dot"></div>
                        <div className="d-flex justify-content-between">
                          <strong>{getStatusLabel(t.new_status)}</strong>
                          <small className="text-muted">{formatDateTime(t.created_at)}</small>
                        </div>
                        {t.notes && <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>{t.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        ))
      ) : (
        <Card className="border-0 shadow-sm"><Card.Body><EmptyState icon={FaFileAlt} title="No Applications" message="Your applications will appear here." /></Card.Body></Card>
      )}
    </div>
  );
};

export default CandidateApplication;