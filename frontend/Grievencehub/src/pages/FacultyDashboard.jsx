import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { MinecraftCard } from '../components/MinecraftCard';
import { MinecraftButton } from '../components/MinecraftButton';
import { addComment, escalateGrievance, isEscalated } from '../utils/mockStorage';

export const FacultyDashboard = () => {
  const { user, login } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  
  const [commentText, setCommentText] = useState('');
  const [escalationReason, setEscalationReason] = useState('');
  const [categories, setCategories] = useState([]);

  // Setup form state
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

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0) setSetupData(prev => ({ ...prev, department: data[0].name }));
    } catch (e) { console.error("Failed to load categories"); }
  };

  const loadGrievances = async () => {
    try {
      const data = await api.getAllGrievances();
      const filtered = data
        .filter(g => g.categoryName === user.department)
        .map(g => ({
          ...g,
          userName: '🎭 Anonymous Student',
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
      
      // Update local user state so we move to the next screen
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
      await api.updateStatus(selectedGrievance.id, newStatus, user.id, "Status updated by faculty");
      setSelectedGrievance({ ...selectedGrievance, status: newStatus });
      loadGrievances();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(selectedGrievance.id, "FACULTY", user.username, commentText);
    setCommentText('');
    alert('Comment sent to student.');
  };

  const handleEscalate = () => {
    if (!escalationReason.trim()) return;
    escalateGrievance(selectedGrievance.id, user.fullName, escalationReason);
    setEscalationReason('');
    alert('Grievance Escalated to Admin!');
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'badge-pending';
      case 'IN_PROGRESS': return 'badge-in-progress';
      case 'RESOLVED': return 'badge-resolved';
      case 'CLOSED': return 'badge-closed';
      default: return 'badge-pending';
    }
  };

  // State 1: Needs Setup
  if (!user.department) {
    return (
      <div>
        <Navbar />
        <div className="mc-container flex items-center" style={{ minHeight: '80vh', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <MinecraftCard>
              <h3 className="text-center">📝 Faculty Setup</h3>
              <p className="text-center mb-4">Please provide your details to complete registration.</p>
              
              {setupError && <div className="mc-badge badge-pending mb-4 w-full" style={{ display: 'block', backgroundColor: 'var(--mc-redstone)' }}>{setupError}</div>}
              
              <form onSubmit={handleSetupSubmit}>
                <div style={{ marginBottom: '10px' }}>
                  <label>Full Name</label>
                  <input className="mc-input" value={user.fullName} disabled />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Email</label>
                  <input className="mc-input" value={user.email} disabled />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Department / Category Preference</label>
                  <select 
                    className="mc-input" 
                    value={setupData.department}
                    onChange={e => setSetupData({...setupData, department: e.target.value})}
                    required
                  >
                    {categories.length === 0 && <option value="">Loading categories...</option>}
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>College ID</label>
                  <input className="mc-input" placeholder="e.g. FAC-1234" value={setupData.collegeId} onChange={e => setSetupData({...setupData, collegeId: e.target.value})} required />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label>Phone Number</label>
                  <input className="mc-input" placeholder="e.g. 9876543210" value={setupData.phoneNumber} onChange={e => setSetupData({...setupData, phoneNumber: e.target.value})} required />
                </div>
                <MinecraftButton type="submit" variant="primary" className="w-full mt-4" style={{ width: '100%' }}>
                  Submit Details
                </MinecraftButton>
              </form>
            </MinecraftCard>
          </div>
        </div>
      </div>
    );
  }

  // State 2: Pending Approval
  if (user.department && !user.isApproved) {
    return (
      <div>
        <Navbar />
        <div className="mc-container flex items-center" style={{ minHeight: '80vh', justifyContent: 'center' }}>
          <MinecraftCard>
            <h3 className="text-center" style={{ color: 'var(--mc-gold)' }}>⏳ Pending Approval</h3>
            <p className="text-center mt-4" style={{ fontSize: '18px' }}>
              Thankyou for Submitting Your Request, administrator will assign your role at the earliest
            </p>
          </MinecraftCard>
        </div>
      </div>
    );
  }

  // State 3: Approved Dashboard
  return (
    <div>
      <Navbar />
      <div className="mc-container">
        <MinecraftCard>
          <h3>🏗️ {user.department.toUpperCase()} GRIEVANCES</h3>
          <p>Showing anonymous grievances assigned to your department.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', marginTop: '20px' }}>
            {grievances.length === 0 && <p>No grievances pending.</p>}
            {grievances.map(g => {
              const escalated = isEscalated(g.id);
              return (
                <div key={g.id} className="mc-card mc-card-stone" style={{ padding: '16px', margin: 0, border: escalated ? '4px solid var(--mc-redstone)' : undefined }}>
                  <h4>#{g.id} {g.title}</h4>
                  <p>Student: <strong>{g.userName}</strong></p>
                  <div style={{ marginBottom: '10px' }}>
                    <span className={`mc-badge ${getStatusBadgeClass(g.status)}`}>{g.status}</span>
                  </div>
                  <p style={{ fontSize: '12px' }}>Priority: {g.priority}</p>
                  {escalated && <p style={{ color: 'var(--mc-redstone)', fontWeight: 'bold' }}>⚠️ Escalated</p>}
                  <MinecraftButton onClick={() => setSelectedGrievance(g)} className="w-full">🔧 Manage</MinecraftButton>
                </div>
              );
            })}
          </div>
        </MinecraftCard>

        {/* Manage Modal */}
        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <MinecraftCard>
                <div className="flex justify-between items-center mb-4">
                  <h3>Manage #{selectedGrievance.id}</h3>
                  <MinecraftButton variant="danger" onClick={() => setSelectedGrievance(null)}>❌</MinecraftButton>
                </div>
                
                <div className="flex" style={{ gap: '20px' }}>
                  {/* Left Column: Details & Status */}
                  <div style={{ flex: 1 }}>
                    <div className="p-4" style={{ backgroundColor: '#000', color: '#fff', fontSize: '12px', border: '4px solid #555' }}>
                      <p><strong>Title:</strong> {selectedGrievance.title}</p>
                      <p><strong>Description:</strong> {selectedGrievance.description}</p>
                      <p><strong>Student:</strong> {selectedGrievance.userName} (Hidden)</p>
                      <p><strong>Current Status:</strong> <span className={`mc-badge ${getStatusBadgeClass(selectedGrievance.status)}`}>{selectedGrievance.status}</span></p>
                    </div>

                    <div className="mt-4">
                      <h4>Update Status</h4>
                      <div className="flex" style={{ gap: '10px' }}>
                        <MinecraftButton variant="primary" onClick={() => handleUpdateStatus('IN_PROGRESS')}>Start Work (In Progress)</MinecraftButton>
                        <MinecraftButton variant="primary" onClick={() => handleUpdateStatus('RESOLVED')}>Mark Resolved</MinecraftButton>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <MinecraftCard isStone style={{ padding: '16px', margin: 0 }}>
                      <h4>💬 Comment</h4>
                      <textarea 
                        className="mc-input" 
                        placeholder="Message to anonymous student..." 
                        rows="3"
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                      ></textarea>
                      <MinecraftButton variant="primary" onClick={handleAddComment}>📨 Send</MinecraftButton>
                    </MinecraftCard>

                    <MinecraftCard isStone style={{ padding: '16px', margin: 0 }}>
                      <h4>⚠️ Escalate to Admin</h4>
                      <textarea 
                        className="mc-input" 
                        placeholder="Reason for escalation..." 
                        rows="2"
                        value={escalationReason}
                        onChange={e => setEscalationReason(e.target.value)}
                      ></textarea>
                      <MinecraftButton variant="danger" onClick={handleEscalate}>🚨 ESCALATE</MinecraftButton>
                    </MinecraftCard>
                  </div>
                </div>
              </MinecraftCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
