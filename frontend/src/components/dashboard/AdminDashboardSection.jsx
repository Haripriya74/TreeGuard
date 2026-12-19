import React from 'react';
import { 
  Trees, 
  Users, 
  ClipboardCheck, 
  Lightbulb, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  TrendingUp, 
  HeartHandshake,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import HealthDistributionChart from '../charts/HealthDistributionChart';
import SurvivalDistributionChart from '../charts/SurvivalDistributionChart';
import LeafletTreeMap from '../maps/LeafletTreeMap';

const AdminDashboardSection = ({ dashboardData, loading }) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
        <Activity size={32} className="animate-spin" style={{ margin: '0 auto 12px', color: '#15803d' }} />
        <div style={{ fontWeight: 600 }}>Loading live dashboard analytics from database...</div>
      </div>
    );
  }

  if (!dashboardData) return null;

  const {
    totalTrees = 0,
    totalCaretakers = 0,
    totalMonitoringUpdates = 0,
    totalRecommendations = 0,
    urgentAlerts = 0,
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
    trees = []
  } = dashboardData;

  const statCards = [
    { title: 'TOTAL TREES', value: totalTrees, icon: Trees, color: '#15803d', bg: '#dcfce7' },
    { title: 'TOTAL CARETAKERS', value: totalCaretakers, icon: Users, color: '#0284c7', bg: '#e0f2fe' },
    { title: 'MONITORING UPDATES', value: totalMonitoringUpdates, icon: ClipboardCheck, color: '#7c3aed', bg: '#f3e8ff' },
    { title: 'TOTAL RECOMMENDATIONS', value: totalRecommendations, icon: Lightbulb, color: '#d97706', bg: '#fef3c7' },
    { title: 'URGENT ALERTS', value: urgentAlerts, icon: AlertTriangle, color: '#dc2626', bg: '#fee2e2' },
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
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#14532d', letterSpacing: '-0.02em' }}>
              DASHBOARD &amp; ANALYTICS (MODULE 7)
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
              Centralized real-time environmental survival tracking &amp; telemetry
            </div>
          </div>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '20px' }}>
          Live MySQL Synchronized
        </span>
      </div>

      {/* 5 Statistics Summary Cards */}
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

      {/* Health & Survival Analytics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* Health Distribution */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HeartHandshake size={18} color="#15803d" />
              <span>HEALTH ANALYTICS</span>
            </h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>CNN Classification</span>
          </div>

          <HealthDistributionChart healthy={healthyTrees} stressed={stressedTrees} unhealthy={unhealthyTrees} dead={deadTrees} unknown={unknownTrees} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '6px', marginTop: '16px', textAlign: 'center' }}>
            <div style={{ backgroundColor: '#f0fdf4', padding: '10px 4px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#15803d' }}>HEALTHY</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#14532d' }}>{healthyTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fff7ed', padding: '10px 4px', borderRadius: '10px', border: '1px solid #fed7aa' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#c2410c' }}>STRESSED</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#9a3412' }}>{stressedTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fef2f2', padding: '10px 4px', borderRadius: '10px', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#dc2626' }}>DISEASED</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991b1b' }}>{unhealthyTrees}</div>
            </div>
            <div style={{ backgroundColor: '#f1f5f9', padding: '10px 4px', borderRadius: '10px', border: '1px solid #94a3b8' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#334155' }}>DEAD</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{deadTrees}</div>
            </div>
            <div style={{ backgroundColor: '#f8fafc', padding: '10px 4px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>UNKNOWN</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#334155' }}>{unknownTrees}</div>
            </div>
          </div>
        </div>

        {/* Survival Distribution & Percentage */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="#15803d" />
              <span>SURVIVAL ANALYTICS</span>
            </h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Lifecycle Tracking</span>
          </div>

          <SurvivalDistributionChart survived={survivedTrees} atRisk={atRiskTrees} dead={deadTrees} />

          {/* Survival Percentage Gauge Card */}
          <div style={{ marginTop: '16px', backgroundColor: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                OVERALL SURVIVAL RATE
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: survivalPercentage >= 80 ? '#15803d' : survivalPercentage >= 50 ? '#d97706' : '#dc2626' }}>
                {survivalPercentage}%
              </span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                width: `${Math.min(100, Math.max(0, survivalPercentage))}%`,
                height: '100%',
                backgroundColor: survivalPercentage >= 80 ? '#22c55e' : survivalPercentage >= 50 ? '#f59e0b' : '#ef4444',
                borderRadius: '4px',
                transition: 'width 0.5s ease'
              }}></div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '12px', textAlign: 'center' }}>
            <div style={{ backgroundColor: '#ecfdf5', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#047857' }}>SURVIVED</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#065f46' }}>{survivedTrees}</div>
            </div>
            <div style={{ backgroundColor: '#fefce8', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b45309' }}>AT RISK</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#92400e' }}>{atRiskTrees}</div>
            </div>
            <div style={{ backgroundColor: '#f1f5f9', padding: '8px', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>DEAD</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#334155' }}>{deadTrees}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tree Map Section */}
      <div id="admin-tree-map-card" className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d' }}>
              ALL REGISTERED TREES (LEAFLET + OPENSTREETMAP)
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Visualizing GPS coordinate markers with health and survival telemetry
            </div>
          </div>
          <Link to="/admin/map" className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
            <span>Full Map View</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
        <LeafletTreeMap trees={trees} height="420px" />
      </div>

      {/* 3 Activity Summaries Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Recent Monitoring Updates */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ClipboardCheck size={16} color="#15803d" />
              <span>Recent Monitoring Updates</span>
            </h4>
            <Link to="/admin/growth" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#15803d' }}>
              View All
            </Link>
          </div>

          {recentMonitoringUpdates.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              No monitoring updates recorded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentMonitoringUpdates.slice(0, 4).map((u) => (
                <div key={u.id} style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#15803d' }}>
                      {u.treeCode}
                    </span>
                    <span className={`badge badge-${u.healthStatus?.toLowerCase()}`}>
                      {u.healthStatus}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                    {u.treeName}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                    {u.growthObservation || u.remarks || 'Routine check logged.'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Recommendations */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lightbulb size={16} color="#d97706" />
              <span>Rule-Based Recommendations</span>
            </h4>
            <Link to="/admin/recommendations" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#15803d' }}>
              View All
            </Link>
          </div>

          {recentRecommendations.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              No active recommendations generated yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentRecommendations.slice(0, 4).map((r) => (
                <div key={r.id} style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#15803d' }}>
                      {r.treeCode}
                    </span>
                    <span className={`badge badge-${r.priority?.toLowerCase()}`}>
                      {r.priority}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#334155', fontWeight: 500, lineHeight: 1.3 }}>
                    {r.recommendationText}
                  </div>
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

        {/* Recent Alerts */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={16} color="#dc2626" />
              <span>Recent Alerts &amp; Notifications</span>
            </h4>
            <Link to="/admin/notifications" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#15803d' }}>
              View All
            </Link>
          </div>

          {recentNotifications.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              No recent notifications found.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentNotifications.slice(0, 4).map((n) => (
                <div key={n.id} style={{ padding: '10px', backgroundColor: n.read ? '#f8fafc' : '#fef2f2', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0f172a' }}>
                      {n.title}
                    </span>
                    <span className={`badge badge-${n.priority?.toLowerCase()}`}>
                      {n.priority}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {n.message}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardSection;