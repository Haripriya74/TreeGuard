import React, { useState, useRef } from 'react';
import { Camera, Upload, X, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

const ImageCaptureModal = ({ isOpen, onClose, onImageSelected, title = "Capture / Upload Tree Photo" }) => {
  const [sourceMode, setSourceMode] = useState('upload'); // 'camera' or 'upload'
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);

  const startCamera = async () => {
    setSourceMode('camera');
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Could not access camera. Please use file upload.');
      setCameraActive(false);
      setSourceMode('upload');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      const file = new File([blob], `tree_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      stopCamera();
    }, 'image/jpeg', 0.9);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleConfirm = () => {
    if (selectedFile) {
      onImageSelected(selectedFile, previewUrl);
      handleClose();
    }
  };

  const handleClose = () => {
    stopCamera();
    setSelectedFile(null);
    setPreviewUrl(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '24px',
        maxWidth: '520px',
        width: '100%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
        position: 'relative'
      }}>
        <button
          onClick={handleClose}
          style={{ position: 'absolute', top: '16px', right: '16px', background: '#f1f5f9', borderRadius: '50%', padding: '6px' }}
        >
          <X size={18} />
        </button>

        <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#14532d', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Camera size={22} color="#15803d" />
          <span>{title}</span>
        </div>

        {/* Tab Selection */}
        {!previewUrl && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            <button
              onClick={() => { stopCamera(); setSourceMode('upload'); }}
              style={{
                flex: 1, padding: '10px', borderRadius: '10px', fontWeight: 600, fontSize: '0.85rem',
                backgroundColor: sourceMode === 'upload' ? '#dcfce7' : '#f1f5f9',
                color: sourceMode === 'upload' ? '#15803d' : '#64748b',
                border: sourceMode === 'upload' ? '1.5px solid #86efac' : '1px solid #e2e8f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
              }}
            >
              <Upload size={16} />
              <span>Upload Photo</span>
            </button>
            <button
              onClick={startCamera}
              style={{
                flex: 1, padding: '10px', borderRadius: '10px', fontWeight: 600, fontSize: '0.85rem',
                backgroundColor: sourceMode === 'camera' ? '#dcfce7' : '#f1f5f9',
                color: sourceMode === 'camera' ? '#15803d' : '#64748b',
                border: sourceMode === 'camera' ? '1.5px solid #86efac' : '1px solid #e2e8f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
              }}
            >
              <Camera size={16} />
              <span>Live Camera</span>
            </button>
          </div>
        )}

        {/* Upload View */}
        {sourceMode === 'upload' && !previewUrl && (
          <div style={{
            border: '2px dashed #cbd5e1',
            borderRadius: '14px',
            padding: '40px 20px',
            textAlign: 'center',
            backgroundColor: '#f8fafc',
            cursor: 'pointer',
            marginBottom: '16px'
          }} onClick={() => document.getElementById('file-upload-input').click()}>
            <Upload size={36} color="#15803d" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1e293b', marginBottom: '4px' }}>
              Click to browse tree image
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Supports JPG, PNG, WEBP (Max 25MB)
            </div>
            <input
              id="file-upload-input"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        )}

        {/* Live Camera View */}
        {sourceMode === 'camera' && cameraActive && !previewUrl && (
          <div style={{ marginBottom: '16px' }}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              style={{ width: '100%', height: '260px', objectFit: 'cover', borderRadius: '14px', backgroundColor: '#000' }}
            />
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                onClick={capturePhoto}
                className="btn-primary"
                style={{ padding: '10px 24px', fontSize: '0.9rem' }}
              >
                <Camera size={18} />
                <span>Snap Photo</span>
              </button>
            </div>
          </div>
        )}

        {/* Preview Selected Image */}
        {previewUrl && (
          <div style={{ marginBottom: '16px', textAlign: 'center' }}>
            <img
              src={previewUrl}
              alt="Tree Preview"
              style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', borderRadius: '14px', border: '1px solid #cbd5e1' }}
            />
            <div style={{ display: 'flex', gap: '10px', marginTop: '14px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => { setPreviewUrl(null); setSelectedFile(null); }}
                className="btn-secondary"
                style={{ fontSize: '0.85rem' }}
              >
                <RefreshCw size={14} />
                <span>Retake / Choose Another</span>
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="btn-primary"
                style={{ fontSize: '0.85rem' }}
              >
                <CheckCircle size={16} />
                <span>Use This Photo</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCaptureModal;