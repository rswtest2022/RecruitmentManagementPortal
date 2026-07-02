import { useState, useEffect } from 'react';
import { Modal, Button, Form, Badge, Row, Col, Card } from 'react-bootstrap';
import { FaPlus, FaCopy, FaSyncAlt, FaPowerOff, FaTrash, FaLink } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { registrationLinkService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate, copyToClipboard } from '../../utils/helpers';

const RegistrationLinks = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDelete, setShowDelete] = useState(null);
  const [formData, setFormData] = useState({ name: '', source: '', max_registrations: '', expires_at: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await registrationLinkService.list();
      setLinks(response.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData };
      if (data.max_registrations) data.max_registrations = parseInt(data.max_registrations);
      else delete data.max_registrations;
      if (!data.expires_at) delete data.expires_at;
      await registrationLinkService.create(data);
      toast.success('Registration link created.');
      setShowCreate(false);
      setFormData({ name: '', source: '', max_registrations: '', expires_at: '' });
      fetchData();
    } catch (err) { toast.error('Failed to create link.'); }
  };

  const handleCopy = async (link) => {
    const url = link.full_url || `${window.location.origin}/register/${link.token}`;
    const success = await copyToClipboard(url);
    toast[success ? 'success' : 'error'](success ? 'Link copied to clipboard!' : 'Failed to copy.');
  };

  const handleRegenerate = async (id) => {
    try {
      await registrationLinkService.regenerate(id);
      toast.success('Link regenerated.');
      fetchData();
    } catch (err) { toast.error('Failed to regenerate.'); }
  };

  const handleToggleStatus = async (id) => {
    try {
      await registrationLinkService.toggleStatus(id);
      toast.success('Status updated.');
      fetchData();
    } catch (err) { toast.error('Failed to update.'); }
  };

  const handleDelete = async () => {
    try {
      await registrationLinkService.delete(showDelete.id);
      toast.success('Link deleted.');
      setShowDelete(null);
      fetchData();
    } catch (err) { toast.error('Failed to delete.'); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Registration Links</h4>
        <Button variant="primary" onClick={() => setShowCreate(true)}><FaPlus className="me-1" /> Generate Link</Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : links.data && links.data.length > 0 ? (
        <Row className="g-3">
          {links.data.map((link) => (
            <Col key={link.id} lg={6} xl={4}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 className="fw-bold mb-0">{link.name || 'Untitled Campaign'}</h6>
                      <Badge bg={link.is_active ? 'success' : 'danger'} className="mt-1">
                        {link.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold text-primary">{link.registrations_count || 0}</div>
                      <small className="text-muted">registrations</small>
                    </div>
                  </div>

                  <div className="mb-3 p-2 rounded" style={{ background: '#f8fafc', fontSize: '0.75rem', wordBreak: 'break-all' }}>
                    {link.full_url || `${window.location.origin}/register/${link.token}`}
                  </div>

                  {link.expires_at && (
                    <p className="mb-2" style={{ fontSize: '0.8rem' }}>
                      <strong>Expires:</strong> {formatDate(link.expires_at)}
                    </p>
                  )}
                  {link.source && (
                    <p className="mb-3" style={{ fontSize: '0.8rem' }}>
                      <strong>Source:</strong> {link.source}
                    </p>
                  )}

                  <div className="d-flex gap-1 flex-wrap">
                    <Button size="sm" variant="outline-primary" onClick={() => handleCopy(link)}>
                      <FaCopy className="me-1" /> Copy
                    </Button>
                    <Button size="sm" variant="outline-secondary" onClick={() => handleRegenerate(link.id)} title="Regenerate">
                      <FaSyncAlt />
                    </Button>
                    <Button size="sm" variant="outline-warning" onClick={() => handleToggleStatus(link.id)} title={link.is_active ? 'Disable' : 'Enable'}>
                      <FaPowerOff />
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => setShowDelete(link)} title="Delete">
                      <FaTrash />
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div className="data-table"><EmptyState icon={FaLink} title="No Registration Links" message="Create a registration link to start collecting applications." /></div>
      )}

      <Modal show={showCreate} onHide={() => setShowCreate(false)} centered>
        <Modal.Header closeButton><Modal.Title>Generate Registration Link</Modal.Title></Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body>
            <Form.Group className="mb-3"><Form.Label>Campaign Name</Form.Label><Form.Control value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. LinkedIn Campaign" /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Source</Form.Label><Form.Control value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} placeholder="e.g. linkedin, naukri" /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Max Registrations (optional)</Form.Label><Form.Control type="number" value={formData.max_registrations} onChange={(e) => setFormData({ ...formData, max_registrations: e.target.value })} placeholder="Unlimited" /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Expiry Date (optional)</Form.Label><Form.Control type="datetime-local" value={formData.expires_at} onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })} /></Form.Group>
          </Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit" variant="primary">Generate</Button></Modal.Footer>
        </Form>
      </Modal>

      <ConfirmDialog show={!!showDelete} title="Delete Link" message={showDelete ? `Delete "${showDelete.name}"? This cannot be undone.` : ''} onConfirm={handleDelete} onCancel={() => setShowDelete(null)} />
    </div>
  );
};

export default RegistrationLinks;