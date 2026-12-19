import React, { useState, useEffect } from 'react';
import { treeApi } from '../../api/treeApi';
import LeafletTreeMap from '../../components/maps/LeafletTreeMap';
import { Map, RefreshCw } from 'lucide-react';

const FullMapPage = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTrees = async () => {
    setLoading(true);
    try {
      const list = await treeApi.getAllTrees();
      setTrees(list || []);
    } catch (e) {
      console.error('Failed to load trees for map:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrees();

    // Auto-refresh when a tree is registered anywhere in the application
    const onTreeRegistered = () => {
      loadTrees();
    };
    window.addEventListener('treeguard:treeRegistered', onTreeRegistered);
    return () => window.removeEventListener('treeguard:treeRegistered', onTreeRegistered);
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Map size={24} color="#15803d" />
            <span>Interactive Tree Map (Leaflet + OpenStreetMap)</span>
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Real-time geolocation pins with color-coded health and survival indicators
          </p>
        </div>
        <button onClick={loadTrees} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
          <RefreshCw size={14} />
          <span>Refresh GPS Pins</span>
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <LeafletTreeMap trees={trees} height="650px" zoom={12} />
      </div>
    </div>
  );
};

export default FullMapPage;
