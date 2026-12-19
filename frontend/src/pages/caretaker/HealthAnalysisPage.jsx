import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { caretakerApi } from '../../api/caretakerApi';
import { healthApi } from '../../api/healthApi';
import { treeApi } from '../../api/treeApi';
import { predictTreeHealth } from '../../api/teachableMachineHealth';
import { 
  Camera, 
  Upload, 
  HeartHandshake, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  Trees,
  Sparkles,
  Layers,
  HelpCircle
} from 'lucide-react';
import ImageCaptureModal from '../../components/camera/ImageCaptureModal';

const HealthAnalysisPage = () => {
  const [searchParams] = useSearchParams();
  const queryTreeId = searchParams.get('treeId');

  const [assignedTrees, setAssignedTrees] = useState([]);
  const [selectedTreeId, setSelectedTreeId] = useState(queryTreeId || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [notes, setNotes] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isNonPlantError, setIsNonPlantError] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const loadTrees = async () => {
      try {
        const list = await caretakerApi.getMyAssignedTrees();
        setAssignedTrees(list || []);
        if (!selectedTreeId && list && list.length > 0) {
          setSelectedTreeId(list[0].id.toString());
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadTrees();
  }, []);

  useEffect(() => {
    if (selectedTreeId) {
      loadTreeHistory(selectedTreeId);
    }
  }, [selectedTreeId]);

  const loadTreeHistory = async (treeId) => {
    try {
      const records = await healthApi.getTreeHealthRecords(treeId);
      setHistory(records || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageSelected = (file, url) => {
    setSelectedFile(file);
    setPreviewUrl(url);
    setErrorMsg('');
    setIsNonPlantError(false);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please snap or upload a tree photo first.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg('');
    setIsNonPlantError(false);
    setResult(null);

    try {
      const verifyFormData = new FormData();
      verifyFormData.append('photo', selectedFile);
      const verifyRes = await treeApi.verifyPlant(verifyFormData);
      if (!verifyRes || !verifyRes.isPlant) {
        setIsNonPlantError(true);
        setErrorMsg('Object cannot be detected! Please upload a valid tree or leaf image.');
        return;
      }

      const healthPrediction = await predictTreeHealth(selectedFile);
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('modelClass', healthPrediction.label);
      formData.append('modelConfidence', String(healthPrediction.confidence));
      if (notes) formData.append('notes', notes);

      const res = await healthApi.analyzeHealth(selectedTreeId, formData);
      setResult(res);
      loadTreeHistory(selectedTreeId);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || '';
      if (msg.includes('Image Not Detected') || msg.includes('Object cannot be detected') || msg.includes('cannot be detected')) {
        setIsNonPlantError(true);
        setErrorMsg('Object cannot be detected! Please upload a valid tree or leaf image.');
      } else {
        setErrorMsg(msg || 'Health analysis failed.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const getHealthColor = (status) => {
    switch (status) {
      case 'HEALTHY': return '#16a34a';
      case 'STRESSED': return '#ea580c';
      case 'DEAD': return '#991b1b';
      case 'UNHEALTHY': return '#dc2626';
      case 'Unable to determine': return '#d97706';
      default: return '#64748b';
    }
  };

  const parseDiagnosticFeatures = (infoStr) => {
    if (!infoStr) return null;
    return infoStr;
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HeartHandshake size={24} color="#15803d" />
          <span>Tree Health Monitoring (Module 4)</span>
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Plant tissue verification &bull; Multi-feature leaf shape, GLCM texture, and lesion damage analysis &bull; Never classified by color alone
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Left Column: Image Upload & Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d', marginBottom: '16px' }}>
            Submit Foliage for Health Assessment
          </h2>

          <form onSubmit={handleAnalyze}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Select Assigned Tree *
              </label>
              <select
                required
                value={selectedTreeId}
                onChange={(e) => setSelectedTreeId(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', backgroundColor: '#fff' }}
              >
                {assignedTrees.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.treeCode} - {t.treeName} ({t.species})
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Selection Box */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Tree Foliage Photo (Leaf / Canopy) *
              </label>

              {previewUrl ? (
                <>
                <div style={{ position: 'relative', textAlign: 'center' }}>
                  <img
                    src={previewUrl}
                    alt="Selected tree"
                    style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #cbd5e1' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCameraModal(true)}
                    className="btn-secondary"
                    style={{ position: 'absolute', bottom: '10px', right: '10px', padding: '6px 12px', fontSize: '0.75rem', background: '#fff' }}
                  >
                    Change Photo
                  </button>
                  </div>
                  </>
              ) : (
                <div
                  onClick={() => setShowCameraModal(true)}
                  style={{
                    border: '2px dashed #86efac',
                    borderRadius: '12px',
                    padding: '30px 20px',
                    textAlign: 'center',
                    backgroundColor: '#f0fdf4',
                    cursor: 'pointer'
                  }}
                >
                  <Camera size={36} color="#15803d" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#14532d' }}>
                    Click to Open Camera or Upload Image
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                    Evaluates leaf curling, surface texture, and visible necrotic lesions
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Observation Notes (Optional)
              </label>
              <textarea
                rows="2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Mild leaf curling or spot lesions observed on lower branches."
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              />
            </div>

            <button
              type="submit"
              disabled={analyzing || !selectedFile}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem' }}
            >
              {analyzing ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>AI Model Analyzing Shape, Texture &amp; Lesions...</span>
                </>
              ) : (
                <>
                  <Activity size={18} />
                  <span>Run Multi-Feature Health Classification</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: AI Analysis Result Display */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d', marginBottom: '16px' }}>
            Health Assessment Results
          </h2>

          {/* Non-Plant Rejection Display */}
          {isNonPlantError && (
            <div style={{
              backgroundColor: '#fef2f2',
              color: '#991b1b',
              padding: '16px',
              borderRadius: '12px',
              border: '1.5px solid #f87171',
              marginBottom: '16px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.95rem', color: '#dc2626' }}>
                <AlertTriangle size={20} />
                <span>Object cannot be detected.</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#7f1d1d', margin: '6px 0 0' }}>
                Please upload a valid tree or leaf image. TreeGuard requires a genuine botanical specimen. Faces, bottles, ceilings, and other non-plant objects are strictly rejected.
              </p>
            </div>
          )}

          {errorMsg && !isNonPlantError && (
            <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', gap: '8px' }}>
              <AlertTriangle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {result ? (
            <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              {result.imagePath && (
                <img
                  src={result.imagePath}
                  alt="Analyzed plant"
                  style={{ width: '100%', maxHeight: '260px', objectFit: 'contain', borderRadius: '12px', marginBottom: '14px', backgroundColor: '#fff' }}
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>
                  Tree: <strong>{result.treeCode}</strong> ({result.treeName})
                </span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {new Date(result.inspectedAt).toLocaleTimeString()}
                </span>
              </div>

              {/* Status Banner */}
              <div style={{
                backgroundColor: result.predictedHealth === 'HEALTHY' ? '#dcfce7' : result.predictedHealth === 'STRESSED' ? '#ffedd5' : result.predictedHealth === 'DEAD' ? '#fee2e2' : '#fef2f2',
                border: `1.5px solid ${getHealthColor(result.predictedHealth)}`,
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.06em' }}>
                  CLASSIFIED HEALTH STAGE
                </div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: getHealthColor(result.predictedHealth), marginTop: '4px' }}>
                  {result.predictedHealth === 'DEAD' ? 'DEAD / SEVERELY DESICCATED' :
                   result.predictedHealth === 'UNHEALTHY' ? 'DISEASED / UNHEALTHY' :
                   result.predictedHealth}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#334155', marginTop: '2px' }}>
                  {result.confidencePercentage === 0
                    ? 'Unknown — no validated model score'
                    : `Model confidence score: ${result.confidencePercentage ?? 'Unavailable'}${result.confidencePercentage != null ? '%' : ''}`}
                </div>
                {result.confidencePercentage > 0 && result.confidencePercentage < 60 && (
                  <div style={{ marginTop: '8px', display: 'inline-block', backgroundColor: '#fef3c7', color: '#92400e', padding: '3px 10px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}>
                    ⚠️ Uncertain prediction (&lt;60% confidence). Further field inspection recommended.
                  </div>
                )}
              </div>

              {/* Feature Diagnostic Rationale */}
              <div style={{ fontSize: '0.82rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontWeight: 800, color: '#14532d', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} color="#16a34a" />
                    <span>Botanical Visual Evidence (Never Color Alone)</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569', lineHeight: '1.4' }}>
                    {result.notes}
                  </p>
                </div>

                {result.preprocessingInfo && (
                  <div style={{ fontSize: '0.74rem', color: '#64748b', backgroundColor: '#f1f5f9', padding: '8px 10px', borderRadius: '8px' }}>
                    <strong>Diagnostic Metrics:</strong> {result.preprocessingInfo}
                  </div>
                )}

                <div style={{ marginTop: '4px', color: '#15803d', fontWeight: 600, fontSize: '0.78rem' }}>
                  ✓ Rule-based recommendations updated automatically (Module 6).
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
              Select a photo and click "Run Multi-Feature Health Classification" to view predictions.
            </div>
          )}

          {/* Historical Results for this tree */}
          <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#334155', marginBottom: '10px' }}>
              Recent Health Checks for this Tree
            </h3>
            {history.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No prior records logged.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {history.slice(0, 4).map(h => (
                  <div key={h.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f8fafc', borderRadius: '8px', fontSize: '0.8rem' }}>
                    <div>
                      <span className={`badge badge-${(h.predictedHealth || 'unknown').toLowerCase()}`} style={{ marginRight: '8px' }}>
                        {h.predictedHealth}
                      </span>
                        <span style={{ color: '#475569' }}>
                          {h.confidencePercentage === 0
                            ? 'No validated model score'
                            : `Model confidence score: ${h.confidencePercentage ?? 'Unavailable'}${h.confidencePercentage != null ? '%' : ''}`}
                        </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {new Date(h.inspectedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ImageCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onImageSelected={handleImageSelected}
        title="Capture / Upload Tree Foliage"
      />
    </div>
  );
};

export default HealthAnalysisPage;