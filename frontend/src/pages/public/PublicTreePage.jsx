import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { treeApi } from '../../api/treeApi';
import { healthApi } from '../../api/healthApi';
import { 
  Trees, 
  MapPin, 
  Calendar, 
  HeartHandshake, 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowLeft,
  Smartphone,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';

// Custom marker icon
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const PublicTreePage = () => {
  const { treeCode, id } = useParams();
  const [tree, setTree] = useState(null);
  const [latestHealth, setLatestHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchTree = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        let treeData = null;
        if (treeCode) {
          // Public endpoint for code lookup
          treeData = await treeApi.getPublicTreeByCode(treeCode);
        } else if (id) {
          treeData = await treeApi.getTreeById(id);
        }

        if (treeData) {
          setTree(treeData);
          // Try fetching latest health record if accessible
          try {
            const healthRecord = await healthApi.getLatestHealthRecord(treeData.id);
            if (healthRecord) setLatestHealth(healthRecord);
          } catch (e) {
            // Unauthenticated public visitor: baseline health already in tree response
          }
        } else {
          setErrorMsg('Tree not found.');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Tree not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchTree();
  }, [treeCode, id]);

  const getHealthBadgeClass = (status) => {
    switch (status) {
      case 'HEALTHY': return 'badge-healthy';
      case 'STRESSED': return 'badge-stressed';
      case 'DEAD':
      case 'UNHEALTHY': return 'badge-unhealthy';
      default: return 'badge-unknown';
    }
  };

  const getHealthColor = (status) => {
    switch (status) {
      case 'HEALTHY': return '#16a34a';
      case 'STRESSED': return '#ea580c';
      case 'DEAD':
      case 'UNHEALTHY': return '#dc2626';
      default: return '#64748b';
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdf4', padding: '20px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🌱</div>
          <div style={{ fontWeight: 800, color: '#15803d', fontSize: '1.2rem' }}>Retrieving Tree Passport...</div>
          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>Connecting to TreeGuard database</div>
        </div>
      </div>
    );
  }

  if (errorMsg || !tree) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', padding: '20px' }}>
        <div className="card" style={{ maxWidth: '440px', width: '100%', textAlign: 'center', padding: '32px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>⚠️</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991b1b', marginBottom: '8px' }}>Tree Record Not Found</h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '20px' }}>
            {errorMsg || 'The requested tree identifier was not found in the registry.'}
          </p>
          <Link to="/login" className="btn-primary" style={{ justifyContent: 'center', margin: '0 auto' }}>
            Go to TreeGuard Portal
          </Link>
        </div>
      </div>
    );
  }

  const effectiveHealth = latestHealth?.predictedHealth || tree.latestHealthStatus || 'UNKNOWN';
  const effectiveConfidence = latestHealth?.confidencePercentage ?? tree.latestHealthConfidencePercentage;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '20px 16px' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ background: '#15803d', color: '#fff', borderRadius: '10px', padding: '6px' }}>
              <Trees size={20} />
            </div>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#14532d', lineHeight: '1.1' }}>TREEGUARD</div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700 }}>SMART TREE MONITORING PASSPORT</div>
            </div>
          </div>

          <Link to="/login" className="btn-outline" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
            Sign In
          </Link>
        </div>

        {/* Google Lens Scanned Pill */}
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '12px',
          padding: '8px 12px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.78rem',
          color: '#1d4ed8'
        }}>
          <Smartphone size={16} />
          <span>Tree Record &bull; Scanned via Google Lens / Digital QR</span>
        </div>

        {tree.latestHealthImagePath && (
          <img
            src={tree.latestHealthImagePath}
            alt={`Registration photo of ${tree.treeName}`}
            style={{ display: 'block', width: '100%', maxHeight: '360px', objectFit: 'cover', borderRadius: '12px', marginBottom: '16px' }}
          />
        )}

        {tree.species?.toLowerCase() === 'unable to determine' && (
          <div role="status" style={{ padding: '10px 12px', marginBottom: '16px', borderRadius: '10px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.82rem' }}>
            The AI could not identify the species confidently. No species guess was made.
          </div>
        )}

        {/* Tree Overview Card */}
        <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#15803d', letterSpacing: '0.06em' }}>
                {tree.treeCode}
              </div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '2px 0 4px' }}>
                {tree.treeName}
              </h1>
              <div style={{ fontSize: '0.95rem', color: '#475569', fontStyle: 'italic', fontWeight: 600 }}>
                {tree.species}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className={`badge ${getHealthBadgeClass(effectiveHealth)}`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                {effectiveHealth}
              </span>
              {effectiveConfidence != null && effectiveConfidence > 0 && (
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', fontWeight: 600 }}>
                  Uncalibrated model score: {effectiveConfidence}%
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            <div style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>PLANTING DATE</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>
                {tree.plantingDate}
              </div>
            </div>

            <div style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>ESTIMATED AGE</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>
                {tree.ageInMonths} Months
              </div>
            </div>

            <div style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>REGISTRATION STATUS</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#15803d', marginTop: '2px' }}>
                {tree.status || 'ACTIVE'}
              </div>
            </div>
          </div>

          {/* Location & GPS */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
              <MapPin size={16} color="#15803d" />
              <span>Geolocation: {tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)}</span>
            </div>
            {tree.locationAddress && (
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '22px' }}>
                {tree.locationAddress}
              </div>
            )}
          </div>

          {/* Map */}
          {tree.latitude && tree.longitude && (
            <div style={{ height: '220px', borderRadius: '14px', overflow: 'hidden', border: '1px solid #cbd5e1', marginBottom: '20px' }}>
              <MapContainer
                center={[tree.latitude, tree.longitude]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[tree.latitude, tree.longitude]} icon={customIcon}>
                  <Popup>
                    <strong>{tree.treeName}</strong><br />
                    {tree.species} ({effectiveHealth})
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          )}

          {/* Health Analysis Details */}
          {(latestHealth || tree.latestHealthConfidencePercentage != null) && (
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 800, color: '#14532d', marginBottom: '8px' }}>
                <Activity size={16} color="#15803d" />
                <span>AI Health Vision Assessment</span>
              </div>
              {latestHealth?.notes && (
                <p style={{ fontSize: '0.82rem', color: '#334155', lineHeight: '1.5', margin: '0 0 10px' }}>
                  {latestHealth.notes}
                </p>
              )}
              {(latestHealth?.confidencePercentage ?? tree.latestHealthConfidencePercentage) === 0 && (
                <p style={{ fontSize: '0.78rem', color: '#92400e', margin: '0 0 10px' }}>
                  Health prediction is uncertain; no reliable confidence score is available.
                </p>
              )}
              {latestHealth?.preprocessingInfo && (
                <div style={{ fontSize: '0.72rem', color: '#64748b', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  <strong>Diagnostic Features:</strong> {latestHealth.preprocessingInfo}
                </div>
              )}

            </div>
          )}
          {(tree.latestRecommendation || tree.latestFertilizerRecommendation) && (
            <div style={{ marginTop: '16px' }}>
              {tree.latestRecommendation && (
                <div style={{ padding: '12px 14px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '8px' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>CARE RECOMMENDATION</div>
                  <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: 0, fontWeight: 600 }}>{tree.latestRecommendation}</p>
                </div>
              )}
              {tree.latestFertilizerRecommendation && (
                <FertilizerGuidanceCard text={tree.latestFertilizerRecommendation} />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', padding: '10px' }}>
          TreeGuard Smart Environmental Platform &bull; Scannable via Google Lens &amp; QR
        </div>
      </div>
    </div>
  );
};

export default PublicTreePage;
