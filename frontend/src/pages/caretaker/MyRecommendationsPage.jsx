import React, { useState, useEffect } from 'react';
import { caretakerApi } from '../../api/caretakerApi';
import { recommendationApi } from '../../api/recommendationApi';
import { Lightbulb, Trees, AlertTriangle, CheckCircle2 } from 'lucide-react';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';

const MyRecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const trees = await caretakerApi.getMyAssignedTrees();
        const recPromises = trees.map(t => recommendationApi.getLatestRecommendation(t.id).catch(() => null));
        const recList = await Promise.all(recPromises);
        setRecommendations(recList.filter(r => r != null));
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
          My Tree Recommendations (Module 6)
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Rule-based maintenance guidelines computed specifically for your assigned trees
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading your recommendations...</div>
        ) : recommendations.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No active recommendations for your assigned trees.
          </div>
        ) : (
          recommendations.map(r => (
            <div
              key={r.id}
              className="card"
              style={{
                borderLeft: r.priority === 'URGENT' ? '5px solid #dc2626' : r.priority === 'HIGH' ? '5px solid #ea580c' : '5px solid #16a34a'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#15803d' }}>
                  {r.treeCode} - {r.treeName}
                </span>
                <span className={`badge badge-${r.priority?.toLowerCase()}`}>
                  {r.priority} PRIORITY
                </span>
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                {r.recommendationText}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Trigger Rule: {r.ruleTriggered}
              </div>
              {r.fertilizerRecommendation && (
                <FertilizerGuidanceCard text={r.fertilizerRecommendation} />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyRecommendationsPage;