import { useState, useEffect } from 'react';
import { Modal, Button, Form, Badge, Tabs, Tab, Row, Col, Card } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaUserCog, FaLock, FaLockOpen, FaKey, FaEye, FaShieldAlt, FaUsers, FaUserTag } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { userService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate, formatDateTime } from '../../utils/helpers';

const Users = () => {
  const { adminUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [rolesData, setRolesData] = useState({ roles: [], permissions: {}, assignable_roles: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(null);
  const [showLock, setShowLock] = useState(null);
  const [showReset, setShowReset] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [selectedRolePerms, setSelectedRolePerms] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '', roles: [], status: 'active' });
  const [resetData, setResetData] = useState({ password: '', password_confirmation: '' });
  const [lockReason, setLockReason] = useState('');
  const [rolePermData, setRolePermData] = useState({ name: '', permissions: [] });
  const [showRoleModal, setShowRoleModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([userService.list(), userService.getRoles()]);
      setUsers(usersRes.data.data);
      setRolesData(rolesRes.data.data);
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
    } catch (err) { toast.error(err?.data?.message || 'Failed to save.'); }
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
    catch (err) { toast.error(err?.data?.message || 'Failed.'); }
  };

  const handleLock = async () => {
    try { await userService.lockUser(showLock.id, { locked_reason: lockReason }); toast.success('User locked.'); setShowLock(null); setLockReason(''); fetchData(); }
    catch (err) { toast.error('Failed.'); }
  };

  const handleUnlock = async (user) => {
    try { await userService.unlockUser(user.id); toast.success('User unlocked.'); fetchData(); }
    catch (err) { toast.error('Failed.'); }
  };

  const handleReset = async () => {
    try { await userService.resetUserPassword(showReset.id, resetData); toast.success('Password reset.'); setShowReset(null); setResetData({ password: '', password_confirmation: '' }); }
    catch (err) { toast.error('Failed.'); }
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    try {
      if (selectedRolePerms) {
        await userService.updateRolePermissions(selectedRolePerms, rolePermData);
        toast.success('Role permissions updated.');
      } else {
        await userService.createRole(rolePermData);
        toast.success('Role created.');
      }
      setShowRoleModal(false);
      setSelectedRolePerms(null);
      fetchData();
    } catch (err) { toast.error('Failed.'); }
  };

  const openRolePerms = (role) => {
    setSelectedRolePerms(role.id);
    setRolePermData({ name: role.name, permissions: role.permissions?.map(p => p.name) || [] });
    setShowRoleModal(true);
  };

  const openCreateRole = () => {
    setSelectedRolePerms(null);
    setRolePermData({ name: '', permissions: [] });
    setShowRoleModal(true);
  };

  const togglePermission = (permName) => {
    setRolePermData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permName) ? prev.permissions.filter(p => p !== permName) : [...prev.permissions, permName]
    }));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h4 className="fw-bold mb-0">User & Role Management</h4>
        {activeTab === 'users' && <Button variant="primary" onClick={openCreate}><FaPlus className="me-1" /> Add User</Button>}
        {activeTab === 'roles' && adminUser?.roles?.includes('Super Administrator') && <Button variant="primary" onClick={openCreateRole}><FaPlus className="me-1" /> Add Role</Button>}
      </div>

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-3">
        <Tab eventKey="users" title={<span><FaUsers className="me-1" /> Users ({users.data?.length || 0})</span>}>
          <div className="data-table">
            {loading ? <LoadingSpinner /> : users.data && users.data.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Created By</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.data.map((u) => (
                      <tr key={u.id} className={u.is_locked ? 'table-warning' : ''}>
                        <td className="fw-semibold">{u.name} {u.is_locked && <FaLock className="text-danger ms-1" size={10} />}</td>
                        <td>{u.email}</td>
                        <td>{u.phone || 'N/A'}</td>
                        <td>{u.roles?.map(r => <Badge key={r.name} bg="primary" className="me-1">{r.name}</Badge>)}</td>
                        <td><Badge bg={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge></td>
                        <td style={{ fontSize: '0.8rem' }}>{u.parent?.name || 'System'}</td>
                        <td>
                          <Button size="sm" variant="outline-info" title="View" onClick={() => setViewUser(u)}><FaEye /></Button>{' '}
                          <Button size="sm" variant="outline-primary" title="Edit" onClick={() => openEdit(u)}><FaEdit /></Button>{' '}
                          {u.is_locked ? (
                            <Button size="sm" variant="outline-success" title="Unlock" onClick={() => handleUnlock(u)}><FaLockOpen /></Button>
                          ) : (
                            <Button size="sm" variant="outline-warning" title="Lock" onClick={() => setShowLock(u)}><FaLock /></Button>
                          )}{' '}
                          <Button size="sm" variant="outline-secondary" title="Reset Password" onClick={() => setShowReset(u)}><FaKey /></Button>{' '}
                          <Button size="sm" variant="outline-danger" title="Delete" onClick={() => setShowDelete(u)}><FaTrash /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState icon={FaUserCog} title="No Users" />}
          </div>
        </Tab>

        <Tab eventKey="roles" title={<span><FaUserTag className="me-1" /> Roles & Permissions</span>}>
          {loading ? <LoadingSpinner /> : (
            <Row className="g-3">
              {rolesData.roles?.map((role) => (
                <Col key={role.id} lg={6}>
                  <Card className="border-0 shadow-sm h-100">
                    <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                      <h6 className="fw-bold mb-0"><FaShieldAlt className="me-2 text-primary" />{role.name}</h6>
                      {adminUser?.roles?.includes('Super Administrator') && (
                        <Button size="sm" variant="outline-primary" onClick={() => openRolePerms(role)}><FaEdit className="me-1" /> Edit Permissions</Button>
                      )}
                    </Card.Header>
                    <Card.Body>
                      <div className="d-flex flex-wrap gap-1">
                        {role.permissions?.map((p) => (
                          <Badge key={p.name} bg="light" text="dark" className="border">{p.name}</Badge>
                        ))}
                        {role.permissions?.length === 0 && <span className="text-muted small">No permissions assigned</span>}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Tab>
      </Tabs>

      {/* User Create/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>{editing ? 'Edit User' : 'Add User'}</Modal.Title></Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}><Form.Group><Form.Label className="fw-semibold">Name</Form.Label><Form.Control value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></Form.Group></Col>
              <Col md={6}><Form.Group><Form.Label className="fw-semibold">Email</Form.Label><Form.Control type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required /></Form.Group></Col>
              <Col md={6}><Form.Group><Form.Label className="fw-semibold">Phone</Form.Label><Form.Control value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></Form.Group></Col>
              <Col md={6}><Form.Group><Form.Label className="fw-semibold">Status</Form.Label><Form.Select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Form.Group></Col>
              <Col md={6}><Form.Group><Form.Label className="fw-semibold">{editing ? 'New Password (blank=keep)' : 'Password'}</Form.Label><Form.Control type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!editing} minLength={8} /></Form.Group></Col>
              {!editing && <Col md={6}><Form.Group><Form.Label className="fw-semibold">Confirm Password</Form.Label><Form.Control type="password" value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} required /></Form.Group></Col>}
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="fw-semibold">Role</Form.Label>
                  <Form.Select value={formData.roles?.[0] || ''} onChange={(e) => setFormData({ ...formData, roles: e.target.value ? [e.target.value] : [] })}>
                    <option value="">Select Role</option>
                    {rolesData.assignable_roles?.map(r => <option key={r} value={r}>{r}</option>)}
                  </Form.Select>
                  <Form.Text className="text-muted">You can assign: {rolesData.assignable_roles?.join(', ')}</Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit" variant="primary">{editing ? 'Update' : 'Create'}</Button></Modal.Footer>
        </Form>
      </Modal>

      {/* View User Modal */}
      <Modal show={!!viewUser} onHide={() => setViewUser(null)} centered>
        <Modal.Header closeButton><Modal.Title>User Details</Modal.Title></Modal.Header>
        <Modal.Body>
          {viewUser && (
            <div>
              <Row className="g-2">
                <Col xs={6}><small className="text-muted">Name</small><div className="fw-semibold">{viewUser.name}</div></Col>
                <Col xs={6}><small className="text-muted">Email</small><div className="fw-semibold">{viewUser.email}</div></Col>
                <Col xs={6}><small className="text-muted">Phone</small><div>{viewUser.phone || 'N/A'}</div></Col>
                <Col xs={6}><small className="text-muted">Status</small><div><Badge bg={viewUser.status === 'active' ? 'success' : 'danger'}>{viewUser.status}</Badge></div></Col>
                <Col xs={6}><small className="text-muted">Role</small><div>{viewUser.roles?.map(r => <Badge key={r.name} bg="primary" className="me-1">{r.name}</Badge>)}</div></Col>
                <Col xs={6}><small className="text-muted">Created By</small><div>{viewUser.parent?.name || 'System'}</div></Col>
                <Col xs={6}><small className="text-muted">Last Login</small><div style={{ fontSize: '0.8rem' }}>{viewUser.last_login_at ? formatDateTime(viewUser.last_login_at) : 'Never'}</div></Col>
                <Col xs={6}><small className="text-muted">Locked</small><div>{viewUser.is_locked ? <Badge bg="danger">Yes</Badge> : <Badge bg="success">No</Badge>}</div></Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Lock Modal */}
      <Modal show={!!showLock} onHide={() => setShowLock(null)} centered>
        <Modal.Header closeButton><Modal.Title>Lock User</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>Lock <strong>{showLock?.name}</strong>? They will be immediately logged out.</p>
          <Form.Group><Form.Label>Reason (optional)</Form.Label><Form.Control as="textarea" rows={2} value={lockReason} onChange={(e) => setLockReason(e.target.value)} /></Form.Group>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowLock(null)}>Cancel</Button><Button variant="warning" onClick={handleLock}><FaLock className="me-1" /> Lock</Button></Modal.Footer>
      </Modal>

      {/* Reset Password Modal */}
      <Modal show={!!showReset} onHide={() => setShowReset(null)} centered>
        <Modal.Header closeButton><Modal.Title>Reset Password</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>Reset password for <strong>{showReset?.name}</strong>?</p>
          <Form.Group className="mb-3"><Form.Label>New Password</Form.Label><Form.Control type="password" value={resetData.password} onChange={(e) => setResetData({ ...resetData, password: e.target.value })} required minLength={8} /></Form.Group>
          <Form.Group><Form.Label>Confirm Password</Form.Label><Form.Control type="password" value={resetData.password_confirmation} onChange={(e) => setResetData({ ...resetData, password_confirmation: e.target.value })} required /></Form.Group>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowReset(null)}>Cancel</Button><Button variant="primary" onClick={handleReset}><FaKey className="me-1" /> Reset</Button></Modal.Footer>
      </Modal>

      {/* Role Permissions Modal */}
      <Modal show={showRoleModal} onHide={() => setShowRoleModal(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>{selectedRolePerms ? 'Edit Role Permissions' : 'Create Role'}</Modal.Title></Modal.Header>
        <Form onSubmit={handleSaveRole}>
          <Modal.Body>
            {!selectedRolePerms && (
              <Form.Group className="mb-3"><Form.Label className="fw-semibold">Role Name</Form.Label><Form.Control value={rolePermData.name} onChange={(e) => setRolePermData({ ...rolePermData, name: e.target.value })} required /></Form.Group>
            )}
            <div className="fw-semibold mb-2">Menu Permissions</div>
            {Object.entries(rolesData.permissions || {}).map(([module, perms]) => (
              <Card key={module} className="mb-2 border">
                <Card.Header className="py-2 bg-light"><strong style={{ fontSize: '0.85rem', textTransform: 'capitalize' }}>{module.replace(/-/g, ' ')}</strong></Card.Header>
                <Card.Body className="py-2">
                  {perms.map((p) => (
                    <Form.Check key={p.name} type="checkbox" label={p.name} checked={rolePermData.permissions.includes(p.name)} onChange={() => togglePermission(p.name)} className="d-inline-block me-4" style={{ fontSize: '0.85rem' }} />
                  ))}
                </Card.Body>
              </Card>
            ))}
          </Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={() => setShowRoleModal(false)}>Cancel</Button><Button type="submit" variant="primary">{selectedRolePerms ? 'Update Permissions' : 'Create Role'}</Button></Modal.Footer>
        </Form>
      </Modal>

      <ConfirmDialog show={!!showDelete} title="Delete User" message={showDelete ? 'Delete "' + showDelete.name + '"?' : ''} onConfirm={handleDelete} onCancel={() => setShowDelete(null)} />
    </div>
  );
};

export default Users;