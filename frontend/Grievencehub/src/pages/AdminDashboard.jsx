import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { LiquidCard } from '../components/LiquidCard';
import { LiquidButton } from '../components/LiquidButton';
import { getEscalations, addComment, getComments, getCommentsByType } from '../utils/mockStorage';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [assignedCategory, setAssignedCategory] = useState('');
  const [priorityDraft, setPriorityDraft] = useState('LOW');
  const [statusDraft, setStatusDraft] = useState('PENDING');
  const [reassignFacultyId, setReassignFacultyId] = useState('');
  const [adminCommentText, setAdminCommentText] = useState('');
  const [adminStudentCommentText, setAdminStudentCommentText] = useState('');
  const [adminFacultyCommentText, setAdminFacultyCommentText] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedGrievance?.priority) {
      setPriorityDraft(selectedGrievance.priority);
    }
    if (selectedGrievance?.status) {
      setStatusDraft(selectedGrievance.status);
    }
    setReassignFacultyId('');
  }, [selectedGrievance]);

  const loadData = async () => {
    try {
      const gData = await api.getAllGrievances();
      setGrievances(gData || []);

      const cData = await api.getCategories();
      setCategories(cData || []);

      const uData = await api.getAllUsers();
      setUsers(uData || []);

      setEscalations(getEscalations() || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleApproveFaculty = async (e) => {
    e.preventDefault();
    if (!assignedCategory) return;

    try {
      await api.approveFaculty(selectedFaculty.id, {
        isApproved: true,
        department: assignedCategory
      });
      alert('Faculty approved successfully!');
      setSelectedFaculty(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Approval failed');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING':
        return 'status-pill status-pending';
      case 'IN_PROGRESS':
        return 'status-pill status-progress';
      case 'RESOLVED':
        return 'status-pill status-resolved';
      case 'CLOSED':
        return 'status-pill status-closed';
      default:
        return 'status-pill status-pending';
    }
  };

  const handleOverrideStatus = async (nextStatus) => {
    if (!selectedGrievance) return;
    const statusValue = nextStatus || statusDraft;
    try {
      await api.updateStatus(
        selectedGrievance.id,
        statusValue,
        user.id,
        'Admin override'
      );
      setSelectedGrievance((prev) => prev ? { ...prev, status: statusValue } : prev);
      await loadData();
      alert(`Status updated to ${statusValue} successfully!`);
    } catch (e) {
      alert(`Error updating status: ${e.message}`);
    }
  };

  const handleUpdatePriority = async () => {
    if (!selectedGrievance) return;
    try {
      await api.updatePriority(
        selectedGrievance.id,
        priorityDraft,
        user.id,
        'Priority updated by admin'
      );
      await loadData();
      setSelectedGrievance((prev) => prev ? { ...prev, priority: priorityDraft } : prev);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleReassignFaculty = async () => {
    if (!selectedGrievance || !reassignFacultyId) return;
    try {
      await api.reassignFaculty(
        selectedGrievance.id,
        Number(reassignFacultyId),
        user.id,
        'Admin reassigned faculty'
      );
      await loadData();
      setSelectedGrievance((prev) => prev);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDeleteGrievance = async () => {
    if (!selectedGrievance) return;
    if (!window.confirm('Delete this grievance permanently?')) return;
    try {
      await api.deleteGrievance(selectedGrievance.id);
      setSelectedGrievance(null);
      setGrievances((prev) => prev.filter((g) => g.id !== selectedGrievance.id));
      setEscalations((prev) => prev.filter((e) => e.grievanceId !== selectedGrievance.id));
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAddAdminComment = () => {
    if (!adminCommentText.trim() || !selectedGrievance) return;
    addComment(selectedGrievance.id, 'ADMIN', user.username, adminCommentText);
    setAdminCommentText('');
    alert('Comment added successfully.');
  };

  const handleAddAdminStudentComment = () => {
    if (!adminStudentCommentText.trim() || !selectedGrievance) return;
    addComment(selectedGrievance.id, 'ADMIN', user.username, adminStudentCommentText, 'ADMIN_TO_STUDENT');
    setAdminStudentCommentText('');
    alert('Message sent to student.');
  };

  const handleAddAdminFacultyComment = () => {
    if (!adminFacultyCommentText.trim() || !selectedGrievance) return;
    addComment(selectedGrievance.id, 'ADMIN', user.username, adminFacultyCommentText, 'ADMIN_TO_FACULTY');
    setAdminFacultyCommentText('');
    alert('Message sent to faculty.');
  };

  const total = grievances.length;
  const pending = grievances.filter((g) => g.status === 'PENDING').length;
  const resolved = grievances.filter((g) => g.status === 'RESOLVED').length;

  const categoryStats = grievances.reduce((acc, g) => {
    acc[g.categoryName] = (acc[g.categoryName] || 0) + 1;
    return acc;
  }, {});

  const pendingFaculties = users.filter((u) => {
    const rName = typeof u.role === 'object' ? u.role?.name : u.role;
    return rName === 'FACULTY' && !u.isApproved;
  });

  return (
    <div className="page">
      <Navbar />
      <div className="container stack-lg">
        {pendingFaculties.length > 0 && (
          <LiquidCard>
            <div className="section-header">
              <div>
                <h2 className="section-title">Pending faculty approvals</h2>
                <p className="muted">Review new faculty access requests.</p>
              </div>
              <span className="status-pill status-warning">{pendingFaculties.length} pending</span>
            </div>
            <div className="stack">
              {pendingFaculties.map((f, i) => (
                <div key={i} className="liquid-card liquid-card-soft row-between">
                  <div>
                    <h4 className="card-title">{f.fullName} ({f.username})</h4>
                    <p className="muted">Requested department: {f.department || 'None'}</p>
                    <p className="muted">College ID: {f.collegeId} | Phone: {f.phoneNumber}</p>
                    <p className="muted">Email: {f.email}</p>
                  </div>
                  <LiquidButton
                    variant="primary"
                    onClick={() => {
                      setSelectedFaculty(f);
                      setAssignedCategory(f.department || (categories.length > 0 ? categories[0].name : ''));
                    }}
                  >
                    Review & approve
                  </LiquidButton>
                </div>
              ))}
            </div>
          </LiquidCard>
        )}

        <LiquidCard>
          <div className="section-header">
            <div>
              <h2 className="section-title">Operational analytics</h2>
              <p className="muted">Snapshot of grievance performance.</p>
            </div>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <p className="muted">Total</p>
              <h3>{total}</h3>
            </div>
            <div className="stat-card">
              <p className="muted">Pending</p>
              <h3>{pending}</h3>
            </div>
            <div className="stat-card">
              <p className="muted">Resolved</p>
              <h3>{resolved}</h3>
            </div>
          </div>

          <div className="panel">
            <p className="panel-title">By category</p>
            {Object.keys(categoryStats).map((cat) => {
              const num = categoryStats[cat];
              const pct = total > 0 ? Math.round((num / total) * 100) : 0;
              return (
                <div key={cat} className="progress-row">
                  <span>{cat}</span>
                  <div className="progress-track">
                    <div className="progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="mono">{pct}%</span>
                </div>
              );
            })}
          </div>
        </LiquidCard>

        {escalations.length > 0 && (
          <LiquidCard>
            <div className="section-header">
              <div>
                <h2 className="section-title">Escalated issues</h2>
                <p className="muted">Items requiring immediate admin review.</p>
              </div>
            </div>
            <div className="stack">
              {escalations.map((esc, i) => {
                const g = grievances.find((x) => x.id === esc.grievanceId);
                return (
                  <div key={i} className="liquid-card liquid-card-soft row-between">
                    <div>
                      <h4 className="card-title">#{esc.grievanceId} escalated by {esc.facultyName}</h4>
                      <p className="muted">Reason: {esc.reason}</p>
                      {g && <p className="muted">Student: {g.userName} ({g.userEmail})</p>}
                    </div>
                    {g && (
                      <LiquidButton variant="danger" onClick={() => setSelectedGrievance(g)}>
                        View details
                      </LiquidButton>
                    )}
                  </div>
                );
              })}
            </div>
          </LiquidCard>
        )}

        <LiquidCard>
          <div className="section-header">
            <div>
              <h2 className="section-title">All grievances</h2>
              <p className="muted">De-anonymized records for admin oversight.</p>
            </div>
          </div>

          <div className="table">
            <div className="table-row table-header">
              <span>ID</span>
              <span>Title</span>
              <span>Student</span>
              <span>Category</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {grievances.map((g) => (
              <div key={g.id} className="table-row">
                <span className="mono">{g.id}</span>
                <span>{g.title}</span>
                <span>
                  <strong>{g.userName}</strong>
                  <span className="muted">{g.userEmail}</span>
                </span>
                <span>{g.categoryName}</span>
                <span className={getStatusBadgeClass(g.status)}>{g.status}</span>
                <span>
                  <LiquidButton onClick={() => setSelectedGrievance(g)}>Manage</LiquidButton>
                </span>
              </div>
            ))}
            {grievances.length === 0 && <p className="muted">No grievances found.</p>}
          </div>
        </LiquidCard>

        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <LiquidCard>
                <div className="modal-header">
                  <div>
                    <p className="eyebrow">Admin override</p>
                    <h3 className="section-title">#{selectedGrievance.id}</h3>
                  </div>
                  <LiquidButton variant="danger" onClick={() => setSelectedGrievance(null)}>
                    Close
                  </LiquidButton>
                </div>

                <div className="panel">
                  <p><strong>Title:</strong> {selectedGrievance.title}</p>
                  <p><strong>Description:</strong> {selectedGrievance.description}</p>
                  <p><strong>Student:</strong> {selectedGrievance.userName} ({selectedGrievance.userEmail})</p>
                  <p><strong>Category:</strong> {selectedGrievance.categoryName}</p>
                  <p><strong>Priority:</strong> {selectedGrievance.priority}</p>
                  <p><strong>Status:</strong> {selectedGrievance.status}</p>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Override status</h4>
                  <div className="form-row">
                    <select
                      className="liquid-input"
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value)}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_PROGRESS">In progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                    <LiquidButton variant="primary" onClick={handleOverrideStatus}>
                      Save status
                    </LiquidButton>
                  </div>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Update priority</h4>
                  <div className="form-row">
                    <select
                      className="liquid-input"
                      value={priorityDraft}
                      onChange={(e) => setPriorityDraft(e.target.value)}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                    <LiquidButton variant="primary" onClick={handleUpdatePriority}>
                      Save priority
                    </LiquidButton>
                  </div>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Reassign faculty</h4>
                  <div className="form-row">
                    <select
                      className="liquid-input"
                      value={reassignFacultyId}
                      onChange={(e) => setReassignFacultyId(e.target.value)}
                    >
                      <option value="">Select faculty</option>
                      {users
                        .filter((u) => {
                          const rName = typeof u.role === 'object' ? u.role?.name : u.role;
                          return rName === 'FACULTY' && u.isApproved;
                        })
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.fullName} ({f.username})
                          </option>
                        ))}
                    </select>
                    <LiquidButton variant="primary" onClick={handleReassignFaculty}>
                      Reassign
                    </LiquidButton>
                  </div>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Close or delete</h4>
                  <div className="button-row">
                    <LiquidButton variant="primary" onClick={() => handleOverrideStatus('CLOSED')}>
                      Close grievance
                    </LiquidButton>
                    <LiquidButton variant="danger" onClick={handleDeleteGrievance}>
                      Delete grievance
                    </LiquidButton>
                  </div>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Assigned faculty for {selectedGrievance.categoryName}</h4>
                  {users.filter((u) => {
                    const rName = typeof u.role === 'object' ? u.role?.name : u.role;
                    return rName === 'FACULTY' && u.isApproved && u.department === selectedGrievance.categoryName;
                  }).length === 0 ? (
                    <p className="muted">No faculty assigned to this category.</p>
                  ) : (
                    users
                      .filter((u) => {
                        const rName = typeof u.role === 'object' ? u.role?.name : u.role;
                        return rName === 'FACULTY' && u.isApproved && u.department === selectedGrievance.categoryName;
                      })
                      .map((f) => (
                        <div key={f.id} className="panel-card">
                          <p><strong>{f.fullName}</strong></p>
                          <p className="muted">Email: {f.email}</p>
                          <p className="muted">Phone: {f.phoneNumber}</p>
                          <p className="muted">College ID: {f.collegeId}</p>
                        </div>
                      ))
                  )}
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Conversation with student</h4>

                  <div style={{ marginBottom: '16px' }}>
                    <h5 className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Your messages to student:</h5>
                    <ul className="panel-list">
                      {getCommentsByType(selectedGrievance.id, 'ADMIN_TO_STUDENT').map((c) => (
                        <li key={c.id} className="panel-item">
                          <strong>You:</strong> {c.message}
                          <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                            {new Date(c.timestamp).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                      {getCommentsByType(selectedGrievance.id, 'ADMIN_TO_STUDENT').length === 0 && (
                        <li className="panel-item">No messages sent yet.</li>
                      )}
                    </ul>
                  </div>

                  <textarea
                    className="liquid-input"
                    rows="3"
                    placeholder="Send message to student..."
                    value={adminStudentCommentText}
                    onChange={(e) => setAdminStudentCommentText(e.target.value)}
                  />
                  <LiquidButton variant="primary" onClick={handleAddAdminStudentComment} style={{ marginTop: '8px' }}>
                    Send to student
                  </LiquidButton>
                </div>

                <div className="panel-actions">
                  <h4 className="panel-title">Conversation with faculty</h4>

                  <div style={{ marginBottom: '16px' }}>
                    <h5 className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Your messages to faculty:</h5>
                    <ul className="panel-list">
                      {getCommentsByType(selectedGrievance.id, 'ADMIN_TO_FACULTY').map((c) => (
                        <li key={c.id} className="panel-item">
                          <strong>You:</strong> {c.message}
                          <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                            {new Date(c.timestamp).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                      {getCommentsByType(selectedGrievance.id, 'ADMIN_TO_FACULTY').length === 0 && (
                        <li className="panel-item">No messages sent yet.</li>
                      )}
                    </ul>
                  </div>

                  <textarea
                    className="liquid-input"
                    rows="3"
                    placeholder="Send message to faculty..."
                    value={adminFacultyCommentText}
                    onChange={(e) => setAdminFacultyCommentText(e.target.value)}
                  />
                  <LiquidButton variant="primary" onClick={handleAddAdminFacultyComment} style={{ marginTop: '8px' }}>
                    Send to faculty
                  </LiquidButton>
                </div>
              </LiquidCard>
            </div>
          </div>
        )}

        {selectedFaculty && (
          <div className="modal-backdrop" onClick={() => setSelectedFaculty(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <LiquidCard>
                <div className="modal-header">
                  <div>
                    <p className="eyebrow">Faculty approval</p>
                    <h3 className="section-title">Approve {selectedFaculty.fullName}</h3>
                  </div>
                  <LiquidButton variant="danger" onClick={() => setSelectedFaculty(null)}>
                    Close
                  </LiquidButton>
                </div>

                <form onSubmit={handleApproveFaculty} className="form-stack">
                  <select
                    className="liquid-input"
                    value={assignedCategory}
                    onChange={(e) => setAssignedCategory(e.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <LiquidButton type="submit" variant="primary" className="full-width">
                    Confirm approval
                  </LiquidButton>
                </form>
              </LiquidCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
