import React from 'react';
import { 
  Trees, 
  ClipboardCheck, 
  Lightbulb, 
  Bell, 
  HeartHandshake, 
  ShieldCheck, 
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import HealthDistributionChart from '../charts/HealthDistributionChart';
import SurvivalDistributionChart from '../charts/SurvivalDistributionChart';
import LeafletTreeMap from '../maps/LeafletTreeMap';

const CaretakerDashboardSection = ({ dashboardData, loading }) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
        <Activity size={32} className="animate-spin" style={{ margin: '0 auto 12px', color: '#15803d' }} />
        <div style={{ fontWeight: 600 }}>Loading personalized dashboard analytics...</div>
      </div>
    );
  }

  if (!dashboardData) return null;

  const {
    assignedTreesCount = 0,
    monitoringUpdatesCount = 0,
    recommendationsCount = 0,
    unreadNotificationsCount = 0,
    healthyTrees = 0,
    stressedTrees = 0,
    unhealthyTrees = 0,
    unknownTrees = 0,
    survivedTrees = 0,
    atRiskTrees = 0,
    deadTrees = 0,
    survivalPercentage = 0.0,
    recentMonitoringUpdates = [],
    recentRecommendations = [],
    recentNotifications = [],
    assignedTrees = []
  } = dashboardData;

  const statCards = [
    { title: 'MY ASSIGNED TREES', value: assignedTreesCount, icon: Trees, color: '#15803d', bg: '#dcfce7' },
    { title: 'MY MONITORING UPDATES', value: monitoringUpdatesCount, icon: ClipboardCheck, color: '#7c3aed', bg: '#f3e8ff' },
    { title: 'MY RECOMMENDATIONS', value: recommendationsCount, icon: Lightbulb, color: '#d97706', bg: '#fef3c7' },
    { title: 'UNREAD NOTIFICATIONS', value: unreadNotificationsCount, icon: Bell, color: '#dc2626', bg: '#fee2e2' },
  ];

  return (
    <div style={{ marginTop: '30px' }}>
      {/* Module 7 Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '2px solid #bbf7d0',
        paddingBottom: '12px',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ backgroundColor: '#15803d', color: '#fff', padding: '6px', borderRadius: '8px' }}>
            <Activity size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#14532d', letterSpacing: '-0.02em' }}>
              PERSONALIZED DASHBOARD &amp; ANALYTICS (MODULE 7)
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
              Live telemetry and survival analysis strictly for your assigned trees
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {statCards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ backgroundColor: c.bg, color: c.color, padding: '14px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
                  {c.title}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.1, marginTop: '2px' }}>
                  {c.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Health & Survival Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* Health */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HeartHandshake size={18} color="#15803d" />
              <span>ASSIGNED TREES HEALTH</span>
            </h3>
          </div>
          <HealthDistributionChart healthy={healthyTrees} stressed={stressedTrees} unhealthy={unhealthyTrees} unknown={unknownTrees} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px', marginTop: '16px', textAlign: 'center' }}>
            <div style={{ backgroundColor: '#f0fdf4', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#15803d' }}>HEALTHY</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#14532d' }}>{healthyTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fff7ed', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#c2410c' }}>STRESSED</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#9a3412' }}>{stressedTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fef2f2', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#dc2626' }}>UNHEALTHY</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#991b1b' }}>{unhealthyTrees}</div>
            </div>
            <div style={{ backgroundColor: '#f1f5f9', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>UNKNOWN</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#334155' }}>{unknownTrees}</div>
            </div>
          </div>
        </div>

        {/* Survival */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="#15803d" />
              <span>ASSIGNED TREES SURVIVAL</span>
            </h3>
          </div>
          <SurvivalDistributionChart survived={survivedTrees} atRisk={atRiskTrees} dead={deadTrees} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '16px', textAlign: 'center' }}>
            <div style={{ backgroundColor: '#ecfdf5', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#047857' }}>SURVIVED</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#065f46' }}>{survivedTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fefce8', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b45309' }}>AT RISK</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#92400e' }}>{atRiskTrees}</div>
            </div>
            <div style={{ backgroundColor: '#f1f5f9', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>DEAD</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#334155' }}>{deadTrees}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Assigned Trees Map */}
      {assignedTrees.length > 0 && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d' }}>
              MY ASSIGNED TREES MAP (LEAFLET + OPENSTREETMAP)
            </h3>
            <Link to="/caretaker/trees" className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
              <span>View Tree List</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <LeafletTreeMap trees={assignedTrees} height="360px" />
        </div>
      )}

      {/* Summaries Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Recent Updates */}
        <div className="card">
          <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14532d', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ClipboardCheck size={16} color="#15803d" />
            <span>My Recent Monitoring Updates</span>
          </h4>
          {recentMonitoringUpdates.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              No monitoring updates logged yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentMonitoringUpdates.slice(0, 3).map((u) => (
                <div key={u.id} style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#15803d' }}>{u.treeCode}</span>
                    <span className={`badge badge-${u.healthStatus?.toLowerCase()}`}>{u.healthStatus}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#334155' }}>{u.growthObservation || u.remarks}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Recommendations */}
        <div className="card">
          <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14532d', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lightbulb size={16} color="#d97706" />
            <span>My Tree Recommendations</span>
          </h4>
          {recentRecommendations.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              No recommendations generated yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentRecommendations.slice(0, 3).map((r) => (
                <div key={r.id} style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#15803d' }}>{r.treeCode}</span>
                    <span className={`badge badge-${r.priority?.toLowerCase()}`}>{r.priority}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#334155' }}>{r.recommendationText}</div>
                  {r.fertilizerRecommendation && (
                    <div style={{ marginTop: '4px', fontSize: '0.74rem', color: '#166534', backgroundColor: '#f0fdf4', padding: '4px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      🌱 {r.fertilizerRecommendation.split('\n')[0]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CaretakerDashboardSection;