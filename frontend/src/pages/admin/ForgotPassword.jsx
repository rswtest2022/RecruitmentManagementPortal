import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FaEnvelope, FaArrowLeft } from 'react-icons/fa';
import { authService } from '../../services';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Password reset link sent if the email exists.');
    } catch (err) {
      toast.error('Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="login-page">
        <div className="login-card text-center">
          <h3 className="fw-bold mb-3">Check Your Email</h3>
          <p className="text-muted mb-4">If an account with <strong>{email}</strong> exists, you'll receive a password reset link shortly.</p>
          <Link to="/login" className="btn btn-primary w-100 py-2">
            <FaArrowLeft className="me-2" /> Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h3 className="fw-bold mb-2">Forgot Password</h3>
        <p className="text-muted mb-4">Enter your email to receive a password reset link.</p>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text><FaEnvelope /></InputGroup.Text>
              <Form.Control type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </InputGroup>
          </Form.Group>
          <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold mb-3" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </Button>
          <Link to="/login" className="text-decoration-none d-block text-center">
            <FaArrowLeft className="me-1" /> Back to Login
          </Link>
        </Form>
      </div>
    </div>
  );
};

export default ForgotPassword;