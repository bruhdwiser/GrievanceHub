import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { MinecraftCard } from '../components/MinecraftCard';
import { MinecraftButton } from '../components/MinecraftButton';
import { getComments } from '../utils/mockStorage';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '', categoryId: '', priority: 'LOW' });
  const [loading, setLoading] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState(null);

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
      console.error("Failed to load faculties");
    }
  };

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0) setFormData(f => ({ ...f, categoryId: data[0].id }));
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
      case 'PENDING': return 'badge-pending';
      case 'IN_PROGRESS': return 'badge-in-progress';
      case 'RESOLVED': return 'badge-resolved';
      case 'CLOSED': return 'badge-closed';
      default: return 'badge-pending';
    }
  };

  return (
    <div>
      <Navbar />
      <div className="mc-container">
        
        <MinecraftCard isStone className="mb-4">
          <h3>📜 SUBMIT NEW GRIEVANCE (Crafting)</h3>
          <form onSubmit={handleCreate} className="flex" style={{ flexDirection: 'column', gap: '10px' }}>
            <input 
              required 
              placeholder="Title" 
              className="mc-input" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
            <textarea 
              required 
              placeholder="Description" 
              className="mc-input" 
              rows="3"
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
            
            <div className="flex" style={{ gap: '10px' }}>
              <select 
                className="mc-input" 
                value={formData.categoryId} 
                onChange={e => setFormData({...formData, categoryId: e.target.value})}
              >
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              
              <select 
                className="mc-input" 
                value={formData.priority} 
                onChange={e => setFormData({...formData, priority: e.target.value})}
              >
                <option value="LOW">✓ Low Priority</option>
                <option value="MEDIUM">⚡ Medium Priority</option>
                <option value="HIGH">🔥 High Priority</option>
              </select>
            </div>
            
            <MinecraftButton type="submit" variant="primary" disabled={loading}>
              ⚒️ SUBMIT GRIEVANCE
            </MinecraftButton>
          </form>
        </MinecraftCard>

        <MinecraftCard>
          <h3>📦 MY GRIEVANCES (Chest)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {grievances.length === 0 && <p>No grievances in chest.</p>}
            {grievances.map(g => (
              <div key={g.id} className="mc-card mc-card-stone" style={{ padding: '16px', margin: 0 }}>
                <h4>#{g.id} {g.title}</h4>
                <div style={{ marginBottom: '10px' }}>
                  <span className={`mc-badge ${getStatusBadgeClass(g.status)}`}>{g.status}</span>
                </div>
                <p style={{ fontSize: '12px' }}>Category: {g.categoryName}</p>
                <p style={{ fontSize: '12px' }}>Priority: {g.priority}</p>
                <MinecraftButton onClick={() => setSelectedGrievance(g)}>👁️ View Details</MinecraftButton>
              </div>
            ))}
          </div>
        </MinecraftCard>

        {/* Details Modal */}
        {selectedGrievance && (
          <div className="modal-backdrop" onClick={() => setSelectedGrievance(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <MinecraftCard>
                <div className="flex justify-between items-center mb-4">
                  <h3>#{selectedGrievance.id} {selectedGrievance.title}</h3>
                  <MinecraftButton variant="danger" onClick={() => setSelectedGrievance(null)}>❌</MinecraftButton>
                </div>
                <div className="p-4" style={{ backgroundColor: '#000', color: '#fff', fontSize: '12px', border: '4px solid #555' }}>
                  <p><strong>Description:</strong> {selectedGrievance.description}</p>
                  <p><strong>Status:</strong> {selectedGrievance.status}</p>
                  
                  {/* LocalStorage Comments Demo */}
                  <h4 style={{ marginTop: '20px', color: 'var(--mc-diamond)' }}>Faculty Responses:</h4>
                  <ul>
                    {getComments(selectedGrievance.id).map(c => (
                      <li key={c.id} style={{ marginBottom: '10px', borderBottom: '1px dashed #555', paddingBottom: '5px' }}>
                        <strong style={{ color: 'var(--mc-gold)' }}>Faculty Response:</strong> {c.message}
                      </li>
                    ))}
                    {getComments(selectedGrievance.id).length === 0 && <li>No responses yet.</li>}
                  </ul>
                  
                  {/* Faculty Contact Info */}
                  <h4 style={{ marginTop: '20px', color: 'var(--mc-gold)' }}>👨‍🏫 Assigned Faculty Contacts:</h4>
                  {faculties.filter(f => f.department === selectedGrievance.categoryName).length === 0 ? (
                    <p>No faculty assigned yet for this category.</p>
                  ) : (
                    faculties.filter(f => f.department === selectedGrievance.categoryName).map((f, i) => (
                      <div key={i} className="mt-2 p-3" style={{ backgroundColor: 'rgba(255,170,0,0.1)', border: '2px solid var(--mc-gold)' }}>
                        <p><strong>Name:</strong> {f.fullName}</p>
                        <p><strong>Email:</strong> <a href={`mailto:${f.email}`} style={{ color: '#fff', textDecoration: 'underline' }}>{f.email}</a></p>
                        <p><strong>Phone:</strong> {f.phoneNumber}</p>
                      </div>
                    ))
                  )}
                  
                  {selectedGrievance.status === 'RESOLVED' && (
                    <div className="mt-4 p-4" style={{ backgroundColor: 'rgba(0,255,0,0.1)', border: '2px dashed var(--mc-green-primary)' }}>
                       <p>Grievance is resolved! You can submit feedback (demo).</p>
                       <MinecraftButton variant="primary">Submit Feedback</MinecraftButton>
                    </div>
                  )}
                </div>
              </MinecraftCard>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
