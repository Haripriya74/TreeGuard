import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { treeApi } from '../../api/treeApi';
import { X, QrCode, AlertCircle, Loader2 } from 'lucide-react';

const QrScannerModal = ({ isOpen, onClose }) => {
  const [scanResult, setScanResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let scanner = null;
    if (isOpen) {
      setErrorMsg('');
      setScanResult('');
      // Initialize html5-qrcode
      scanner = new Html5QrcodeScanner(
        'qr-reader-container',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        async (decodedText) => {
          scanner.clear();
          setScanResult(decodedText);
          handleCodeFound(decodedText);
        },
        (error) => {
          // ignore continuous scanning frame misses
        }
      );
    }

    return () => {
      if (scanner) {
        try {
          scanner.clear();
        } catch (e) {}
      }
    };
  }, [isOpen]);

  const handleCodeFound = async (code) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const cleanCode = code.trim();
      const match = cleanCode.match(/(TREE-[A-Z0-9]+)/i);
      const extractedCode = match ? match[1].toUpperCase() : cleanCode;
      const tree = await treeApi.getTreeByCode(extractedCode);
      setLoading(false);
      onClose();
      navigate(`/admin/trees/${tree.id}`);
    } catch (err) {
      setLoading(false);
      setErrorMsg(`Tree not found with code: ${code}. Please verify the QR.`);
    }
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (scanResult.trim()) {
      handleCodeFound(scanResult.trim());
    }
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
        maxWidth: '480px',
        width: '100%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px', right: '16px',
            background: '#f1f5f9',
            borderRadius: '50%',
            padding: '6px',
            color: '#64748b'
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#15803d', fontWeight: 800, fontSize: '1.1rem', marginBottom: '16px' }}>
          <QrCode size={22} />
          <span>SCAN TREE QR CODE</span>
        </div>

        <div id="qr-reader-container" style={{ width: '100%', marginBottom: '16px', borderRadius: '12px', overflow: 'hidden' }}></div>

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', color: '#15803d', fontWeight: 600 }}>
            <Loader2 size={20} className="animate-spin" />
            <span>Looking up tree details in database...</span>
          </div>
        )}

        {errorMsg && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Manual Code Input Fallback */}
        <form onSubmit={handleManualSearch} style={{ marginTop: '12px' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', marginBottom: '6px' }}>
            Or enter Tree ID manually:
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="e.g. TREE-CD91BAA0"
              value={scanResult}
              onChange={(e) => setScanResult(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.9rem',
                textTransform: 'uppercase'
              }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Search
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QrScannerModal;