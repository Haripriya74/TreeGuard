import React, { useState, useEffect } from 'react';
import { caretakerApi } from '../../api/caretakerApi';
import { Trees, MapPin, Camera, TrendingUp, QrCode, Lightbulb, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import QrCodeModal from '../../components/qr/QrCodeModal';

const MyAssignedTreesPage = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedQr, setSelectedQr] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const list = await caretakerApi.getMyAssignedTrees();
        setTrees(list || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = trees.filter(t => 
    t.treeCode?.toLowerCase().includes(search.toLowerCase()) ||
    t.treeName?.toLowerCase().includes(search.toLowerCase()) ||
    t.species?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d' }}>
            My Assigned Trees ({trees.length})
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Trees allocated to your care for routine watering, photo checks, and growth tracking
          </p>
        </div>

        <div style={{ minWidth: '240px', position: 'relative' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '10px' }} />
          <input
            type="text"
            placeholder="Search your trees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading your assigned trees...</div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No assigned trees found.
          </div>
        ) : (
          filtered.map((tree) => (
            <div key={tree.id} className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#15803d', backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: '6px' }}>
                  {tree.treeCode}
                </span>
                <span className={`badge badge-${(tree.latestHealthStatus || 'unknown').toLowerCase()}`}>
                  {tree.latestHealthStatus || 'UNKNOWN'}
                </span>
              </div>

              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a', marginBottom: '2px' }}>
                {tree.treeName}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic', marginBottom: '12px' }}>
                {tree.species} &bull; Planted: {tree.plantingDate}
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.75rem', color: '#334155', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                  <MapPin size={13} color="#15803d" />
                  <strong>GPS:</strong> {tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)}
                </div>
                {tree.locationAddress && <div>{tree.locationAddress}</div>}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <Link
                  to={`/caretaker/health?treeId=${tree.id}`}
                  className="btn-primary"
                  style={{ justifyContent: 'center', padding: '8px', fontSize: '0.75rem' }}
                >
                  <Camera size={14} />
                  <span>Analyze Health</span>
                </Link>
                <Link
                  to={`/caretaker/growth?treeId=${tree.id}`}
                  className="btn-secondary"
                  style={{ justifyContent: 'center', padding: '8px', fontSize: '0.75rem' }}
                >
                  <TrendingUp size={14} />
                  <span>Log Growth</span>
                </Link>
              </div>

              <div style={{ marginTop: '8px', textAlign: 'center' }}>
                <button
                  onClick={() => setSelectedQr(tree)}
                  style={{ background: 'none', color: '#15803d', fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <QrCode size={13} />
                  <span>View Tree QR Code</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <QrCodeModal isOpen={!!selectedQr} onClose={() => setSelectedQr(null)} tree={selectedQr} />
    </div>
  );
};

export default MyAssignedTreesPage;