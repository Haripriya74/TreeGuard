import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardApi } from '../../api/dashboardApi';
import { treeApi } from '../../api/treeApi';
import { predictTreeHealth } from '../../api/teachableMachineHealth';
import { 
  Trees, 
  Users, 
  Map, 
  TrendingUp, 
  QrCode, 
  Lightbulb, 
  Bell, 
  PlusCircle, 
  RefreshCw,
  Plus,
  CheckCircle2,
  Download,
  Copy,
  Check,
  Activity,
  MapPin,
  ExternalLink,
  Camera
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminDashboardSection from '../../components/dashboard/AdminDashboardSection';
import QrScannerModal from '../../components/qr/QrScannerModal';
import GpsPicker from '../../components/maps/GpsPicker';
import LeafletTreeMap from '../../components/maps/LeafletTreeMap';
import FertilizerGuidanceCard from '../../components/recommendations/FertilizerGuidanceCard';
import { QRCodeSVG } from 'qrcode.react';

const AdminHome = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [registrationError, setRegistrationError] = useState('');
  const [registrationResult, setRegistrationResult] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const [treeForm, setTreeForm] = useState({
    species: '',
    plantingDate: new Date().toISOString().split('T')[0],
    ageInMonths: 6,
    latitude: 12.9716,
    longitude: 77.5946,
    locationAddress: ''
  });
  const [registering, setRegistering] = useState(false);

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraStarting(false);
  };

  useEffect(() => () => stopCamera(), []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  const startCamera = async () => {
    stopCamera();
    setPhotoError('');
    setRegistrationError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setPhotoError('Unable to access camera. Please allow camera permission and try again.');
      return;
    }

    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      cameraStreamRef.current = stream;
      setCameraOpen(true);
    } catch (error) {
      console.error('Unable to access webcam', error);
      stopCamera();
      setPhotoError('Unable to access camera. Please allow camera permission and try again.');
    } finally {
      setCameraStarting(false);
    }
  };

  const setCapturedPhoto = (file) => {
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Tree photos must be 10 MB or smaller.');
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoError('');
    setRegistrationError('');
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setPhotoError('Unable to capture photo. Please try again.');
        return;
      }
      setCapturedPhoto(new File([blob], `tree-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  const resetForm = () => {
    stopCamera();
    setSelectedPhoto(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setPhotoError('');
    setRegistrationError('');
    setRegistrationResult(null);
    setCopiedLink(false);
    setTreeForm({
      species: '',
      plantingDate: new Date().toISOString().split('T')[0],
      ageInMonths: 6,
      latitude: 12.9716,
      longitude: 77.5946,
      locationAddress: ''
    });
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getAdminDashboard();
      setDashboardData(data);
    } catch (e) {
      console.error('Failed to load dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const onTreeRegistered = () => {
      loadDashboard();
    };
    window.addEventListener('treeguard:treeRegistered', onTreeRegistered);
    return () => window.removeEventListener('treeguard:treeRegistered', onTreeRegistered);
  }, []);

  const handleRegisterTree = async (e) => {
    e.preventDefault();
    if (!selectedPhoto) {
      setPhotoError('Please click a photo of the tree or leaf using the camera.');
      return;
    }

    if (!treeForm.species.trim()) {
      setRegistrationError('Please enter the tree species name.');
      return;
    }

    setRegistering(true);
    setPhotoError('');
    setRegistrationError('');

    try {
      // 1. Validate that the photo is a plant before proceeding
      const verifyFormData = new FormData();
      verifyFormData.append('photo', selectedPhoto);
      const verifyRes = await treeApi.verifyPlant(verifyFormData);

      if (!verifyRes || !verifyRes.isPlant) {
        const errorMsg = 'Object cannot be detected! Please upload a valid tree or leaf image.';
        setPhotoError(errorMsg);
        setRegistrationError(errorMsg);
        setRegistering(false);
        return;
      }

      // 2. Predict health only after the image passes plant validation.
      const healthPrediction = await predictTreeHealth(selectedPhoto);

      // 3. Prepare payload with auto-generated treeName
      const autoTreeName = `${treeForm.species.trim()} Sapling`;
      const payload = {
        ...treeForm,
        treeName: autoTreeName
      };

      const formData = new FormData();
      formData.append('tree', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      formData.append('photo', selectedPhoto);
      formData.append('modelClass', healthPrediction.label);
      formData.append('modelConfidence', String(healthPrediction.confidence));
      const result = await treeApi.registerTree(formData);

      stopCamera();
      setRegistrationResult(result);
      setRegistrationError('');
      setPhotoError('');
      loadDashboard();
      window.dispatchEvent(new CustomEvent('treeguard:treeRegistered', { detail: result.tree }));
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || '';
      if (msg.includes('Image Not Detected') || msg.includes('Object cannot be detected') || msg.includes('cannot be detected')) {
        const errorMsg = 'Object cannot be detected! Please upload a valid tree or leaf image.';
        setPhotoError(errorMsg);
        setRegistrationError(errorMsg);
      } else {
        setRegistrationError('Error registering tree: ' + msg);
      }
    } finally {
      setRegistering(false);
    }
  };

  const actionCards = [
    { title: 'Tree Registration', desc: 'Register sapling & capture GPS', icon: PlusCircle, color: '#15803d', bg: '#dcfce7', onClick: () => { resetForm(); setShowRegisterModal(true); } },
    { title: 'Caretaker Management', desc: 'Manage caretakers & assignments', icon: Users, color: '#0284c7', bg: '#e0f2fe', to: '/admin/caretakers' },
    { title: 'Tree Map', desc: 'Live OpenStreetMap visualization', icon: Map, color: '#059669', bg: '#ecfdf5', to: '/admin/map' },
    { title: 'Growth Tracking', desc: 'Historical monitoring records', icon: TrendingUp, color: '#7c3aed', bg: '#f3e8ff', to: '/admin/growth' },
    { title: 'QR Scanner', desc: 'Scan tree QR code with camera', icon: QrCode, color: '#475569', bg: '#f1f5f9', onClick: () => setShowQrScanner(true) },
    { title: 'Recommendations', desc: 'Rule-based decision engine', icon: Lightbulb, color: '#d97706', bg: '#fef3c7', to: '/admin/recommendations' },
    { title: 'Notifications', desc: 'Urgent alerts & broadcasts', icon: Bell, color: '#dc2626', bg: '#fee2e2', to: '/admin/notifications' },
  ];

  return (
    <div>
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
              Admin Home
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
              ROLE: ADMIN
            </span>
          </div>
          <div style={{ fontSize: '0.95rem', color: '#475569' }}>
            Welcome, <strong>{user?.fullName || user?.username}</strong>!
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={loadDashboard} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
            <RefreshCw size={15} />
            <span>Refresh Analytics</span>
          </button>
          <button onClick={() => { resetForm(); setShowRegisterModal(true); }} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <Plus size={16} />
            <span>Register New Tree</span>
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Registered</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#14532d', marginTop: '4px' }}>
            {dashboardData?.totalTrees ?? (loading ? '...' : 0)}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #15803d' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Healthy Trees</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#15803d', marginTop: '4px' }}>
            {dashboardData?.healthyTrees ?? (loading ? '...' : 0)}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Stressed Trees</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#b45309', marginTop: '4px' }}>
            {dashboardData?.stressedTrees ?? (loading ? '...' : 0)}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Unhealthy / Dead</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#b91c1c', marginTop: '4px' }}>
            {dashboardData?.unhealthyTrees ?? (loading ? '...' : 0)}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #0284c7' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Caretakers</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0369a1', marginTop: '4px' }}>
            {dashboardData?.totalCaretakers ?? (loading ? '...' : 0)}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Active Assignments</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#6d28d9', marginTop: '4px' }}>
            {dashboardData?.activeAssignments ?? (loading ? '...' : 0)}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1e293b', marginBottom: '14px', letterSpacing: '-0.01em' }}>
          Quick Action Modules
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '14px'
        }}>
          {actionCards.map((card, idx) => {
            const Icon = card.icon;
            const content = (
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: card.bg,
                  color: card.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>{card.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{card.desc}</div>
                </div>
              </div>
            );

            if (card.to) {
              return (
                <Link
                  key={idx}
                  to={card.to}
                  className="card"
                  style={{
                    padding: '16px 18px',
                    textDecoration: 'none',
                    display: 'block',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                  }}
                >
                  {content}
                </Link>
              );
            }

            return (
              <div
                key={idx}
                onClick={card.onClick}
                className="card"
                style={{
                  padding: '16px 18px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: '28px' }}>
        <AdminDashboardSection dashboardData={dashboardData} />
      </div>

      <QrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
      />

      {/* Sapling Registration Modal */}
      {showRegisterModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '26px',
            maxWidth: '560px',
            width: '100%',
            maxHeight: '92vh',
            overflowY: 'auto',
            boxShadow: '0 20px 30px -5px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <h2 style={{ fontWeight: 800, fontSize: '1.25rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Trees size={22} color="#16a34a" />
                <span>{registrationResult ? 'Registration Complete' : 'Register New Sapling'}</span>
              </h2>
              <button
                onClick={() => { resetForm(); setShowRegisterModal(false); }}
                style={{ background: '#f1f5f9', borderRadius: '50%', padding: '6px', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            {registrationResult ? (
              /* POST-REGISTRATION VIEW: HEALTH STATUS + QR CODE + MAP VIEW */
              <div>
                {/* Success Header */}
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: '#dcfce7',
                    color: '#15803d',
                    marginBottom: '8px'
                  }}>
                    <CheckCircle2 size={30} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#14532d', margin: 0 }}>
                    Sapling Registered Successfully!
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: '#15803d', fontSize: '0.95rem', backgroundColor: '#f0fdf4', padding: '2px 8px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                      {registrationResult.tree.treeCode}
                    </span>
                    <span style={{ color: '#64748b' }}>&bull;</span>
                    <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.92rem' }}>
                      {registrationResult.tree.treeName}
                    </span>
                  </div>
                </div>

                {/* 1. HEALTH STATUS CARD */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '14px',
                  marginBottom: '14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '0.85rem', color: '#1e293b' }}>
                      <Activity size={17} color="#15803d" />
                      <span>HEALTH STATUS</span>
                    </div>
                    <span
                      className={`badge badge-${(registrationResult.tree.latestHealthStatus || registrationResult.initialHealth?.predictedHealth || 'UNKNOWN').toLowerCase()}`}
                      style={{ fontSize: '0.78rem', padding: '4px 10px', fontWeight: 800 }}
                    >
                      {registrationResult.tree.latestHealthStatus || registrationResult.initialHealth?.predictedHealth || 'UNKNOWN'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {photoPreview && (
                      <img
                        src={photoPreview}
                        alt="Captured tree/leaf"
                        style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #cbd5e1', flexShrink: 0 }}
                      />
                    )}
                    <div style={{ flex: 1, fontSize: '0.8rem', color: '#475569' }}>
                      <div>
                        <strong>Diagnosis:</strong> {registrationResult.initialHealth?.notes || registrationResult.initialHealth?.explanation || 'Baseline health assessed with plant vision.'}
                      </div>
                      {registrationResult.initialHealth?.confidenceScore != null && (
                        <div style={{ marginTop: '3px', color: '#15803d', fontWeight: 700 }}>
                          Confidence: {Math.round(registrationResult.initialHealth.confidenceScore * 100)}%
                        </div>
                      )}
                      <div style={{ marginTop: '3px', fontSize: '0.74rem', color: '#64748b' }}>
                        Age: {registrationResult.tree.ageInMonths} months &bull; Planted: {registrationResult.tree.plantingDate}
                      </div>
                    </div>
                  </div>

                  {registrationResult.tree.latestFertilizerRecommendation && (
                    <FertilizerGuidanceCard text={registrationResult.tree.latestFertilizerRecommendation} compact />
                  )}
                </div>

                {/* 2. QR CODE CARD */}
                <div style={{
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #bbf7d0',
                  borderRadius: '14px',
                  padding: '14px',
                  marginBottom: '14px',
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 800, fontSize: '0.85rem', color: '#14532d', marginBottom: '8px' }}>
                    <QrCode size={17} color="#15803d" />
                    <span>GOOGLE LENS SCANNABLE QR CODE</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    {registrationResult.tree.qrCodeData ? (
                      <img
                        src={registrationResult.tree.qrCodeData.startsWith('data:')
                          ? registrationResult.tree.qrCodeData
                          : `data:image/png;base64,${registrationResult.tree.qrCodeData}`}
                        alt={`QR Code ${registrationResult.tree.treeCode}`}
                        style={{ width: '135px', height: '135px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff', padding: '5px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}
                      />
                    ) : (
                      <div style={{ background: '#fff', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                        <QRCodeSVG
                          value={registrationResult.tree.qrCodeUrl || `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/trees/code/${registrationResult.tree.treeCode}`}
                          size={130}
                        />
                      </div>
                    )}

                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Scan with Google Lens or phone camera for public tree profile
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (registrationResult.tree.qrCodeData) {
                            const a = document.createElement('a');
                            a.download = `QR_${registrationResult.tree.treeCode}.png`;
                            a.href = registrationResult.tree.qrCodeData.startsWith('data:')
                              ? registrationResult.tree.qrCodeData
                              : `data:image/png;base64,${registrationResult.tree.qrCodeData}`;
                            a.click();
                          }
                        }}
                        className="btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                      >
                        <Download size={13} />
                        <span>Download QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const originUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
                          const url = registrationResult.tree.qrCodeUrl || `${originUrl}/trees/code/${registrationResult.tree.treeCode}`;
                          navigator.clipboard.writeText(url);
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 2000);
                        }}
                        className="btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                      >
                        {copiedLink ? <Check size={13} color="#15803d" /> : <Copy size={13} />}
                        <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. MAP VIEW */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '14px',
                  marginBottom: '18px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '0.85rem', color: '#1e293b' }}>
                      <MapPin size={17} color="#15803d" />
                      <span>MAP VIEW (GEOLOCATION PIN)</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>
                      {registrationResult.tree.latitude?.toFixed(4)}, {registrationResult.tree.longitude?.toFixed(4)}
                    </div>
                  </div>

                  {registrationResult.tree.locationAddress && (
                    <div style={{ fontSize: '0.74rem', color: '#475569', marginBottom: '8px' }}>
                      📍 {registrationResult.tree.locationAddress}
                    </div>
                  )}

                  <div style={{ height: '200px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                    <LeafletTreeMap
                      trees={[registrationResult.tree]}
                      height="200px"
                      zoom={15}
                    />
                  </div>
                </div>

                {/* Footer buttons */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowRegisterModal(false);
                    }}
                    className="btn-secondary"
                    style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      startCamera();
                    }}
                    className="btn-primary"
                    style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                  >
                    <Plus size={15} />
                    <span>Register Another Sapling</span>
                  </button>
                  <Link
                    to={`/admin/trees/${registrationResult.tree.id}`}
                    className="btn-primary"
                    style={{ padding: '8px 14px', fontSize: '0.82rem', backgroundColor: '#0284c7', borderColor: '#0284c7' }}
                  >
                    <ExternalLink size={15} />
                    <span>View Tree Profile</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* REGISTRATION FORM (Tree Name/Code and Upload Photo removed) */
              <form onSubmit={handleRegisterTree}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Tree Species *
                  </label>
                  <input
                    type="text" required
                    placeholder="e.g. Neem, Peepal, Banyan, Mango"
                    value={treeForm.species}
                    onChange={(e) => setTreeForm({ ...treeForm, species: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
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

                {/* Sapling Photo: Camera Capture Only */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Sapling Photo (Click with Camera) *
                  </label>

                  {!cameraOpen && !photoPreview && (
                    <button
                      type="button"
                      onClick={startCamera}
                      disabled={cameraStarting}
                      className="btn-secondary"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        padding: '12px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        backgroundColor: '#f0fdf4',
                        color: '#166534',
                        border: '1.5px dashed #86efac',
                        borderRadius: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      <Camera size={18} />
                      <span>{cameraStarting ? 'Starting Camera...' : 'Open Camera & Click Photo'}</span>
                    </button>
                  )}

                  {cameraOpen && (
                    <div style={{ marginBottom: '8px', position: 'relative' }}>
                      <video
                        ref={videoRef}
                        playsInline
                        muted
                        style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '10px', backgroundColor: '#0f172a' }}
                      />
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <button type="button" onClick={takePhoto} className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem' }}>
                          📸 Click / Snap Photo
                        </button>
                        <button type="button" onClick={stopCamera} className="btn-secondary" style={{ fontSize: '0.82rem' }}>
                          Cancel Camera
                        </button>
                      </div>
                    </div>
                  )}

                  {photoPreview && !cameraOpen && (
                    <div style={{ position: 'relative', marginTop: '6px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', marginBottom: '4px' }}>Captured Photo Preview</div>
                      <img src={photoPreview} alt="Captured tree preview" style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                      <button type="button" onClick={startCamera} className="btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '6px', fontSize: '0.8rem' }}>
                        🔄 Retake Photo
                      </button>
                    </div>
                  )}

                  {photoError && (
                    <div style={{ color: '#b91c1c', fontSize: '0.78rem', marginTop: '6px', fontWeight: 600 }}>
                      {photoError}
                    </div>
                  )}
                </div>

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
                    value={treeForm.locationAddress}
                    onChange={(e) => setTreeForm({ ...treeForm, locationAddress: e.target.value })}
                    placeholder="e.g. Sector 4, Cubbon Park"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>

                {registrationError && (
                  <div role="alert" style={{
                    color: '#991b1b',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    marginBottom: '16px'
                  }}>
                    {registrationError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => { stopCamera(); setShowRegisterModal(false); }} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={registering} className="btn-primary">
                    {registering ? 'Validating & Saving...' : 'Register Tree'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHome;
