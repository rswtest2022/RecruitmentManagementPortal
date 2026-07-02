import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FaEye, FaEyeSlash, FaUserTie, FaEnvelope, FaLock } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminLogin(email, password);
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } catch (err) {
      const msg = err?.message || (err?.data?.message) || 'Login failed. Check your credentials.';
      toast.error(typeof msg === 'string' ? msg : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: '64px', height: '64px', background: 'var(--primary-color)' }}>
            <FaUserTie size={28} color="#fff" />
          </div>
          <h3 className="fw-bold mb-1">Admin Login</h3>
          <p className="text-muted">Sign in to the Recruitment Management Portal</p>
        </div>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Email Address</Form.Label>
            <InputGroup>
              <InputGroup.Text><FaEnvelope /></InputGroup.Text>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Password</Form.Label>
            <InputGroup>
              <InputGroup.Text><FaLock /></InputGroup.Text>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <InputGroup.Text style={{ cursor: 'pointer' }} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </InputGroup.Text>
            </InputGroup>
          </Form.Group>

          <div className="d-flex justify-content-end mb-3">
            <Link to="/forgot-password" style={{ fontSize: '0.85rem', textDecoration: 'none' }}>Forgot Password?</Link>
          </div>

          <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={loading}>
            {loading ? <><span className="loading-spinner me-2"></span>Signing in...</> : 'Sign In'}
          </Button>
        </Form>

        <div className="mt-4 p-3 rounded" style={{ background: '#f8fafc' }}>
          <p className="mb-1 fw-semibold" style={{ fontSize: '0.85rem' }}>Demo Credentials:</p>
          <p className="mb-0" style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Admin: admin@recruitment.com / password123<br />
            HR: hr@recruitment.com / password123<br />
            Recruiter: recruiter@recruitment.com / password123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;