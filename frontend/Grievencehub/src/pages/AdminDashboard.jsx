import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { MinecraftCard } from '../components/MinecraftCard';
import { MinecraftButton } from '../components/MinecraftButton';
import { getEscalations } from '../utils/mockStorage';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [assignedCategory, setAssignedCategory] = useState('');

  useEffect(() => {
    loadData();
  }, []);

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
      case 'PENDING': return 'badge-pending';
      case 'IN_PROGRESS': return 'badge-in-progress';
      case 'RESOLVED': return 'badge-resolved';
      case 'CLOSED': return 'badge-closed';
      default: return 'badge-pending';
    }
  };

  const total = grievances.length;
  const pending = grievances.filter(g => g.status === 'PENDING').length;
  const resolved = grievances.filter(g => g.status === 'RESOLVED').length;

  const categoryStats = grievances.reduce((acc, g) => {
    acc[g.categoryName] = (acc[g.categoryName] || 0) + 1;
    return acc;
  }, {});
  
  // Filter unapproved faculties. Depending on serialization it might be `u.role` string or `u.role.name`
  const pendingFaculties = users.filter(u => {
    const rName = typeof u.role === 'object' ? u.role?.name : u.role;
    return rName === 'FACULTY' && !u.isApproved;
  });

  return (
    <div>
      <Navbar />
      <div className="mc-container">
        
        {/* Pending Faculty Section */}
        {pendingFaculties.length > 0 && (
          <MinecraftCard className="mb-4" style={{ borderColor: 'var(--mc-gold)' }}>
            <h3 style={{ color: 'var(--mc-gold)' }}>👨‍🏫 PENDING FACULTY APPROVALS ({pendingFaculties.length})</h3>
            <div className="flex" style={{ flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              {pendingFaculties.map((f, i) => (
                <div key={i} className="mc-card mc-card-stone" style={{ margin: 0, padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>{f.fullName} ({f.username})</h4>
                    <p style={{ margin: 0, fontSize: '12px' }}>Requested Department: <strong>{f.department || 'None'}</strong></p>
                    <p style={{ margin: 0, fontSize: '12px' }}>College ID: {f.collegeId} | Phone: {f.phoneNumber}</p>
                    <p style={{ margin: 0, fontSize: '12px' }}>Email: {f.email}</p>
                  </div>
                  <MinecraftButton variant="primary" onClick={() => {
                    setSelectedFaculty(f);
                    setAssignedCategory(f.department || (categories.length > 0 ? categories[0].name : ''));
                  }}>Review & Approve</MinecraftButton>
                </div>
              ))}
            </div>
          </MinecraftCard>
        )}

        {/* Analytics Section */}
        <MinecraftCard isStone className="mb-4">
          <h3>📊 ANALYTICS DASHBOARD (Admin Only)</h3>
          <div className="flex" style={{ gap: '20px', marginBottom: '20px' }}>
            <div className="mc-card text-center" style={{ flex: 1, margin: 0, padding: '10px' }}>
              <h4>Total</h4>
              <p style={{ fontSize: '2rem', margin: 0 }}>{total}</p>
              <span>📚</span>
            </div>
            <div className="mc-card text-center" style={{ flex: 1, margin: 0, padding: '10px' }}>
              <h4>Pending</h4>
              <p style={{ fontSize: '2rem', margin: 0 }}>{pending}</p>
              <span>⏳</span>
            </div>
            <div className="mc-card text-center" style={{ flex: 1, margin: 0, padding: '10px' }}>
              <h4>Resolved</h4>
              <p style={{ fontSize: '2rem', margin: 0 }}>{resolved}</p>
              <span>✅</span>
            </div>
          </div>
          
          <div style={{ backgroundColor: '#000', color: '#fff', padding: '10px', fontFamily: 'monospace' }}>
            <p>BY CATEGORY:</p>
            {Object.keys(categoryStats).map(cat => {
              const num = categoryStats[cat];
              const pct = total > 0 ? Math.round((num / total) * 100) : 0;
              const blocks = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10));
              return (
                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', width: '300px' }}>
                  <span>{cat}:</span>
                  <span>{blocks} {pct}% ({num})</span>
                </div>
              );
            })}
          </div>
        </MinecraftCard>

        {/* Escalations Section */}
        {escalations.length > 0 && (
          <MinecraftCard className="mb-4" style={{ borderColor: 'var(--mc-redstone)' }}>
            <h3 style={{ color: 'var(--mc-redstone)' }}>🚨 ESCALATED ISSUES</h3>
            <div className="flex" style={{ flexDirection: 'column', gap: '10px' }}>
              {escalations.map((esc, i) => {
                const g = grievances.find(x => x.id === esc.grievanceId);
                return (
                  <div key={i} className="mc-card mc-card-stone" style={{ margin: 0, padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0' }}>#{esc.grievanceId} Escalated by {esc.facultyName}</h4>
                      <p style={{ margin: 0, fontSize: '12px' }}>Reason: {esc.reason}</p>
                      {g && <p style={{ margin: 0, fontSize: '12px', color: 'var(--mc-diamond)' }}>Student: {g.userName} ({g.userEmail})</p>}
                    </div>
                    {g && <MinecraftButton variant="danger" onClick={() => setSelectedGrievance(g)}>👁️ View Details</MinecraftButton>}
                  </div>
                );
              })}
            </div>
          </MinecraftCard>
        )}

        {/* All Grievances Section */}
        <MinecraftCard>
          <h3>📋 ALL GRIEVANCES (De-anonymized)</h3>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
            <thead>
              <tr style={{ backgroundColor: '#000', color: '#fff' }}>
                <th style={{ padding: '10px', border: '2px solid #555' }}>ID</th>
                <th style={{ padding: '10px', border: '2px solid #555' }}>Title</th>
                <th style={{ padding: '10px', border: '2px solid #555' }}>Student Info</th>
                <th style={{ padding: '10px', border: '2px solid #555' }}>Category</th>
                <th style={{ padding: '10px', border: '2px solid #555' }}>Status</th>
                <th style={{ padding: '10px', border: '2px solid #555' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {grievances.map(g => (
                <tr key={g.id} style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: '#fff' }}>
                  <td style={{ padding: '10px', border: '2px solid #555', textAlign: 'center' }}>{g.id}</td>
                  <td style={{ padding: '10px', border: '2px solid #555' }}>{g.title}</td>
                  <td style={{ padding: '10px', border: '2px solid #555' }}>
                    <strong>{g.userName}</strong><br/>
                    <span style={{ fontSize: '10px', color: 'var(--mc-gold)' }}>{g.userEmail}</span>
                  </td>
                  <td style={{ padding: '10px', border: '2px solid #555', textAlign: 'center' }}>{g.categoryName}</td>
                  <td style={{ padding: '10px', border: '2px solid #555', textAlign: 'center' }}>
                    <span className={`mc-badge ${getStatusBadgeClass(g.status)}`}>{g.status}</span>
                  </td>
                  <td style={{ padding: '10px', border: '2px solid #555', textAlign: 'center' }}>
                    <MinecraftButton onClick={() => setSelectedGrievance(g)}>Manage</MinecraftButton>
                  </td>
                </tr>
              ))}
              {grievances.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '10px', textAlign: 'center' }}>No grievances found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </MinecraftCard>

        {/* Manage Grievance Modal */}
        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <MinecraftCard>
                <div className="flex justify-between items-center mb-4">
                  <h3>Admin Override: #{selectedGrievance.id}</h3>
                  <MinecraftButton variant="danger" onClick={() => setSelectedGrievance(null)}>❌</MinecraftButton>
                </div>
                
                <div className="p-4 mb-4" style={{ backgroundColor: '#000', color: '#fff', fontSize: '12px', border: '4px solid #555' }}>
                  <p><strong>Title:</strong> {selectedGrievance.title}</p>
                  <p><strong>Description:</strong> {selectedGrievance.description}</p>
                  <p style={{ color: 'var(--mc-diamond)' }}><strong>Real Student Identity:</strong> {selectedGrievance.userName} ({selectedGrievance.userEmail})</p>
                  <p><strong>Category:</strong> {selectedGrievance.categoryName}</p>
                </div>

                <div className="flex" style={{ gap: '10px' }}>
                  <MinecraftButton variant="primary" onClick={() => alert('Demo: Status Overriden')}>Override Status</MinecraftButton>
                  <MinecraftButton variant="danger" onClick={() => alert('Demo: Grievance Reassigned')}>Reassign to other Faculty</MinecraftButton>
                </div>
              </MinecraftCard>
            </div>
          </div>
        )}
        
        {/* Approve Faculty Modal */}
        {selectedFaculty && (
          <div className="modal-backdrop" onClick={() => setSelectedFaculty(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', margin: '0 auto' }}>
              <MinecraftCard>
                <div className="flex justify-between items-center mb-4">
                  <h3>Approve Faculty</h3>
                  <MinecraftButton variant="danger" onClick={() => setSelectedFaculty(null)}>❌</MinecraftButton>
                </div>
                
                <p>Assign category to <strong>{selectedFaculty.fullName}</strong>:</p>
                
                <form onSubmit={handleApproveFaculty}>
                  <select 
                    className="mc-input w-full mb-4" 
                    value={assignedCategory}
                    onChange={e => setAssignedCategory(e.target.value)}
                    required
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                  
                  <MinecraftButton type="submit" variant="primary" className="w-full">✔️ CONFIRM APPROVAL</MinecraftButton>
                </form>
              </MinecraftCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
