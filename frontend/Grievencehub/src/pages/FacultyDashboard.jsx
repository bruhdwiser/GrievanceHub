import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { LiquidCard } from '../components/LiquidCard';
import { LiquidButton } from '../components/LiquidButton';
import { addComment, escalateGrievance, isEscalated, getCommentsByType } from '../utils/mockStorage';

export const FacultyDashboard = () => {
  const { user, login } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [priorityDraft, setPriorityDraft] = useState('LOW');

  const [commentText, setCommentText] = useState('');
  const [escalationReason, setEscalationReason] = useState('');
  const [categories, setCategories] = useState([]);

  const [setupData, setSetupData] = useState({
    department: '',
    collegeId: '',
    phoneNumber: ''
  });
  const [setupError, setSetupError] = useState('');

  useEffect(() => {
    if (user.department && user.isApproved) {
      loadGrievances();
    }
    if (!user.department) {
      loadCategories();
    }
  }, [user.department, user.isApproved]);

  useEffect(() => {
    if (selectedGrievance?.priority) {
      setPriorityDraft(selectedGrievance.priority);
    }
  }, [selectedGrievance]);

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0) setSetupData((prev) => ({ ...prev, department: data[0].name }));
    } catch (e) {
      console.error('Failed to load categories');
    }
  };

  const loadGrievances = async () => {
    try {
      const data = await api.getAllGrievances();
      const filtered = data
        .filter((g) => g.categoryName === user.department)
        .map((g) => ({
          ...g,
          userName: 'Anonymous Student',
          userEmail: 'anonymous@system.hidden'
        }));
      setGrievances(filtered);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetupSubmit = async (e) => {
    e.preventDefault();
    setSetupError('');
    try {
      await api.updateFacultyDetails(user.id, setupData);

      const updatedUser = {
        ...user,
        department: setupData.department,
        collegeId: setupData.collegeId,
        phoneNumber: setupData.phoneNumber
      };
      login(updatedUser);
    } catch (err) {
      setSetupError(err.message || 'Setup failed');
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      await api.updateStatus(selectedGrievance.id, newStatus, user.id, 'Status updated by faculty');
      setSelectedGrievance({ ...selectedGrievance, status: newStatus });
      loadGrievances();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleUpdatePriority = async () => {
    if (!selectedGrievance) return;
    try {
      const updated = await api.updatePriority(
        selectedGrievance.id,
        priorityDraft,
        user.id,
        'Priority updated by faculty'
      );
      setSelectedGrievance({ ...selectedGrievance, priority: updated.priority });
      setGrievances((prev) => prev.map((g) => (g.id === updated.id ? { ...g, priority: updated.priority } : g)));
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(selectedGrievance.id, 'FACULTY', user.username, commentText, 'FACULTY_TO_STUDENT');
    setCommentText('');
    alert('Comment sent to student.');
  };

  const handleEscalate = () => {
    if (!escalationReason.trim()) return;
    escalateGrievance(selectedGrievance.id, user.fullName, escalationReason);
    setEscalationReason('');
    alert('Grievance escalated to admin.');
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

  if (!user.department) {
    return (
      <div className="page">
        <Navbar />
        <div className="container center">
          <LiquidCard className="auth-card">
            <h3 className="section-title">Faculty setup</h3>
            <p className="muted">Provide your details to complete registration.</p>

            {setupError && <div className="status-pill status-danger">{setupError}</div>}

            <form onSubmit={handleSetupSubmit} className="form-stack">
              <input className="liquid-input" value={user.fullName} disabled />
              <input className="liquid-input" value={user.email} disabled />
              <select
                className="liquid-input"
                value={setupData.department}
                onChange={(e) => setSetupData({ ...setupData, department: e.target.value })}
                required
              >
                {categories.length === 0 && <option value="">Loading categories...</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                className="liquid-input"
                placeholder="College ID"
                value={setupData.collegeId}
                onChange={(e) => setSetupData({ ...setupData, collegeId: e.target.value })}
                required
              />
              <input
                className="liquid-input"
                placeholder="Phone number"
                value={setupData.phoneNumber}
                onChange={(e) => setSetupData({ ...setupData, phoneNumber: e.target.value })}
                required
              />
              <LiquidButton type="submit" variant="primary" className="full-width">
                Submit details
              </LiquidButton>
            </form>
          </LiquidCard>
        </div>
      </div>
    );
  }

  if (user.department && !user.isApproved) {
    return (
      <div className="page">
        <Navbar />
        <div className="container center">
          <LiquidCard className="auth-card">
            <h3 className="section-title">Pending approval</h3>
            <p className="muted">
              Thank you for submitting your request. An administrator will review it shortly.
            </p>
          </LiquidCard>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Navbar />
      <div className="container stack-lg">
        <LiquidCard>
          <div className="section-header">
            <div>
              <h2 className="section-title">{user.department.toUpperCase()} grievances</h2>
              <p className="muted">Anonymous reports assigned to your department.</p>
            </div>
          </div>

          <div className="grid-3">
            {grievances.length === 0 && <p className="muted">No grievances pending.</p>}
            {grievances.map((g) => {
              const escalated = isEscalated(g.id);
              return (
                <div
                  key={g.id}
                  className={`liquid-card liquid-card-soft ${escalated ? 'alert-card' : ''}`}
                >
                  <div className="card-meta">
                    <span className="mono">#{g.id}</span>
                    <span className={getStatusBadgeClass(g.status)}>{g.status}</span>
                  </div>
                  <h4 className="card-title">{g.title}</h4>
                  <p className="muted">Student: {g.userName}</p>
                  <p className="muted">Priority: {g.priority}</p>
                  {escalated && <p className="status-pill status-danger">Escalated</p>}
                  <LiquidButton onClick={() => setSelectedGrievance(g)} className="full-width">
                    Manage
                  </LiquidButton>
                </div>
              );
            })}
          </div>
        </LiquidCard>

        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <LiquidCard>
                <div className="modal-header">
                  <div>
                    <p className="eyebrow">Manage grievance</p>
                    <h3 className="section-title">#{selectedGrievance.id}</h3>
                  </div>
                  <LiquidButton variant="danger" onClick={() => setSelectedGrievance(null)}>
                    Close
                  </LiquidButton>
                </div>

                <div className="modal-grid">
                  <div>
                    <div className="panel">
                      <p><strong>Title:</strong> {selectedGrievance.title}</p>
                      <p><strong>Description:</strong> {selectedGrievance.description}</p>
                      <p><strong>Student:</strong> {selectedGrievance.userName}</p>
                      <p>
                        <strong>Current status:</strong>{' '}
                        <span className={getStatusBadgeClass(selectedGrievance.status)}>
                          {selectedGrievance.status}
                        </span>
                      </p>
                    </div>

                    <div className="panel-actions">
                      <h4 className="panel-title">Update status</h4>
                      <div className="button-row">
                        <LiquidButton variant="primary" onClick={() => handleUpdateStatus('IN_PROGRESS')}>
                          Start work
                        </LiquidButton>
                        <LiquidButton variant="primary" onClick={() => handleUpdateStatus('RESOLVED')}>
                          Mark resolved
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
                  </div>

                  <div>
                    <h4 className="panel-title">Conversation with student</h4>

                    <div style={{ marginBottom: '16px' }}>
                      <h5 className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Your messages to student:</h5>
                      <ul className="panel-list">
                        {getCommentsByType(selectedGrievance.id, 'FACULTY_TO_STUDENT').map((c) => (
                          <li key={c.id} className="panel-item">
                            <strong>You:</strong> {c.message}
                            <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                              {new Date(c.timestamp).toLocaleDateString()}
                            </span>
                          </li>
                        ))}
                        {getCommentsByType(selectedGrievance.id, 'FACULTY_TO_STUDENT').length === 0 && (
                          <li className="panel-item">No messages sent yet.</li>
                        )}
                      </ul>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <h5 className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Student responses:</h5>
                      <ul className="panel-list">
                        {getCommentsByType(selectedGrievance.id, 'STUDENT_TO_FACULTY').map((c) => (
                          <li key={c.id} className="panel-item">
                            <strong>{c.authorUsername}:</strong> {c.message}
                            <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                              {new Date(c.timestamp).toLocaleDateString()}
                            </span>
                          </li>
                        ))}
                        {getCommentsByType(selectedGrievance.id, 'STUDENT_TO_FACULTY').length === 0 && (
                          <li className="panel-item">No responses from student yet.</li>
                        )}
                      </ul>
                    </div>

                    <textarea
                      className="liquid-input"
                      rows="3"
                      placeholder="Send message to student"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <LiquidButton variant="primary" onClick={handleAddComment} style={{ marginTop: '8px' }}>
                      Send message
                    </LiquidButton>

                    <h4 className="panel-title">Escalate to admin</h4>
                    <textarea
                      className="liquid-input"
                      rows="2"
                      placeholder="Reason for escalation"
                      value={escalationReason}
                      onChange={(e) => setEscalationReason(e.target.value)}
                    />
                    <LiquidButton variant="danger" onClick={handleEscalate}>
                      Escalate
                    </LiquidButton>
                  </div>
                </div>
              </LiquidCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
