import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardApi } from '../../api/dashboardApi';
import { 
  Trees, 
  HeartHandshake, 
  Camera, 
  Navigation, 
  Lightbulb, 
  Bell, 
  RefreshCw,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CaretakerDashboardSection from '../../components/dashboard/CaretakerDashboardSection';
import ImageCaptureModal from '../../components/camera/ImageCaptureModal';

const CaretakerHome = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQuickCamera, setShowQuickCamera] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getCaretakerDashboard();
      setDashboardData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // 6 Functional Action Cards as required by Section 19
  const actionCards = [
    { title: 'Assigned Trees', desc: 'View trees under your care', icon: Trees, color: '#15803d', bg: '#dcfce7', to: '/caretaker/trees' },
    { title: 'Health Results', desc: 'CNN classification history', icon: HeartHandshake, color: '#0284c7', bg: '#e0f2fe', to: '/caretaker/health' },
    { title: 'Upload Tree Photo', desc: 'Camera capture & health check', icon: Camera, color: '#7c3aed', bg: '#f3e8ff', to: '/caretaker/health' },
    { title: 'Live GPS', desc: 'Device location & nearby trees', icon: Navigation, color: '#059669', bg: '#ecfdf5', to: '/caretaker/gps' },
    { title: 'My Recommendations', desc: 'Action guidelines for your trees', icon: Lightbulb, color: '#d97706', bg: '#fef3c7', to: '/caretaker/recommendations' },
    { title: 'My Notifications', desc: 'Urgent survival alerts', icon: Bell, color: '#dc2626', bg: '#fee2e2', to: '/caretaker/notifications' },
  ];

  return (
    <div>
      {/* Header Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
        border: '1px solid #bbf7d0',
        padding: '24px 28px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#14532d', letterSpacing: '-0.02em' }}>
              Caretaker Home
            </h1>
            <span style={{
              backgroundColor: '#dcfce7',
              color: '#15803d',
              fontWeight: 800,
              fontSize: '0.75rem',
              padding: '3px 10px',
              borderRadius: '9999px',
              border: '1px solid #86efac'
            }}>
              ROLE: CARETAKER
            </span>
          </div>
          <div style={{ fontSize: '0.95rem', color: '#475569' }}>
            Welcome, <strong>{user?.fullName || user?.username}</strong>! Here is your assigned monitoring overview.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={loadDashboard} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
            <RefreshCw size={15} />
            <span>Refresh Analytics</span>
          </button>
          <Link to="/caretaker/growth" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <Plus size={16} />
            <span>Log Growth Update</span>
          </Link>
        </div>
      </div>

      {/* 6 Functional Action Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '14px',
        marginBottom: '10px'
      }}>
        {actionCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link to={card.to} key={idx}>
              <div
                className="card"
                style={{
                  padding: '16px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  justifyContent: 'space-between',
                  border: '1px solid #e2e8f0',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <div style={{ backgroundColor: card.bg, color: card.color, padding: '8px', borderRadius: '10px' }}>
                    <Icon size={20} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
                    {card.title}
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {card.desc}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* MODULE 7: Personalized DASHBOARD & ANALYTICS Section */}
      <CaretakerDashboardSection dashboardData={dashboardData} loading={loading} />
    </div>
  );
};

export default CaretakerHome;