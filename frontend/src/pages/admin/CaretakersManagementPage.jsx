import React, { useState, useEffect } from 'react';
import { caretakerApi } from '../../api/caretakerApi';
import { treeApi } from '../../api/treeApi';
import { 
  Users, 
  UserPlus, 
  Trees, 
  Phone, 
  Mail
} from 'lucide-react';

const CaretakersManagementPage = () => {
  const [caretakers, setCaretakers] = useState([]);
  const [trees, setTrees] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const [caretakerForm, setCaretakerForm] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    phoneNumber: ''
  });

  const [assignForm, setAssignForm] = useState({
    caretakerId: '',
    treeId: '',
    notes: 'Assigned for weekly watering & inspection.'
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [cList, tList, aList] = await Promise.all([
        caretakerApi.getAllCaretakers(),
        treeApi.getAllTrees(),
        caretakerApi.getAllAssignments()
      ]);
      setCaretakers(cList || []);
      setTrees(tList || []);
      setAssignments(aList || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddCaretaker = async (e) => {
    e.preventDefault();
    try {
      await caretakerApi.addCaretaker(caretakerForm);
      setShowAddModal(false);
      setCaretakerForm({ username: '', email: '', password: '', fullName: '', phoneNumber: '' });
      loadData();
    } catch (err) {
      alert('Error adding caretaker: ' + err.message);
    }
  };

  const handleAssignTree = async (e) => {
    e.preventDefault();
    try {
      await caretakerApi.assignTree({
        caretakerId: parseInt(assignForm.caretakerId),
        treeId: parseInt(assignForm.treeId),
        notes: assignForm.notes
      });
      setShowAssignModal(false);
      loadData();
    } catch (err) {
      alert('Error assigning tree: ' + err.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d' }}>
            Caretaker Management (Module 3)
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Manage caretaker personnel, allocate trees, and supervise responsibilities
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setShowAddModal(true)} className="btn-secondary">
            <UserPlus size={16} />
            <span>Add Caretaker</span>
          </button>
          <button onClick={() => setShowAssignModal(true)} className="btn-primary">
            <Trees size={16} />
            <span>Assign Tree</span>
          </button>
        </div>
      </div>

      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d', marginBottom: '14px' }}>
        Registered Caretakers ({caretakers.length})
      </h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {caretakers.map((c) => (
          <div key={c.id} className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                padding: '12px',
                borderRadius: '12px',
                fontWeight: 800
              }}>
                <Users size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
                  {c.fullName}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  @{c.username} &bull; <span style={{ color: '#15803d', fontWeight: 700 }}>ACTIVE</span>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={14} color="#94a3b8" />
                <span>{c.email}</span>
              </div>
              {c.phoneNumber && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} color="#94a3b8" />
                  <span>{c.phoneNumber}</span>
                </div>
              )}
            </div>

            <div style={{
              backgroundColor: '#f8fafc',
              padding: '10px 12px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #e2e8f0'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Assigned Trees</span>
              <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#15803d' }}>
                {c.assignedTreesCount} Trees
              </span>
            </div>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d', marginBottom: '14px' }}>
        Active Tree Assignments
      </h3>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
              <th style={{ padding: '12px 16px' }}>Tree Code</th>
              <th style={{ padding: '12px 16px' }}>Tree Name</th>
              <th style={{ padding: '12px 16px' }}>Assigned Caretaker</th>
              <th style={{ padding: '12px 16px' }}>Date Assigned</th>
              <th style={{ padding: '12px 16px' }}>Assignment Notes</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                  No active tree assignments recorded yet.
                </td>
              </tr>
            ) : (
              assignments.map((a) => (
                <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: '#15803d' }}>
                    {a.treeCode}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>
                    {a.treeName}
                  </td>
                  <td style={{ padding: '12px 16px', color: '#0369a1', fontWeight: 700 }}>
                    {a.caretakerName} (@{a.caretakerUsername})
                  </td>
                  <td style={{ padding: '12px 16px', color: '#64748b' }}>
                    {a.assignedDate}
                  </td>
                  <td style={{ padding: '12px 16px', color: '#64748b' }}>
                    {a.notes || 'Routine supervision'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, padding: '20px'
        }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '24px', maxWidth: '440px', width: '100%' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.2rem', color: '#14532d', marginBottom: '16px' }}>Add Caretaker</h2>
            <form onSubmit={handleAddCaretaker}>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Full Name *</label>
                <input type="text" required value={caretakerForm.fullName} onChange={(e) => setCaretakerForm({ ...caretakerForm, fullName: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Username *</label>
                <input type="text" required value={caretakerForm.username} onChange={(e) => setCaretakerForm({ ...caretakerForm, username: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Email *</label>
                <input type="email" required value={caretakerForm.email} onChange={(e) => setCaretakerForm({ ...caretakerForm, email: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Phone Number</label>
                <input type="tel" value={caretakerForm.phoneNumber} onChange={(e) => setCaretakerForm({ ...caretakerForm, phoneNumber: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Temporary Password *</label>
                <input type="password" required minLength={6} value={caretakerForm.password} onChange={(e) => setCaretakerForm({ ...caretakerForm, password: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Caretaker</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssignModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, padding: '20px'
        }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '24px', maxWidth: '440px', width: '100%' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.2rem', color: '#14532d', marginBottom: '16px' }}>Assign Tree to Caretaker</h2>
            <form onSubmit={handleAssignTree}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Select Caretaker *</label>
                <select
                  required
                  value={assignForm.caretakerId}
                  onChange={(e) => setAssignForm({ ...assignForm, caretakerId: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
                >
                  <option value="">-- Choose Caretaker --</option>
                  {caretakers.map(c => <option key={c.id} value={c.id}>{c.fullName} (@{c.username})</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Select Tree *</label>
                <select
                  required
                  value={assignForm.treeId}
                  onChange={(e) => setAssignForm({ ...assignForm, treeId: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
                >
                  <option value="">-- Choose Tree --</option>
                  {trees.map(t => <option key={t.id} value={t.id}>{t.treeCode} - {t.treeName} ({t.species})</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>Instructions / Notes</label>
                <input
                  type="text"
                  value={assignForm.notes}
                  onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAssignModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Assign Tree</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaretakersManagementPage;