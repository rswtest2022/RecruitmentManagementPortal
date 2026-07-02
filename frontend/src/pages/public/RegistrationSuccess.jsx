import { useLocation, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const RegistrationSuccess = () => {
  const location = useLocation();
  const data = location.state;

  return (
    <div className="candidate-portal-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card shadow-lg border-0 text-center" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="card-body p-5">
          <FaCheckCircle size={64} className="text-success mb-3" />
          <h2 className="fw-bold mb-2">Registration Successful!</h2>
          <p className="text-muted mb-4">Your application has been submitted successfully. You will receive an email confirmation shortly.</p>
          {data && (
            <div className="alert alert-info text-start">
              <p className="mb-1"><strong>Your Candidate ID:</strong> {data.candidate_id}</p>
              <p className="mb-0"><strong>Application ID:</strong> {data.application_id}</p>
            </div>
          )}
          <p className="mb-3">You can track your application status by logging into the candidate portal.</p>
          <div className="d-flex gap-2 justify-content-center">
            <Link to="/candidate/login" className="btn btn-primary">Login to Portal</Link>
            <Link to="/" className="btn btn-outline-primary">Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationSuccess;