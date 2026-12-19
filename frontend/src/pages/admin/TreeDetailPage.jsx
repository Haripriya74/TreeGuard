import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { treeApi } from '../../api/treeApi';
import { healthApi } from '../../api/healthApi';
import { growthApi } from '../../api/growthApi';
import { recommendationApi } from '../../api/recommendationApi';
import { 
  Trees, 
  MapPin, 
  Calendar, 
  QrCode, 
  HeartHandshake, 
  TrendingUp, 
  Lightbulb, 
  ArrowLeft
} from 'lucide-react';
import LeafletTreeMap from '../../components/maps/LeafletTreeMap';
import QrCodeModal from '../../components/qr/QrCodeModal';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';

const TreeDetailPage = () => {
  const { id } = useParams();
  const [tree, setTree] = useState(null);
  const [healthRecords, setHealthRecords] = useState([]);
  const [monitoringHistory, setMonitoringHistory] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [t, hList, mList, comp, rList] = await Promise.all([
          treeApi.getTreeById(id),
          healthApi.getTreeHealthRecords(id).catch(() => []),
          growthApi.getTreeMonitoringHistory(id).catch(() => []),
          growthApi.getMonitoringComparison(id).catch(() => null),
          recommendationApi.getTreeRecommendations(id).catch(() => [])
        ]);
        setTree(t);
        setHealthRecords(hList || []);
        setMonitoringHistory(mList || []);
        setComparison(comp);
        setRecommendations(rList || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Loading tree profile...</div>;
  }

  if (!tree) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Tree Not Found</h2>
        <Link to="/admin/trees" className="btn-primary" style={{ marginTop: '16px' }}>Back to Directory</Link>
      </div>
    );
  }

  const latestHealth = healthRecords.length > 0 ? healthRecords[0] : null;
  const latestRec = recommendations.length > 0 ? recommendations[0] : null;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <Link to="/admin/trees" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: 700, fontSize: '0.85rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Trees Directory</span>
        </Link>
        <button onClick={() => setShowQrModal(true)} className="btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
          <QrCode size={15} />
          <span>View / Print QR Badge</span>
        </button>
      </div>

      <div className="card" style={{ padding: '24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <span style={{ fontSize: '1rem', fontWeight: 800, backgroundColor: '#dcfce7', color: '#15803d', padding: '3px 10px', borderRadius: '6px' }}>
              {tree.treeCode}
            </span>
            <span className={`badge badge-${(latestHealth?.predictedHealth || 'unknown').toLowerCase()}`}>
              {latestHealth?.predictedHealth === 'UNHEALTHY' ? 'DISEASED' : (latestHealth?.predictedHealth || 'UNKNOWN')}
            </span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#14532d', marginTop: '4px' }}>
            {tree.treeName === 'Unidentified Plant' ? 'Registered Plant' : tree.treeName}
          </h1>
          <div style={{ fontSize: '0.9rem', color: '#64748b', fontStyle: 'italic' }}>
            {tree.species && tree.species.toLowerCase() !== 'unable to determine' && (
              <>Species: {tree.species} &bull; </>
            )}
            Planted: {tree.plantingDate} ({tree.ageInMonths} Months Old)
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>GPS Coordinates</div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>
            {tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 600 }}>
            {tree.locationAddress || 'Registered Site'}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ borderLeft: '5px solid #d97706' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '1rem', color: '#14532d' }}>
                <Lightbulb size={20} color="#d97706" />
                <span>ACTIVE RECOMMENDATION (MODULE 6)</span>
              </div>
              <span className={`badge badge-${(latestRec?.priority || 'normal').toLowerCase()}`}>
                {latestRec?.priority || 'NORMAL'}
              </span>
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1e293b', marginBottom: '6px' }}>
              {latestRec?.recommendationText || 'Continue regular watering and maintenance.'}
            </div>
            <FertilizerGuidanceCard text={latestRec?.fertilizerRecommendation || 'Fertilizer guidance is unavailable for this health record; avoid applying fertilizer until the plant has been assessed.'} />
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '10px' }}>
              Rule Triggered: <strong>{latestRec?.ruleTriggered || 'STANDARD_MONITORING'}</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
            {tree.qrCodeData && (
              <img
                src={tree.qrCodeData}
                alt={`QR code for ${tree.treeCode}`}
                style={{ width: '150px', height: '150px', imageRendering: 'pixelated' }}
              />
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#14532d', marginBottom: '6px' }}>TREE ID QR CODE</h3>
              <div style={{ fontSize: '0.8rem', color: '#334155', wordBreak: 'break-all' }}>
                {tree.qrCodeUrl || 'QR destination is unavailable.'}
              </div>
              <button onClick={() => setShowQrModal(true)} className="btn-secondary" style={{ marginTop: '10px', padding: '6px 12px', fontSize: '0.8rem' }}>
                <QrCode size={15} />
                <span>Download / Print QR</span>
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#14532d', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={18} color="#15803d" />
              <span>GEOLOCATION (OPENSTREETMAP)</span>
            </h3>
            <LeafletTreeMap trees={[tree]} height="280px" center={[tree.latitude, tree.longitude]} zoom={15} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#14532d', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <HeartHandshake size={18} color="#15803d" />
              <span>AI HEALTH ANALYSIS (MODULE 4)</span>
            </h3>

            {latestHealth ? (
              <div>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '14px' }}>
                  {latestHealth.imagePath && (
                    <img
                      src={latestHealth.imagePath}
                      alt="Registered tree plant photo"
                      style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #cbd5e1' }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>PREDICTED STATUS</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: latestHealth.predictedHealth === 'HEALTHY' ? '#15803d' : latestHealth.predictedHealth === 'STRESSED' ? '#c2410c' : latestHealth.predictedHealth === 'UNKNOWN' ? '#64748b' : '#dc2626' }}>
                      {latestHealth.predictedHealth === 'UNHEALTHY' ? 'DISEASED / UNHEALTHY' : latestHealth.predictedHealth}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                      {latestHealth.confidencePercentage === 0
                        ? 'Uncertain — no reliable confidence score'
                        : `Model confidence score: ${latestHealth.confidencePercentage ?? 'Unavailable'}${latestHealth.confidencePercentage != null ? '%' : ''}`}
                    </div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', fontSize: '0.8rem', color: '#334155' }}>
                  {latestHealth.notes}
                </div>
              </div>
            ) : (
              <div style={{ padding: '20px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                No image health analyses uploaded yet.
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#14532d', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrendingUp size={18} color="#15803d" />
              <span>GROWTH &amp; SURVIVAL LOGS (MODULE 5)</span>
            </h3>

            {monitoringHistory.length === 0 ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                No periodic monitoring records logged yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {monitoringHistory.slice(0, 3).map((m) => (
                  <div key={m.id} style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span className={`badge badge-${m.survivalStatus?.toLowerCase()}`}>
                        {m.survivalStatus}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {new Date(m.recordedDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 600 }}>
                      {m.growthObservation || m.remarks}
                    </div>
                    {m.estimatedHeightCm && (
                      <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 700, marginTop: '2px' }}>
                        Height: {m.estimatedHeightCm} cm
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <QrCodeModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} tree={tree} />
    </div>
  );
};

export default TreeDetailPage;