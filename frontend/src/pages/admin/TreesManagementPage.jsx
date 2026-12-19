import React, { useState, useEffect } from 'react';
import { treeApi } from '../../api/treeApi';
import { predictTreeHealth } from '../../api/teachableMachineHealth';
import { 
  Trees, 
  Search, 
  Plus, 
  QrCode, 
  MapPin, 
  Filter,
  Eye,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Loader2,
  Camera,
  Upload,
  Check,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ImageCaptureModal from '../../components/camera/ImageCaptureModal';
import QrCodeModal from '../../components/qr/QrCodeModal';
import GpsPicker from '../../components/maps/GpsPicker';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';

const REJECTION_MESSAGE = 'Object cannot be detected! Please upload a valid tree or leaf image.';

const TreesManagementPage = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedQrTree, setSelectedQrTree] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [registrationResult, setRegistrationResult] = useState(null);
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);

  // AI Species & Plant-Vision state
  const [detectingSpecies, setDetectingSpecies] = useState(false);
  const [aiDetection, setAiDetection] = useState(null);

  const [treeForm, setTreeForm] = useState({
    treeName: '',
    species: '',
    plantingDate: new Date().toISOString().split('T')[0],
    ageInMonths: 6,
    latitude: 12.9716,
    longitude: 77.5946,
    locationAddress: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const resetRegisterForm = () => {
    setTreeForm({
      treeName: '',
      species: '',
      plantingDate: new Date().toISOString().split('T')[0],
      ageInMonths: 6,
      latitude: 12.9716,
      longitude: 77.5946,
      locationAddress: ''
    });
    setSelectedPhoto(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setPhotoError('');
    setAiDetection(null);
    setDetectingSpecies(false);
  };

  const triggerSpeciesDetection = async (file) => {
    setDetectingSpecies(true);
    setPhotoError('');
    setAiDetection(null);

    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await treeApi.detectSpecies(formData);

      if (!res.isPlant) {
        setPhotoError(REJECTION_MESSAGE);
        setAiDetection(null);
        return;
      }

      setAiDetection(res);
      const detectedName = res.detectedSpecies;

      if (detectedName && detectedName !== 'Unable to determine') {
        setTreeForm(prev => ({
          ...prev,
          species: detectedName,
          treeName: prev.treeName ? prev.treeName : `${detectedName} Sapling`
        }));
      } else {
        setTreeForm(prev => ({
          ...prev,
          species: 'Unable to determine'
        }));
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || '';
      if (msg.includes('Image Not Detected') || msg.includes('Object cannot be detected') || msg.includes('cannot be detected')) {
        setPhotoError(REJECTION_MESSAGE);
      } else {
        setPhotoError(msg || 'Species detection could not complete.');
      }
      setAiDetection(null);
    } finally {
      setDetectingSpecies(false);
    }
  };

  const handlePhotoFileChange = (event) => {
    const file = event.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setSelectedPhoto(null);
      setPhotoError('Select a JPG, JPEG, or PNG image.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setSelectedPhoto(null);
      setPhotoError('Tree photos must be 15 MB or smaller.');
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    triggerSpeciesDetection(file);
  };

  const handleCameraPhotoSelected = (file, previewUrl) => {
    setPhotoError('');
    if (!file) {
      setPhotoError('Please capture a tree photo.');
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setSelectedPhoto(file);
    setPhotoPreview(previewUrl);
    setShowPhotoCapture(false);
    triggerSpeciesDetection(file);
  };

  const loadTrees = async () => {
    setLoading(true);
    try {
      const list = await treeApi.getAllTrees();
      setTrees(list || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrees();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!selectedPhoto) {
      setPhotoError('An initial plant photo is required before registration.');
      return;
    }

    // Only add validation when clicking "Register Tree":
    // if uploaded image is not a tree or leaf, display message and block registration without saving record or generating tree ID/QR.
    setSubmitting(true);
    setPhotoError('');

    try {
      // Validate plant with AI model
      const verifyFormData = new FormData();
      verifyFormData.append('photo', selectedPhoto);
      const verifyRes = await treeApi.verifyPlant(verifyFormData);

      if (!verifyRes || !verifyRes.isPlant) {
        setPhotoError(REJECTION_MESSAGE);
        setSubmitting(false);
        return;
      }

      const healthPrediction = await predictTreeHealth(selectedPhoto);
      const formData = new FormData();
      formData.append('tree', new Blob([JSON.stringify(treeForm)], { type: 'application/json' }));
      formData.append('photo', selectedPhoto);
      formData.append('modelClass', healthPrediction.label);
      formData.append('modelConfidence', String(healthPrediction.confidence));
      const result = await treeApi.registerTree(formData);
      setRegistrationResult(result);
      setSelectedQrTree(result.tree);
      setShowRegisterModal(false);
      resetRegisterForm();
      loadTrees();
      window.dispatchEvent(new CustomEvent('treeguard:treeRegistered', { detail: result.tree }));
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || '';
      if (msg.includes('Image Not Detected') || msg.includes('Object cannot be detected') || msg.includes('cannot be detected')) {
        setPhotoError(REJECTION_MESSAGE);
      } else {
        setPhotoError(msg || 'Failed to register tree. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTrees = trees.filter((t) => {
    const matchesSearch = 
      t.treeCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.treeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.species?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterStatus === 'ALL') return matchesSearch;
    return matchesSearch && t.latestHealthStatus === filterStatus;
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d' }}>
            Registered Trees Directory (Module 2)
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            AI-powered registration &bull; Auto species detection &bull; Google Lens scannable QR badges
          </p>
        </div>

        <button onClick={() => { resetRegisterForm(); setShowRegisterModal(true); }} className="btn-primary">
          <Plus size={16} />
          <span>Register New Tree</span>
        </button>
      </div>

      <div className="card" style={{ padding: '16px', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '10px' }} />
          <input
            type="text"
            placeholder="Search by Tree ID (e.g. TREE-CD91BAA0), Name, or Species..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="#64748b" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#fff' }}
          >
            <option value="ALL">All Health Statuses</option>
            <option value="HEALTHY">Healthy</option>
            <option value="STRESSED">Stressed</option>
            <option value="DEAD">Dead</option>
            <option value="UNHEALTHY">Unhealthy</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
              <th style={{ padding: '14px 16px' }}>Tree Code</th>
              <th style={{ padding: '14px 16px' }}>Tree Name &amp; Species</th>
              <th style={{ padding: '14px 16px' }}>GPS Location</th>
              <th style={{ padding: '14px 16px' }}>Planting Date</th>
              <th style={{ padding: '14px 16px' }}>Health</th>
              <th style={{ padding: '14px 16px' }}>QR Badge</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  Loading trees from database...
                </td>
              </tr>
            ) : filteredTrees.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  No trees found matching your search.
                </td>
              </tr>
            ) : (
              filteredTrees.map((tree) => (
                <tr key={tree.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 800, color: '#15803d' }}>
                    {tree.treeCode}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{tree.treeName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>{tree.species}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#334155', fontWeight: 600 }}>
                      <MapPin size={14} color="#15803d" />
                      <span>{tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)}</span>
                    </div>
                    {tree.locationAddress && (
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{tree.locationAddress}</div>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#475569' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={14} color="#94a3b8" />
                      <span>{tree.plantingDate}</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>({tree.ageInMonths} mos)</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge badge-${(tree.latestHealthStatus || 'healthy').toLowerCase()}`}>
                      {tree.latestHealthStatus || 'HEALTHY'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button
                      onClick={() => setSelectedQrTree(tree)}
                      style={{
                        backgroundColor: '#f1f5f9',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <QrCode size={14} color="#15803d" />
                      <span>Lens QR</span>
                    </button>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <Link
                      to={`/admin/trees/${tree.id}`}
                      className="btn-outline"
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                    >
                      <Eye size={14} />
                      <span>Inspect</span>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* QR Code Modal for Selected Tree */}
      <QrCodeModal
        isOpen={!!selectedQrTree}
        onClose={() => setSelectedQrTree(null)}
        tree={selectedQrTree}
      />

      {/* Simplified AI Tree Registration Modal */}
      {showRegisterModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '28px',
            maxWidth: '580px',
            width: '100%',
            maxHeight: '92vh',
            overflowY: 'auto',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: '1.25rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Trees size={20} color="#16a34a" />
                  <span>Register Sapling with AI Vision</span>
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0' }}>
                  Auto species detection &bull; Multi-feature health baseline &bull; Google Lens QR badge
                </p>
              </div>
              <button
                onClick={() => setShowRegisterModal(false)}
                style={{ background: '#f1f5f9', borderRadius: '50%', padding: '6px', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegister}>
              {/* STEP 1: PLANT PHOTO CAPTURE / UPLOAD */}
              <div style={{
                backgroundColor: '#f8fafc',
                border: '1.5px dashed #cbd5e1',
                borderRadius: '16px',
                padding: '16px',
                marginBottom: '16px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>
                  STEP 1: UPLOAD OR CAPTURE PLANT PHOTO *
                </div>

                {!photoPreview ? (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setShowPhotoCapture(true)}
                        style={{
                          padding: '12px 10px',
                          borderRadius: '10px',
                          border: '1.5px solid #15803d',
                          backgroundColor: '#f0fdf4',
                          color: '#166534',
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Camera size={18} />
                        <span>Open Camera</span>
                      </button>

                      <label
                        style={{
                          padding: '12px 10px',
                          borderRadius: '10px',
                          border: '1.5px solid #0284c7',
                          backgroundColor: '#f0f9ff',
                          color: '#0369a1',
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Upload size={18} />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/png, image/jpeg"
                          onChange={handlePhotoFileChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '8px' }}>
                      Supported formats: JPG, JPEG, PNG (up to 15 MB)
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                      <img
                        src={photoPreview}
                        alt="Sapling preview"
                        style={{
                          width: '100%',
                          height: '200px',
                          objectFit: 'cover',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1'
                        }}
                      />
                      <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => setShowPhotoCapture(true)}
                          className="btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.72rem', background: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}
                        >
                          <Camera size={13} />
                          <span>Retake</span>
                        </button>
                        <label
                          className="btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.72rem', background: '#ffffff', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Upload size={13} />
                          <span>Change</span>
                          <input
                            type="file"
                            accept="image/png, image/jpeg"
                            onChange={handlePhotoFileChange}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Detection Loading State */}
                {detectingSpecies && (
                  <div style={{
                    marginTop: '12px',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontSize: '0.82rem',
                    color: '#15803d',
                    fontWeight: 700
                  }}>
                    <Loader2 size={16} className="animate-spin" />
                    <span>AI analyzing leaf shape, cellular texture &amp; identifying species...</span>
                  </div>
                )}

                {/* Non-Plant Rejection Alert */}
                {(photoError && (photoError.includes('Image Not Detected') || photoError.includes('Object cannot be detected') || photoError.includes('cannot be detected'))) && (
                  <div style={{
                    marginTop: '12px',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#fef2f2',
                    border: '1.5px solid #f87171',
                    textAlign: 'left'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#991b1b', fontWeight: 800, fontSize: '0.85rem' }}>
                      <AlertTriangle size={18} color="#dc2626" />
                      <span>Object cannot be detected.</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#7f1d1d', margin: '4px 0 0' }}>
                      Please upload a valid tree or leaf image. TreeGuard requires a valid botanical specimen to register. Non-plant objects such as rooms, ceilings, faces, bottles, vehicles, and people are strictly rejected.
                    </p>
                  </div>
                )}

                {/* Generic Photo Error */}
                {photoError && !photoError.includes('Image Not Detected') && !photoError.includes('Object cannot be detected') && (
                  <div style={{ color: '#b91c1c', fontSize: '0.78rem', marginTop: '8px', textAlign: 'left', fontWeight: 600 }}>
                    ⚠️ {photoError}
                  </div>
                )}

                {/* AI Plant & Species Verification Success Card */}
                {aiDetection && (
                  <div style={{
                    marginTop: '12px',
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: aiDetection.isUncertain ? '#fffbeb' : '#f0fdf4',
                    border: `1.5px solid ${aiDetection.isUncertain ? '#fde68a' : '#86efac'}`,
                    textAlign: 'left'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '0.82rem', color: aiDetection.isUncertain ? '#b45309' : '#15803d' }}>
                        <Sparkles size={16} />
                        <span>AI Plant-Vision Detected</span>
                      </div>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '12px',
                        backgroundColor: aiDetection.isUncertain ? '#fef3c7' : '#dcfce7',
                        color: aiDetection.isUncertain ? '#92400e' : '#166534'
                      }}>
                        {aiDetection.isUncertain ? 'Unable to determine' : `${aiDetection.confidencePercentage}% Confidence`}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a' }}>
                      {aiDetection.detectedSpecies}
                    </div>
                    {aiDetection.scientificName && aiDetection.scientificName !== 'Inconclusive' && (
                      <div style={{ fontSize: '0.78rem', color: '#475569', fontStyle: 'italic' }}>
                        {aiDetection.scientificName} {aiDetection.family && `(${aiDetection.family})`}
                      </div>
                    )}

                    {aiDetection.healthStatus && (
                      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0', fontSize: '0.75rem', color: '#334155' }}>
                        <strong>Baseline Health:</strong> <span className={`badge badge-${(aiDetection.healthStatus || 'healthy').toLowerCase()}`} style={{ marginLeft: '4px', fontSize: '0.7rem' }}>{aiDetection.healthStatus}</span>
                        {aiDetection.explanation && (
                          <div style={{ marginTop: '4px', color: '#64748b', fontSize: '0.72rem' }}>
                            {aiDetection.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* STEP 2: DETAILS (AUTO-FILLED & EDITABLE) */}
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e293b', marginBottom: '10px' }}>
                STEP 2: TREE ATTRIBUTES
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Species Name *
                  </label>
                  <input
                    type="text" required
                    placeholder="e.g. Neem, Peepal, Mango"
                    value={treeForm.species}
                    onChange={(e) => setTreeForm({ ...treeForm, species: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Tree Name *
                  </label>
                  <input
                    type="text" required
                    placeholder="e.g. North Gate Neem"
                    value={treeForm.treeName}
                    onChange={(e) => setTreeForm({ ...treeForm, treeName: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Planting Date *
                  </label>
                  <input
                    type="date" required
                    value={treeForm.plantingDate}
                    onChange={(e) => setTreeForm({ ...treeForm, plantingDate: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Age (Months)
                  </label>
                  <input
                    type="number" min="0"
                    value={treeForm.ageInMonths}
                    onChange={(e) => setTreeForm({ ...treeForm, ageInMonths: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              {/* GPS Picker */}
              <div style={{ marginBottom: '12px' }}>
                <GpsPicker
                  latitude={treeForm.latitude}
                  longitude={treeForm.longitude}
                  onLocationChange={(lat, lng) => setTreeForm({ ...treeForm, latitude: lat, longitude: lng })}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Location Address
                </label>
                <input
                  type="text"
                  placeholder="e.g. Eco Park Sector 3, Bangalore"
                  value={treeForm.locationAddress}
                  onChange={(e) => setTreeForm({ ...treeForm, locationAddress: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              {photoError && (photoError.includes('Image Not Detected') || photoError.includes('Object cannot be detected')) && (
                <div role="alert" style={{
                  color: '#991b1b',
                  backgroundColor: '#fef2f2',
                  border: '1.5px solid #fecaca',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: '12px',
                  textAlign: 'left'
                }}>
                  Image Not Detected! Please upload a valid tree or leaf image.
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" onClick={() => setShowRegisterModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || detectingSpecies}
                  className="btn-primary"
                  style={{ minWidth: '160px', justifyContent: 'center' }}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Register Tree</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      <ImageCaptureModal
        isOpen={showPhotoCapture}
        onClose={() => setShowPhotoCapture(false)}
        onImageSelected={handleCameraPhotoSelected}
        title="Capture Tree Foliage Photo"
      />
    </div>
  );
};

export default TreesManagementPage;
