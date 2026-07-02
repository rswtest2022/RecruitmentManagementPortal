import { Spinner } from 'react-bootstrap';

export const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5">
    <Spinner animation="border" role="status" variant="primary">
      <span className="visually-hidden">Loading...</span>
    </Spinner>
    <p className="mt-2 text-muted">{message}</p>
  </div>
);

export const PageLoading = () => (
  <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
    <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
  </div>
);