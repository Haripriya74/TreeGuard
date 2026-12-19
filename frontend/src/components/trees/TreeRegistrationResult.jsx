import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, MapPin, QrCode } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import FertilizerGuidanceCard from '../recommendations/FertilizerGuidanceCard';
import LeafletTreeMap from '../maps/LeafletTreeMap';

const TreeRegistrationResult = ({ result }) => {
  const tree = result?.tree;
  if (!tree) return null;

  const healthStatus = tree.latestHealthStatus || result.initialHealth?.predictedHealth || 'UNKNOWN';
  const qrUrl = tree.qrCodeUrl || `${window.location.origin}/trees/code/${tree.treeCode}`;

  return (
    <section className="card" style={{ marginBottom: '20px', borderLeft: '5px solid #15803d', backgroundColor: '#f0fdf4' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <CheckCircle2 size={24} color="#15803d" />
        <div>
          <strong style={{ color: '#14532d', fontSize: '0.95rem' }}>
            {tree.treeName} registered successfully!
          </strong>
          <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '2px' }}>
            Tree ID: <strong>{tree.treeCode}</strong> &bull; Species: <strong>{tree.species}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'stretch' }}>
        <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569', marginBottom: '6px' }}>
            TREE HEALTH STATUS
          </div>
          <span className={`badge badge-${healthStatus.toLowerCase()}`}>{healthStatus}</span>
          {result.initialHealth?.confidencePercentage != null && (
            <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#64748b' }}>
              Confidence: {result.initialHealth.confidencePercentage}%
            </div>
          )}
          {result.initialHealth?.explanation && (
            <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: '#475569' }}>
              {result.initialHealth.explanation}
            </p>
          )}
          <FertilizerGuidanceCard
            text={tree.latestFertilizerRecommendation}
            title="FERTILIZER RECOMMENDATION"
            compact
          />
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 800, color: '#475569', marginBottom: '10px' }}>
            <MapPin size={15} color="#15803d" />
            <span>REGISTERED TREE LOCATION</span>
          </div>
          <LeafletTreeMap trees={[tree]} height="240px" zoom={16} />
          {tree.locationAddress && (
            <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#475569' }}>{tree.locationAddress}</div>
          )}
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 800, color: '#475569', marginBottom: '10px' }}>
            <QrCode size={15} color="#15803d" />
            <span>TREE QR CODE</span>
          </div>
          {tree.qrCodeData ? (
            <img
              src={tree.qrCodeData.startsWith('data:') ? tree.qrCodeData : `data:image/png;base64,${tree.qrCodeData}`}
              alt={`QR code for ${tree.treeCode}`}
              style={{ width: '180px', height: '180px', maxWidth: '100%' }}
            />
          ) : (
            <QRCodeSVG value={qrUrl} size={180} level="H" includeMargin />
          )}
          <div style={{ marginTop: '8px', fontSize: '0.78rem', fontWeight: 700, color: '#14532d' }}>
            Scan to open the tree passport
          </div>
        </div>
      </div>
    </section>
  );
};

export default TreeRegistrationResult;
