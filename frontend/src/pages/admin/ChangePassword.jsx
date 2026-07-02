import { useState } from 'react';
import { toast } from 'react-toastify';
import { Form, Button, Card } from 'react-bootstrap';
import { FaLock } from 'react-icons/fa';
import { authService } from '../../services';
import { useAuth } from '../../context/AuthContext';

const ChangePassword = () => {
  const { adminLogout } = useAuth();
  const [formData, setFormData] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirmation) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.changePassword(formData);
      toast.success('Password changed successfully! Please login again.');
      setFormData({ current_password: '', password: '', password_confirmation: '' });
      setTimeout(() => adminLogout(), 2000);
    } catch (err) {
      const msg = err?.data?.message || err?.message || 'Failed to change password';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h4 className="mb-4 fw-bold">Change Password</h4>
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          <div className="mb-4 d-flex align-items-center gap-2">
            <FaLock className="text-primary" />
            <span>Update your account password</span>
          </div>
          <Form onSubmit={handleSubmit} style={{ maxWidth: '450px' }}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Current Password</Form.Label>
              <Form.Control type="password" value={formData.current_password} onChange={(e) => setFormData({ ...formData, current_password: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">New Password</Form.Label>
              <Form.Control type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required minLength={8} />
              <Form.Text className="text-muted">Minimum 8 characters</Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Confirm New Password</Form.Label>
              <Form.Control type="password" value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} required />
            </Form.Group>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Updating...' : 'Change Password'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default ChangePassword;