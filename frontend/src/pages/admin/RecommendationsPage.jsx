import React, { useState, useEffect } from 'react';
import { recommendationApi } from '../../api/recommendationApi';
import { Lightbulb, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const list = await recommendationApi.getAllRecommendations();
        setRecommendations(list || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d' }}>
          Rule-Based Recommendations (Module 6)
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Automated action guidelines derived deterministically from health, survival, and monitoring recency
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading recommendations...</div>
        ) : recommendations.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No recommendations generated yet.
          </div>
        ) : (
          recommendations.map((r) => (
            <div key={r.id} className="card" style={{
              borderLeft: r.priority === 'URGENT' ? '5px solid #dc2626' : r.priority === 'HIGH' ? '5px solid #ea580c' : '5px solid #16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#15803d' }}>
                    {r.treeCode} - {r.treeName}
                  </span>
                  <span className={`badge badge-${r.priority?.toLowerCase()}`}>
                    {r.priority} PRIORITY
                  </span>
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  {r.recommendationText}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Rule Engine Trigger: {r.ruleTriggered} &bull; Generated: {new Date(r.generatedAt).toLocaleString()}
                </div>
                {r.fertilizerRecommendation && (
                  <FertilizerGuidanceCard text={r.fertilizerRecommendation} />
                )}
              </div>

              <Link to={`/admin/trees/${r.treeId}`} className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                <span>Inspect Tree</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecommendationsPage;