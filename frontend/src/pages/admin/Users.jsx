import { useState, useEffect } from 'react';
import { Modal, Button, Form, Badge } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaUserCog } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { userService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/helpers';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(null);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '', roles: [], status: 'active' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([userService.list(), userService.getRoles()]);
      setUsers(usersRes.data.data);
      setRoles(rolesRes.data.data.roles);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData };
      if (editing && !data.password) { delete data.password; delete data.password_confirmation; }
      if (editing) await userService.update(editing, data);
      else await userService.create(data);
      toast.success(editing ? 'User updated.' : 'User created.');
      setShowModal(false);
      fetchData();
    } catch (err) { toast.error('Failed to save user.'); }
  };

  const openEdit = (user) => {
    setEditing(user.id);
    setFormData({ name: user.name, email: user.email, password: '', password_confirmation: '', phone: user.phone || '', roles: user.roles?.map(r => r.name) || [], status: user.status });
    setShowModal(true);
  };

  const openCreate = () => {
    setEditing(null);
    setFormData({ name: '', email: '', password: '', password_confirmation: '', phone: '', roles: [], status: 'active' });
    setShowModal(true);
  };

  const handleDelete = async () => {
    try { await userService.delete(showDelete.id); toast.success('User deleted.'); setShowDelete(null); fetchData(); }
    catch (err) { toast.error('Failed to delete.'); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">User Management</h4>
        <Button variant="primary" onClick={openCreate}><FaPlus className="me-1" /> Add User</Button>
      </div>
      <div className="data-table">
        {loading ? <LoadingSpinner /> : users.data && users.data.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.data.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || 'N/A'}</td>
                    <td>{u.roles?.map(r => <Badge key={r.name} bg="primary" className="me-1">{r.name}</Badge>)}</td>
                    <td><Badge bg={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge></td>
                    <td>
                      <Button size="sm" variant="outline-primary" onClick={() => openEdit(u)}><FaEdit /></Button>{' '}
                      <Button size="sm" variant="outline-danger" onClick={() => setShowDelete(u)}><FaTrash /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon={FaUserCog} title="No Users" />}
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>{editing ? 'Edit User' : 'Add User'}</Modal.Title></Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Phone</Form.Label><Form.Control value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>{editing ? 'New Password (leave blank to keep)' : 'Password'}</Form.Label><Form.Control type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!editing} minLength={8} /></Form.Group>
            {!editing && <Form.Group className="mb-3"><Form.Label>Confirm Password</Form.Label><Form.Control type="password" value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} required /></Form.Group>}
            <Form.Group className="mb-3"><Form.Label>Roles</Form.Label><Form.Select multiple value={formData.roles} onChange={(e) => setFormData({ ...formData, roles: Array.from(e.target.selectedOptions, o => o.value) })} style={{ height: '100px' }}>{roles.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}</Form.Select></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Status</Form.Label><Form.Select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Form.Group>
          </Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit" variant="primary">{editing ? 'Update' : 'Create'}</Button></Modal.Footer>
        </Form>
      </Modal>

      <ConfirmDialog show={!!showDelete} title="Delete User" message={showDelete ? `Delete "${showDelete.name}"?` : ''} onConfirm={handleDelete} onCancel={() => setShowDelete(null)} />
    </div>
  );
};

export default Users;