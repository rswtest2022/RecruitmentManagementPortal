import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Form, Button, InputGroup, Card } from 'react-bootstrap';
import { FaEye, FaEyeSlash, FaUserCircle, FaEnvelope, FaLock } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const CandidateLogin = () => {
  const { candidateLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await candidateLogin(email, password);
      toast.success('Welcome!');
      navigate('/candidate/dashboard');
    } catch (err) {
      toast.error('Login failed. Check your credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="candidate-portal-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
      <Card className="shadow-lg border-0" style={{ maxWidth: '440px', width: '100%' }}>
        <Card.Body className="p-4">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: '64px', height: '64px', background: 'var(--primary-color)' }}>
              <FaUserCircle size={28} color="#fff" />
            </div>
            <h3 className="fw-bold">Candidate Login</h3>
            <p className="text-muted">Track your application status</p>
          </div>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <InputGroup>
                <InputGroup.Text><FaEnvelope /></InputGroup.Text>
                <Form.Control type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <InputGroup>
                <InputGroup.Text><FaLock /></InputGroup.Text>
                <Form.Control type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <InputGroup.Text style={{ cursor: 'pointer' }} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</InputGroup.Text>
              </InputGroup>
            </Form.Group>
            <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={loading}>
              {loading ? <><span className="loading-spinner me-2"></span>Signing in...</> : 'Sign In'}
            </Button>
          </Form>
          <div className="mt-3 p-3 rounded" style={{ background: '#f8fafc' }}>
            <p className="mb-0" style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Demo: rajesh.kumar@example.com / password123
            </p>
          </div>
          <div className="text-center mt-3">
            <Link to="/" className="text-decoration-none" style={{ fontSize: '0.85rem' }}>Back to Home</Link>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default CandidateLogin;