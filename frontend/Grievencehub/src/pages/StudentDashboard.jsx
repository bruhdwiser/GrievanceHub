import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { LiquidCard } from '../components/LiquidCard';
import { LiquidButton } from '../components/LiquidButton';
import { getComments, getCommentsByType, addComment } from '../utils/mockStorage';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '', categoryId: '', priority: 'LOW' });
  const [loading, setLoading] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [priorityDraft, setPriorityDraft] = useState('LOW');
  const [studentResponseText, setStudentResponseText] = useState('');

  useEffect(() => {
    loadCategories();
    loadGrievances();
    loadFaculties();
  }, [user]);

  const loadFaculties = async () => {
    try {
      const data = await api.getFacultyContacts();
      setFaculties(data || []);
    } catch (e) {
      console.error('Failed to load faculties');
    }
  };

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0) setFormData((f) => ({ ...f, categoryId: data[0].id }));
    } catch (e) {
      console.error(e);
    }
  };

  const loadGrievances = async () => {
    try {
      const data = await api.getUserGrievances(user.id);
      setGrievances(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (selectedGrievance?.priority) {
      setPriorityDraft(selectedGrievance.priority);
    }
  }, [selectedGrievance]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createGrievance({
        ...formData,
        userId: user.id
      });
      setFormData({ title: '', description: '', categoryId: categories[0]?.id, priority: 'LOW' });
      await loadGrievances();
    } catch (e) {
      alert(e.message);
    }
    setLoading(false);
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

  const handleUpdatePriority = async () => {
    if (!selectedGrievance) return;
    try {
      const updated = await api.updatePriority(
        selectedGrievance.id,
        priorityDraft,
        user.id,
        'Priority updated by student'
      );
      setSelectedGrievance({ ...selectedGrievance, priority: updated.priority });
      setGrievances((prev) => prev.map((g) => (g.id === updated.id ? { ...g, priority: updated.priority } : g)));
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAddStudentResponse = () => {
    if (!studentResponseText.trim() || !selectedGrievance) return;
    addComment(selectedGrievance.id, 'STUDENT', user.username, studentResponseText, 'STUDENT_TO_FACULTY');
    setStudentResponseText('');
    alert('Response sent to faculty.');
  };

  return (
    <div className="page">
      <Navbar />
      <div className="container stack-lg">
        <LiquidCard>
          <div className="section-header">
            <div>
              <h2 className="section-title">Submit a new grievance</h2>
              <p className="muted">Create a structured report for faster resolution.</p>
            </div>
          </div>
          <form onSubmit={handleCreate} className="form-grid">
            <input
              required
              placeholder="Title"
              className="liquid-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <textarea
              required
              placeholder="Description"
              className="liquid-input"
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />

            <div className="form-row">
              <select
                className="liquid-input"
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="liquid-input"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="LOW">Low priority</option>
                <option value="MEDIUM">Medium priority</option>
                <option value="HIGH">High priority</option>
              </select>
            </div>

            <LiquidButton type="submit" variant="primary" disabled={loading}>
              Submit grievance
            </LiquidButton>
          </form>
        </LiquidCard>

        <LiquidCard>
          <div className="section-header">
            <div>
              <h2 className="section-title">My grievances</h2>
              <p className="muted">Track progress and review responses.</p>
            </div>
          </div>
          <div className="grid-3">
            {grievances.length === 0 && <p className="muted">No grievances submitted yet.</p>}
            {grievances.map((g) => (
              <div key={g.id} className="liquid-card liquid-card-soft">
                <div className="card-meta">
                  <span className="mono">#{g.id}</span>
                  <span className={getStatusBadgeClass(g.status)}>{g.status}</span>
                </div>
                <h4 className="card-title">{g.title}</h4>
                <p className="muted">Category: {g.categoryName}</p>
                <p className="muted">Priority: {g.priority}</p>
                <LiquidButton onClick={() => setSelectedGrievance(g)}>View details</LiquidButton>
              </div>
            ))}
          </div>
        </LiquidCard>

        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <LiquidCard>
                <div className="modal-header">
                  <div>
                    <p className="eyebrow">Grievance</p>
                    <h3 className="section-title">
                      #{selectedGrievance.id} {selectedGrievance.title}
                    </h3>
                  </div>
                  <LiquidButton variant="danger" onClick={() => setSelectedGrievance(null)}>
                    Close
                  </LiquidButton>
                </div>
                <div className="panel">
                  <p><strong>Description:</strong> {selectedGrievance.description}</p>
                  <p><strong>Status:</strong> {selectedGrievance.status}</p>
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

                  <h4 className="panel-title">Faculty responses</h4>
                  <ul className="panel-list">
                    {getCommentsByType(selectedGrievance.id, 'FACULTY_TO_STUDENT').map((c) => (
                      <li key={c.id} className="panel-item">
                        <strong>{c.authorUsername} (Faculty):</strong> {c.message}
                        <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                          {new Date(c.timestamp).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                    {getCommentsByType(selectedGrievance.id, 'FACULTY_TO_STUDENT').length === 0 && (
                      <li className="panel-item">No responses from faculty yet.</li>
                    )}
                  </ul>

                  <h4 className="panel-title" style={{ marginTop: '16px' }}>Your responses to faculty</h4>
                  <ul className="panel-list">
                    {getCommentsByType(selectedGrievance.id, 'STUDENT_TO_FACULTY').map((c) => (
                      <li key={c.id} className="panel-item">
                        <strong>You:</strong> {c.message}
                        <span className="muted" style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                          {new Date(c.timestamp).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <textarea
                    className="liquid-input"
                    rows="3"
                    placeholder="Reply to faculty..."
                    value={studentResponseText}
                    onChange={(e) => setStudentResponseText(e.target.value)}
                    style={{ marginTop: '12px' }}
                  />
                  <LiquidButton variant="primary" onClick={handleAddStudentResponse} style={{ marginTop: '8px' }}>
                    Send response
                  </LiquidButton>

                  <h4 className="panel-title">Assigned faculty contacts</h4>
                  {faculties.filter((f) => f.department === selectedGrievance.categoryName).length === 0 ? (
                    <p className="muted">No faculty assigned for this category.</p>
                  ) : (
                    faculties
                      .filter((f) => f.department === selectedGrievance.categoryName)
                      .map((f, i) => (
                        <div key={i} className="panel-card">
                          <p><strong>Name:</strong> {f.fullName}</p>
                          <p>
                            <strong>Email:</strong>{' '}
                            <a href={`mailto:${f.email}`} className="link">
                              {f.email}
                            </a>
                          </p>
                          <p><strong>Phone:</strong> {f.phoneNumber}</p>
                        </div>
                      ))
                  )}

                  {selectedGrievance.status === 'RESOLVED' && (
                    <div className="panel-card accent">
                      <p>Grievance resolved. You can submit feedback.</p>
                      <LiquidButton variant="primary">Submit feedback</LiquidButton>
                    </div>
                  )}
                </div>
              </LiquidCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
