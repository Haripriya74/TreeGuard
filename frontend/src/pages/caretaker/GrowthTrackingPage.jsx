import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { treeApi } from '../../api/treeApi';
import { growthApi } from '../../api/growthApi';
import { useAuth } from '../../context/AuthContext';
import { 
  TrendingUp, 
  ShieldCheck, 
  Camera, 
  CheckCircle2, 
  Calendar, 
  ArrowRight, 
  Columns,
  Loader2,
  Trees,
  User,
  Activity,
  MapPin,
  Clock,
  ArrowUpRight,
  LineChart as ChartIcon,
  AlertCircle,
  FileText,
  Upload,
  RefreshCw,
  Info
} from 'lucide-react';
import ImageCaptureModal from '../../components/camera/ImageCaptureModal';

// Chart.js imports for Growth Progression Chart
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const GrowthTrackingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTreeId = searchParams.get('treeId');
  const { user, isAdmin } = useAuth();

  const [trees, setTrees] = useState([]);
  const [loadingTrees, setLoadingTrees] = useState(true);
  const [selectedTreeId, setSelectedTreeId] = useState(queryTreeId || '');
  const [comparison, setComparison] = useState(null);
  const [loadingComparison, setLoadingComparison] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Camera & Photo State
  const [showCam, setShowCam] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Monitoring Form State
  const [form, setForm] = useState({
    healthStatus: 'HEALTHY',
    survivalStatus: 'SURVIVED',
    growthObservation: '',
    foliageCondition: 'Thick and deep green',
    estimatedHeightCm: '',
    canopySpreadCm: '',
    remarks: ''
  });

  // Load all registered trees from the real database
  const loadTrees = async () => {
    setLoadingTrees(true);
    try {
      const list = await treeApi.getAllTrees();
      const allTrees = list || [];
      setTrees(allTrees);

      // Determine initial selected tree
      if (allTrees.length > 0) {
        if (queryTreeId && allTrees.some(t => t.id.toString() === queryTreeId)) {
          setSelectedTreeId(queryTreeId);
        } else if (!selectedTreeId || !allTrees.some(t => t.id.toString() === selectedTreeId)) {
          setSelectedTreeId(allTrees[0].id.toString());
        }
      }
    } catch (e) {
      console.error('Failed to load registered trees:', e);
      setErrorMessage('Failed to load registered trees from database.');
    } finally {
      setLoadingTrees(false);
    }
  };

  useEffect(() => {
    loadTrees();
  }, []);

  // When selected tree changes, load comparison records and update URL
  useEffect(() => {
    if (selectedTreeId) {
      loadComparison(selectedTreeId);
      setSearchParams({ treeId: selectedTreeId }, { replace: true });
    }
  }, [selectedTreeId]);

  const loadComparison = async (treeId) => {
    setLoadingComparison(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      const data = await growthApi.getMonitoringComparison(treeId);
      setComparison(data);
    } catch (e) {
      console.error('Failed to load growth comparison for tree:', treeId, e);
      setErrorMessage('Could not load growth comparison data.');
    } finally {
      setLoadingComparison(false);
    }
  };

  // Find currently selected tree metadata
  const selectedTree = useMemo(() => {
    return trees.find(t => t.id.toString() === selectedTreeId) || null;
  }, [trees, selectedTreeId]);

  // Handle form submission to record a periodic monitoring update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTreeId) {
      setErrorMessage('Please select a tree to log monitoring data.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.append('healthStatus', form.healthStatus);
      formData.append('survivalStatus', form.survivalStatus);
      if (form.growthObservation) formData.append('growthObservation', form.growthObservation);
      if (form.foliageCondition) formData.append('foliageCondition', form.foliageCondition);
      if (form.estimatedHeightCm) formData.append('estimatedHeightCm', form.estimatedHeightCm);
      if (form.canopySpreadCm) formData.append('canopySpreadCm', form.canopySpreadCm);
      if (form.remarks) formData.append('remarks', form.remarks);
      if (selectedFile) formData.append('file', selectedFile);

      await growthApi.addMonitoringRecord(selectedTreeId, formData);
      setSuccessMessage('Periodic monitoring update recorded successfully!');

      // Reset form
      setForm({
        healthStatus: 'HEALTHY',
        survivalStatus: 'SURVIVED',
        growthObservation: '',
        foliageCondition: 'Thick and deep green',
        estimatedHeightCm: '',
        canopySpreadCm: '',
        remarks: ''
      });
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);

      // Refresh comparison and tree list
      await loadComparison(selectedTreeId);
      await loadTrees();
    } catch (err) {
      console.error('Failed to record monitoring update:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to record monitoring update.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // Helper to format health badge colors
  const getHealthBadgeStyle = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'HEALTHY') return { bg: '#dcfce7', text: '#15803d', border: '#86efac' };
    if (s === 'STRESSED') return { bg: '#ffedd5', text: '#c2410c', border: '#fed7aa' };
    if (s === 'UNHEALTHY' || s === 'AT_RISK') return { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
    if (s === 'DEAD') return { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
    return { bg: '#e0f2fe', text: '#0369a1', border: '#bae6fd' };
  };

  // Prepare Chart Data from comparison history
  const chartData = useMemo(() => {
    if (!comparison || !comparison.history || comparison.history.length === 0) {
      return null;
    }

    const history = comparison.history;
    const labels = history.map(h => {
      if (!h.recordedDate) return 'Log';
      return new Date(h.recordedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
    });

    const heightData = history.map(h => h.estimatedHeightCm != null ? h.estimatedHeightCm : null);
    const canopyData = history.map(h => h.canopySpreadCm != null ? h.canopySpreadCm : null);

    const hasAnyHeight = heightData.some(h => h !== null);
    const hasAnyCanopy = canopyData.some(c => c !== null);

    if (!hasAnyHeight && !hasAnyCanopy) {
      return null;
    }

    const datasets = [];
    if (hasAnyHeight) {
      datasets.push({
        label: 'Height (cm)',
        data: heightData,
        borderColor: '#16a34a',
        backgroundColor: 'rgba(22, 163, 74, 0.12)',
        pointBackgroundColor: '#15803d',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.35,
      });
    }

    if (hasAnyCanopy) {
      datasets.push({
        label: 'Canopy Spread (cm)',
        data: canopyData,
        borderColor: '#0d9488',
        backgroundColor: 'rgba(13, 148, 136, 0.08)',
        pointBackgroundColor: '#0f766e',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.35,
      });
    }

    return { labels, datasets };
  }, [comparison]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { family: 'system-ui, sans-serif', weight: '700', size: 12 },
          boxWidth: 14,
        },
      },
      tooltip: {
        callbacks: {
          afterBody: (context) => {
            const index = context[0]?.dataIndex;
            if (comparison?.history && comparison.history[index]) {
              const rec = comparison.history[index];
              return `Health: ${rec.healthStatus || 'N/A'}\nCondition: ${rec.foliageCondition || 'N/A'}`;
            }
            return '';
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Centimeters (cm)',
          font: { weight: '700', size: 11 }
        },
        grid: { color: '#f1f5f9' },
      },
      x: {
        grid: { display: false },
        title: {
          display: true,
          text: 'Monitoring Date',
          font: { weight: '700', size: 11 }
        }
      }
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={24} color="#15803d" />
          <span>Growth &amp; Survival Tracking (Module 5)</span>
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Log periodic monitoring metrics &bull; Track survival trajectory &bull; Previous vs. Latest side-by-side comparison &bull; Real database telemetry
        </p>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div style={{ backgroundColor: '#ecfdf5', border: '1px solid #10b981', color: '#065f46', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} color="#059669" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #ef4444', color: '#991b1b', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} color="#dc2626" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Select Tree Dropdown & Live Tree Metadata Card */}
      <div className="card" style={{ marginBottom: '24px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <label htmlFor="growth-tree-select" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Trees size={18} color="#15803d" />
            <span>SELECT TREE TO TRACK &amp; COMPARE *</span>
          </label>
          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
            {trees.length} total registered tree{trees.length === 1 ? '' : 's'} in database
          </span>
        </div>

        <select
          id="growth-tree-select"
          required
          value={selectedTreeId}
          onChange={(e) => setSelectedTreeId(e.target.value)}
          disabled={loadingTrees}
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: '10px',
            border: '1.5px solid #cbd5e1',
            fontSize: '0.88rem',
            backgroundColor: '#ffffff',
            fontWeight: 600,
            color: '#0f172a',
            cursor: 'pointer',
            marginBottom: '16px'
          }}
        >
          {loadingTrees ? (
            <option value="">Loading trees from real database...</option>
          ) : trees.length === 0 ? (
            <option value="">No trees registered in database yet.</option>
          ) : (
            trees.map(t => {
              const treeIdStr = t.treeCode || `TREE-#${t.id}`;
              const speciesStr = t.species || 'Unknown Species';
              const plantDateStr = t.plantingDate ? `Planted: ${t.plantingDate}` : 'Planted: N/A';
              const caretakerStr = t.assignedCaretakerName ? `Caretaker: ${t.assignedCaretakerName}` : 'Caretaker: Unassigned';
              const healthStr = `Health: ${t.latestHealthStatus || 'UNKNOWN'}`;
              return (
                <option key={t.id} value={t.id}>
                  {treeIdStr} &mdash; {speciesStr} ({plantDateStr} | {caretakerStr} | {healthStr})
                </option>
              );
            })
          )}
        </select>

        {/* Selected Tree Detailed Telemetry Banner */}
        {selectedTree && (
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px 18px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '14px'
          }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Tree ID</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#166534', backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: '6px' }}>
                  {selectedTree.treeCode}
                </span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Species / Name</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                {selectedTree.species}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>
                {selectedTree.treeName}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Planting Date</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} color="#64748b" />
                <span>{selectedTree.plantingDate || 'N/A'}</span>
              </div>
              {selectedTree.ageInMonths != null && (
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  Age: {selectedTree.ageInMonths} mos
                </div>
              )}
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Assigned Caretaker</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: selectedTree.assignedCaretakerName ? '#0f172a' : '#94a3b8', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <User size={14} color={selectedTree.assignedCaretakerName ? '#0284c7' : '#94a3b8'} />
                <span>{selectedTree.assignedCaretakerName || 'Not Assigned'}</span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Current Health Status</div>
              <div style={{ marginTop: '2px' }}>
                {(() => {
                  const style = getHealthBadgeStyle(selectedTree.latestHealthStatus);
                  return (
                    <span style={{
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      backgroundColor: style.bg,
                      color: style.text,
                      border: `1px solid ${style.border}`,
                      padding: '3px 10px',
                      borderRadius: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: style.text }}></span>
                      {selectedTree.latestHealthStatus || 'UNKNOWN'}
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Two-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Left Column: Log Monitoring Form */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d' }}>
              Add Periodic Monitoring Log
            </h2>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#15803d', backgroundColor: '#dcfce7', padding: '3px 8px', borderRadius: '6px' }}>
              Module 5
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Health Status *
                </label>
                <select
                  value={form.healthStatus}
                  onChange={(e) => setForm({ ...form, healthStatus: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#fff', fontWeight: 600 }}
                >
                  <option value="HEALTHY">HEALTHY</option>
                  <option value="STRESSED">STRESSED</option>
                  <option value="UNHEALTHY">UNHEALTHY</option>
                  <option value="DEAD">DEAD</option>
                  <option value="UNKNOWN">UNKNOWN</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Survival Status *
                </label>
                <select
                  value={form.survivalStatus}
                  onChange={(e) => setForm({ ...form, survivalStatus: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#fff', fontWeight: 600 }}
                >
                  <option value="SURVIVED">SURVIVED</option>
                  <option value="AT_RISK">AT_RISK</option>
                  <option value="DEAD">DEAD</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Estimated Height (cm)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10000"
                  value={form.estimatedHeightCm}
                  onChange={(e) => setForm({ ...form, estimatedHeightCm: e.target.value })}
                  placeholder="e.g. 150.5"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Canopy Spread (cm)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5000"
                  value={form.canopySpreadCm}
                  onChange={(e) => setForm({ ...form, canopySpreadCm: e.target.value })}
                  placeholder="e.g. 75.0"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Foliage / Canopy Condition
              </label>
              <input
                type="text"
                value={form.foliageCondition}
                onChange={(e) => setForm({ ...form, foliageCondition: e.target.value })}
                placeholder="e.g. Lush green, dense leaves, healthy vigor"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Growth Observation Notes
              </label>
              <textarea
                rows="2"
                value={form.growthObservation}
                onChange={(e) => setForm({ ...form, growthObservation: e.target.value })}
                placeholder="e.g. Fresh green shoots observed; stem thickening progressing well; soil moisture adequate."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Remarks / Caregiver Notes (Optional)
              </label>
              <input
                type="text"
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                placeholder="e.g. Organic compost added; perimeter cleaned."
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              />
            </div>

            {/* Photo Attachment */}
            <div style={{ marginBottom: '18px', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
                  ATTACH MONITORING PHOTO (OPTIONAL)
                </span>
                {previewUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (previewUrl) URL.revokeObjectURL(previewUrl);
                      setPreviewUrl(null);
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#b91c1c', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Remove
                  </button>
                )}
              </div>

              {!previewUrl ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowCam(true)}
                    className="btn-secondary"
                    style={{ justifyContent: 'center', padding: '9px', fontSize: '0.8rem' }}
                  >
                    <Camera size={14} />
                    <span>Camera</span>
                  </button>
                  <label
                    className="btn-secondary"
                    style={{ justifyContent: 'center', padding: '9px', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    <Upload size={14} />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handlePhotoFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              ) : (
                <div style={{ textAlign: 'center', position: 'relative' }}>
                  <img
                    src={previewUrl}
                    alt="Monitoring preview"
                    style={{ maxHeight: '130px', width: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedTreeId}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.9rem' }}
            >
              {submitting ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving Record to Database...</span>
                </span>
              ) : (
                'Submit Periodic Monitoring Log'
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Previous vs. Latest Comparison */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Columns size={18} color="#15803d" />
              <span>Previous vs. Latest Comparison</span>
            </h2>
            <button
              onClick={() => selectedTreeId && loadComparison(selectedTreeId)}
              disabled={loadingComparison}
              className="btn-secondary"
              style={{ padding: '6px 10px', fontSize: '0.75rem' }}
              title="Refresh Comparison Data"
            >
              <RefreshCw size={13} className={loadingComparison ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingComparison ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Loader2 size={28} className="animate-spin" style={{ margin: '0 auto 10px', color: '#15803d' }} />
              <div>Loading real database comparison metrics...</div>
            </div>
          ) : !comparison ? (
            <div style={{ padding: '50px 20px', textAlign: 'center', color: '#94a3b8' }}>
              Select a tree above to view its growth telemetry comparison.
            </div>
          ) : (
            <div>
              {/* Telemetry Metric Cards */}
              <div style={{
                backgroundColor: '#f0fdf4',
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid #bbf7d0',
                marginBottom: '16px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '10px'
              }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#15803d', fontWeight: 700, textTransform: 'uppercase' }}>HEIGHT DELTA</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d' }}>
                    {comparison.heightGrowthDiff || 'N/A'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#15803d', fontWeight: 700, textTransform: 'uppercase' }}>CANOPY DELTA</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d' }}>
                    {comparison.canopyGrowthDiff || 'N/A'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#15803d', fontWeight: 700, textTransform: 'uppercase' }}>TOTAL LOGS</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#14532d' }}>
                    {comparison.totalUpdatesCount} Record{comparison.totalUpdatesCount === 1 ? '' : 's'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.68rem', color: '#15803d', fontWeight: 700, textTransform: 'uppercase' }}>HEALTH PROGRESSION</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#047857', marginTop: '2px' }}>
                    {comparison.healthProgression || 'Initial assessment'}
                  </div>
                </div>
              </div>

              {/* Side-by-side cards: Previous vs Latest */}
              {comparison.totalUpdatesCount === 0 ? (
                /* Case 0: No periodic monitoring logs recorded yet */
                <div>
                  <div style={{ backgroundColor: '#fefce8', border: '1px solid #fef08a', color: '#854d0e', padding: '12px', borderRadius: '10px', fontSize: '0.8rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Info size={16} color="#ca8a04" />
                    <span>No periodic monitoring updates recorded yet for this tree. Baseline registration record shown below. Use the form on the left to record the first measurement.</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {/* Baseline Record Card */}
                    <div style={{ padding: '14px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                        INITIAL REGISTRATION BASELINE
                      </div>
                      {comparison.baselineRecord?.imagePath ? (
                        <img
                          src={comparison.baselineRecord.imagePath}
                          alt="Baseline state"
                          style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }}
                        />
                      ) : (
                        <div style={{ height: '70px', backgroundColor: '#f1f5f9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.75rem', marginBottom: '8px' }}>
                          No baseline photo
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '4px' }}>
                        Date: {comparison.baselineRecord?.recordedDate ? new Date(comparison.baselineRecord.recordedDate).toLocaleDateString() : (selectedTree?.plantingDate || 'Registration')}
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        {(() => {
                          const status = comparison.baselineRecord?.healthStatus || selectedTree?.latestHealthStatus || 'UNKNOWN';
                          const style = getHealthBadgeStyle(status);
                          return (
                            <span style={{ fontSize: '0.72rem', fontWeight: 800, backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}`, padding: '2px 8px', borderRadius: '10px' }}>
                              {status}
                            </span>
                          );
                        })()}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                        {comparison.baselineRecord?.growthObservation || 'Initial registration baseline photo'}
                      </div>
                    </div>

                    {/* Pending First Measurement Card */}
                    <div style={{ padding: '14px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1.5px dashed #86efac', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                      <Clock size={24} color="#15803d" style={{ marginBottom: '8px' }} />
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#15803d', marginBottom: '4px' }}>
                        First Update Pending
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Enter current height and canopy measurements to establish the first periodic log.
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Case: 1 or more periodic records exist */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                  {/* PREVIOUS RECORD CARD */}
                  <div style={{ padding: '14px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                        PREVIOUS RECORD
                      </span>
                      {comparison.previousRecord && (
                        <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                          Log #{comparison.totalUpdatesCount - 1}
                        </span>
                      )}
                    </div>

                    {comparison.previousRecord ? (
                      <>
                        {comparison.previousRecord.imagePath ? (
                          <img
                            src={comparison.previousRecord.imagePath}
                            alt="Previous state"
                            style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }}
                          />
                        ) : (
                          <div style={{ height: '65px', backgroundColor: '#f1f5f9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.72rem', marginBottom: '8px' }}>
                            No photo attached
                          </div>
                        )}

                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '4px' }}>
                          Date: <strong>{new Date(comparison.previousRecord.recordedDate).toLocaleDateString()}</strong>
                        </div>

                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                          {(() => {
                            const style = getHealthBadgeStyle(comparison.previousRecord.healthStatus);
                            return (
                              <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}`, padding: '2px 8px', borderRadius: '10px' }}>
                                {comparison.previousRecord.healthStatus}
                              </span>
                            );
                          })()}
                          <span style={{ fontSize: '0.68rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '6px', fontWeight: 700 }}>
                            {comparison.previousRecord.survivalStatus || 'SURVIVED'}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.78rem', color: '#334155', marginBottom: '4px' }}>
                          <strong>Height:</strong> {comparison.previousRecord.estimatedHeightCm != null ? `${comparison.previousRecord.estimatedHeightCm} cm` : 'Not measured'}
                        </div>

                        <div style={{ fontSize: '0.78rem', color: '#334155', marginBottom: '4px' }}>
                          <strong>Canopy:</strong> {comparison.previousRecord.canopySpreadCm != null ? `${comparison.previousRecord.canopySpreadCm} cm` : 'Not measured'}
                        </div>

                        {comparison.previousRecord.foliageCondition && (
                          <div style={{ fontSize: '0.72rem', color: '#64748b', fontStyle: 'italic', marginBottom: '4px' }}>
                            Foliage: {comparison.previousRecord.foliageCondition}
                          </div>
                        )}

                        {comparison.previousRecord.growthObservation && (
                          <div style={{ fontSize: '0.72rem', color: '#475569', backgroundColor: '#ffffff', padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', marginTop: '4px' }}>
                            {comparison.previousRecord.growthObservation}
                          </div>
                        )}
                      </>
                    ) : (
                      /* Only 1 record exists so no prior periodic comparison available */
                      <div style={{ padding: '24px 8px', textAlign: 'center', color: '#94a3b8' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', marginBottom: '4px' }}>
                          Initial Baseline Log
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', lineHeight: 1.4 }}>
                          Only 1 periodic monitoring record logged. Subsequent updates will display previous and latest side by side.
                        </div>
                      </div>
                    )}
                  </div>

                  {/* LATEST RECORD CARD */}
                  <div style={{ padding: '14px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1.5px solid #15803d', boxShadow: '0 4px 12px rgba(21,128,61,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#15803d', textTransform: 'uppercase' }}>
                        LATEST RECORD
                      </span>
                      {comparison.latestRecord && (
                        <span style={{ fontSize: '0.68rem', backgroundColor: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: '6px', fontWeight: 800 }}>
                          Log #{comparison.totalUpdatesCount}
                        </span>
                      )}
                    </div>

                    {comparison.latestRecord && (
                      <>
                        {comparison.latestRecord.imagePath ? (
                          <img
                            src={comparison.latestRecord.imagePath}
                            alt="Latest state"
                            style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }}
                          />
                        ) : (
                          <div style={{ height: '65px', backgroundColor: '#f0fdf4', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16a34a', fontSize: '0.72rem', marginBottom: '8px' }}>
                            No photo attached
                          </div>
                        )}

                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '4px' }}>
                          Date: <strong>{new Date(comparison.latestRecord.recordedDate).toLocaleDateString()}</strong>
                        </div>

                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                          {(() => {
                            const style = getHealthBadgeStyle(comparison.latestRecord.healthStatus);
                            return (
                              <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}`, padding: '2px 8px', borderRadius: '10px' }}>
                                {comparison.latestRecord.healthStatus}
                              </span>
                            );
                          })()}
                          <span style={{ fontSize: '0.68rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '6px', fontWeight: 700 }}>
                            {comparison.latestRecord.survivalStatus || 'SURVIVED'}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.78rem', color: '#0f172a', marginBottom: '4px' }}>
                          <strong>Height:</strong>{' '}
                          <span style={{ fontWeight: 800, color: '#15803d' }}>
                            {comparison.latestRecord.estimatedHeightCm != null ? `${comparison.latestRecord.estimatedHeightCm} cm` : 'Not measured'}
                          </span>
                          {comparison.previousRecord?.estimatedHeightCm != null && comparison.latestRecord.estimatedHeightCm != null && (
                            <span style={{ marginLeft: '6px', fontSize: '0.72rem', color: '#047857', fontWeight: 700 }}>
                              ({comparison.heightGrowthDiff})
                            </span>
                          )}
                        </div>

                        <div style={{ fontSize: '0.78rem', color: '#0f172a', marginBottom: '4px' }}>
                          <strong>Canopy:</strong>{' '}
                          <span style={{ fontWeight: 800, color: '#0f766e' }}>
                            {comparison.latestRecord.canopySpreadCm != null ? `${comparison.latestRecord.canopySpreadCm} cm` : 'Not measured'}
                          </span>
                        </div>

                        {comparison.latestRecord.foliageCondition && (
                          <div style={{ fontSize: '0.72rem', color: '#15803d', fontStyle: 'italic', marginBottom: '4px' }}>
                            Foliage: {comparison.latestRecord.foliageCondition}
                          </div>
                        )}

                        {comparison.latestRecord.growthObservation && (
                          <div style={{ fontSize: '0.72rem', color: '#0f172a', backgroundColor: '#f8fafc', padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', marginTop: '4px' }}>
                            {comparison.latestRecord.growthObservation}
                          </div>
                        )}

                        {comparison.latestRecord.caretakerName && (
                          <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '6px' }}>
                            Logged by: <strong>{comparison.latestRecord.caretakerName}</strong>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Growth Trajectory Line Chart */}
              <div style={{ marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ChartIcon size={16} color="#15803d" />
                    <span>GROWTH MEASUREMENTS TRAJECTORY (CHART.JS)</span>
                  </div>
                  {comparison.history?.length > 0 && (
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      {comparison.history.length} data point{comparison.history.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>

                {chartData ? (
                  <div style={{ height: '220px', width: '100%', position: 'relative' }}>
                    <Line data={chartData} options={chartOptions} />
                  </div>
                ) : (
                  <div style={{
                    padding: '28px 16px',
                    textAlign: 'center',
                    backgroundColor: '#f8fafc',
                    borderRadius: '10px',
                    border: '1px dashed #cbd5e1',
                    color: '#64748b',
                    fontSize: '0.78rem'
                  }}>
                    {comparison.totalUpdatesCount === 0
                      ? 'Chart will plot growth curves once measurements (height/canopy) are recorded.'
                      : 'No height or canopy spread measurements were recorded in the logs yet. Log height/canopy cm values to plot the growth trajectory.'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Camera Capture Modal */}
      <ImageCaptureModal
        isOpen={showCam}
        onClose={() => setShowCam(false)}
        onImageSelected={(file, url) => {
          setSelectedFile(file);
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(url);
          setShowCam(false);
        }}
        title="Capture Monitoring Photo"
      />
    </div>
  );
};

export default GrowthTrackingPage;
