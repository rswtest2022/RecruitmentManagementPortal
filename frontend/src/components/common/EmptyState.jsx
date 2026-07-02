import { FaInbox } from 'react-icons/fa';

const EmptyState = ({ icon: Icon = FaInbox, title = 'No Data Found', message = 'There are no records to display.' }) => (
  <div className="empty-state">
    <Icon />
    <h5 className="fw-semibold">{title}</h5>
    <p>{message}</p>
  </div>
);

export default EmptyState;