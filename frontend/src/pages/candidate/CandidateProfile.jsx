import { useState } from 'react';
import { Card, Row, Col, Form, Button, Tabs, Tab } from 'react-bootstrap';
import { FaUser, FaLock } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';

const CandidateProfile = () => {
  const { candidateUser, setCandidateUser, candidateLogout } = useAuth();
  const [editData, setEditData] = useState(candidateUser || {});
  const [pwData, setPwData] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await authService.candidateUpdateProfile(editData);
      setCandidateUser(response.data.data);
      localStorage.setItem('candidate_user', JSON.stringify(response.data.data));
      toast.success('Profile updated.');
    } catch (err) { toast.error('Failed to update.'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwData.password !== pwData.password_confirmation) { toast.error('Passwords do not match.'); return; }
    setSavingPw(true);
    try {
      await authService.candidateChangePassword(pwData);
      toast.success('Password changed. Please login again.');
      setTimeout(() => candidateLogout(), 2000);
    } catch (err) { toast.error('Failed to change password.'); }
    finally { setSavingPw(false); }
  };

  return (
    <div>
      <h4 className="fw-bold mb-4">My Profile</h4>
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Tabs defaultActiveKey="personal">
            <Tab eventKey="personal" title="Personal Info">
              <Row className="g-3 mt-1">
                <Col md={6}><Form.Group><Form.Label>Full Name</Form.Label><Form.Control value={editData.full_name || ''} onChange={(e) => setEditData({ ...editData, full_name: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Mobile</Form.Label><Form.Control value={editData.mobile || ''} onChange={(e) => setEditData({ ...editData, mobile: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>WhatsApp</Form.Label><Form.Control value={editData.whatsapp_number || ''} onChange={(e) => setEditData({ ...editData, whatsapp_number: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Preferred Location</Form.Label><Form.Control value={editData.preferred_location || ''} onChange={(e) => setEditData({ ...editData, preferred_location: e.target.value })} /></Form.Group></Col>
                <Col md={12}><Form.Group><Form.Label>Address</Form.Label><Form.Control as="textarea" rows={2} value={editData.address || ''} onChange={(e) => setEditData({ ...editData, address: e.target.value })} /></Form.Group></Col>
                <Col md={12}><Button variant="primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button></Col>
              </Row>
            </Tab>
            <Tab eventKey="professional" title="Professional">
              <Row className="g-3 mt-1">
                <Col md={6}><Form.Group><Form.Label>Highest Qualification</Form.Label><Form.Control value={editData.highest_qualification || ''} onChange={(e) => setEditData({ ...editData, highest_qualification: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Specialization</Form.Label><Form.Control value={editData.specialization || ''} onChange={(e) => setEditData({ ...editData, specialization: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Current Company</Form.Label><Form.Control value={editData.current_company || ''} onChange={(e) => setEditData({ ...editData, current_company: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Current Designation</Form.Label><Form.Control value={editData.current_designation || ''} onChange={(e) => setEditData({ ...editData, current_designation: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Expected Salary</Form.Label><Form.Control type="number" value={editData.expected_salary || ''} onChange={(e) => setEditData({ ...editData, expected_salary: e.target.value })} /></Form.Group></Col>
                <Col md={6}><Form.Group><Form.Label>Technical Skills</Form.Label><Form.Control value={editData.technical_skills || ''} onChange={(e) => setEditData({ ...editData, technical_skills: e.target.value })} /></Form.Group></Col>
                <Col md={12}><Button variant="primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button></Col>
              </Row>
            </Tab>
            <Tab eventKey="password" title="Change Password">
              <Form onSubmit={handlePasswordChange} style={{ maxWidth: '450px' }} className="mt-3">
                <Form.Group className="mb-3"><Form.Label>Current Password</Form.Label><Form.Control type="password" value={pwData.current_password} onChange={(e) => setPwData({ ...pwData, current_password: e.target.value })} required /></Form.Group>
                <Form.Group className="mb-3"><Form.Label>New Password</Form.Label><Form.Control type="password" value={pwData.password} onChange={(e) => setPwData({ ...pwData, password: e.target.value })} required minLength={8} /></Form.Group>
                <Form.Group className="mb-3"><Form.Label>Confirm Password</Form.Label><Form.Control type="password" value={pwData.password_confirmation} onChange={(e) => setPwData({ ...pwData, password_confirmation: e.target.value })} required /></Form.Group>
                <Button type="submit" variant="primary" disabled={savingPw}>{savingPw ? 'Updating...' : 'Change Password'}</Button>
              </Form>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>
    </div>
  );
};

export default CandidateProfile;