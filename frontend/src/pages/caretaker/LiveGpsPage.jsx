import React, { useState, useEffect } from 'react';
import { caretakerApi } from '../../api/caretakerApi';
import LeafletTreeMap from '../../components/maps/LeafletTreeMap';
import { Navigation, MapPin, RefreshCw, AlertCircle } from 'lucide-react';

const LiveGpsPage = () => {
  const [trees, setTrees] = useState([]);
  const [currentGps, setCurrentGps] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const captureGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setErrorMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCurrentGps([pos.coords.latitude, pos.coords.longitude]);
        setGpsAccuracy(pos.coords.accuracy);
      },
      (err) => {
        setErrorMsg('Could not acquire GPS: ' + err.message);
      },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    captureGps();
    const loadTrees = async () => {
      try {
        const list = await caretakerApi.getMyAssignedTrees();
        setTrees(list || []);
      } catch (e) {
        console.error(e);
      }
    };
    loadTrees();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Navigation size={24} color="#15803d" />
            <span>Live GPS Navigator (Leaflet + OpenStreetMap)</span>
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Assigned tree markers relative to your real-time field coordinates
          </p>
        </div>

        <button onClick={captureGps} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          <RefreshCw size={14} />
          <span>Refresh My GPS</span>
        </button>
      </div>

      {currentGps && (
        <div style={{ backgroundColor: '#dcfce7', padding: '12px 18px', borderRadius: '12px', border: '1px solid #86efac', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#15803d', fontWeight: 700, fontSize: '0.9rem' }}>
            <MapPin size={18} />
            <span>Current Device Location: {currentGps[0].toFixed(5)}, {currentGps[1].toFixed(5)}</span>
          </div>
          {gpsAccuracy && (
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#166534' }}>
              Accuracy: ±{Math.round(gpsAccuracy)} meters
            </span>
          )}
        </div>
      )}

      {errorMsg && (
        <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem' }}>
          {errorMsg}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <LeafletTreeMap
          trees={trees}
          height="600px"
          center={currentGps || [12.9716, 77.5946]}
          zoom={14}
        />
      </div>
    </div>
  );
};

export default LiveGpsPage;