import React, { useState } from 'react';
import { MapPin, Navigation, Check, AlertCircle, Loader2 } from 'lucide-react';

const GpsPicker = ({ latitude, longitude, onLocationChange }) => {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const captureLiveGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setStatusMsg('Acquiring precise satellite GPS coordinates...');
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        onLocationChange(lat, lng);
        setLoading(false);
        setStatusMsg(`GPS Captured (Accuracy: ±${Math.round(position.coords.accuracy)}m)`);
      },
      (error) => {
        setLoading(false);
        setStatusMsg('');
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setErrorMsg('GPS permission denied. Please allow location access or type coordinates.');
            break;
          case error.POSITION_UNAVAILABLE:
            setErrorMsg('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            setErrorMsg('GPS request timed out. Please try again.');
            break;
          default:
            setErrorMsg('An unknown error occurred while capturing GPS.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#14532d', fontSize: '0.9rem' }}>
          <Navigation size={18} color="#15803d" />
          <span>Device GPS Coordinates</span>
        </div>
        <button
          type="button"
          onClick={captureLiveGps}
          disabled={loading}
          style={{
            backgroundColor: '#dcfce7',
            color: '#15803d',
            border: '1px solid #86efac',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
          <span>{loading ? 'Capturing...' : 'Capture Current GPS'}</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>
            Latitude (e.g. 12.9716)
          </label>
          <input
            type="number"
            step="any"
            required
            value={latitude || ''}
            onChange={(e) => onLocationChange(parseFloat(e.target.value) || 0, longitude)}
            placeholder="12.9716"
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.9rem'
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>
            Longitude (e.g. 77.5946)
          </label>
          <input
            type="number"
            step="any"
            required
            value={longitude || ''}
            onChange={(e) => onLocationChange(latitude, parseFloat(e.target.value) || 0)}
            placeholder="77.5946"
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.9rem'
            }}
          />
        </div>
      </div>

      {statusMsg && (
        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#15803d', fontWeight: 600 }}>
          <Check size={14} />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#dc2626', fontWeight: 600 }}>
          <AlertCircle size={14} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};

export default GpsPicker;