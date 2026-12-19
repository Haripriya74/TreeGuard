import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Printer, QrCode, Trees, ExternalLink, Copy, Check, Smartphone } from 'lucide-react';

const QrCodeModal = ({ isOpen, onClose, tree }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !tree) return null;

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const googleLensUrl = tree.qrCodeUrl || `${originUrl}/trees/code/${tree.treeCode}`;

  const copyUrl = () => {
    navigator.clipboard.writeText(googleLensUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQr = () => {
    if (tree.qrCodeData) {
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_${tree.treeCode}.png`;
      downloadLink.href = tree.qrCodeData.startsWith('data:')
        ? tree.qrCodeData
        : `data:image/png;base64,${tree.qrCodeData}`;
      downloadLink.click();
      return;
    }
    const svg = document.getElementById('tree-qr-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_${tree.treeCode}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const printQr = () => {
    window.print();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        padding: '28px',
        maxWidth: '440px',
        width: '100%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
        textAlign: 'center',
        position: 'relative',
        maxHeight: '92vh',
        overflowY: 'auto'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: '#f1f5f9',
            borderRadius: '50%',
            padding: '6px',
            color: '#64748b'
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#15803d', fontWeight: 800, fontSize: '1.1rem', marginBottom: '8px' }}>
          <Trees size={22} />
          <span>TREE IDENTIFICATION BADGE</span>
        </div>

        {/* Google Lens Indicator Pill */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
          border: '1px solid #bfdbfe',
          borderRadius: '20px',
          padding: '4px 12px',
          fontSize: '0.75rem',
          fontWeight: 700,
          marginBottom: '16px'
        }}>
          <Smartphone size={13} />
          <span>Scannable by Google Lens &amp; Phone Camera</span>
        </div>

        <div style={{
          backgroundColor: '#f8fafc',
          padding: '20px',
          borderRadius: '16px',
          display: 'inline-block',
          border: '1px solid #e2e8f0',
          marginBottom: '14px'
        }}>
          {tree.qrCodeData ? (
            <img
              id="tree-qr-image"
              src={tree.qrCodeData.startsWith('data:') ? tree.qrCodeData : `data:image/png;base64,${tree.qrCodeData}`}
              alt={`QR code for ${tree.treeCode}`}
              style={{ width: '200px', height: '200px', display: 'block', margin: '0 auto' }}
            />
          ) : (
            <QRCodeSVG
              id="tree-qr-svg"
              value={googleLensUrl}
              size={200}
              level="H"
              includeMargin={true}
            />
          )}
        </div>

        <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#14532d', marginBottom: '2px', letterSpacing: '0.04em' }}>
          {tree.treeCode}
        </div>
        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', marginBottom: '2px' }}>
          {tree.treeName}
        </div>
        <div style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic', marginBottom: '14px' }}>
          {tree.species}
        </div>

        {/* Google Lens Action Card */}
        <div style={{
          backgroundColor: '#f0fdf4',
          border: '1px dashed #86efac',
          borderRadius: '12px',
          padding: '10px 14px',
          marginBottom: '16px',
          fontSize: '0.78rem',
          color: '#166534',
          textAlign: 'left'
        }}>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Target Scannable URL:</span>
            <button
              onClick={copyUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#ffffff',
                border: '1px solid #bbf7d0',
                borderRadius: '6px',
                padding: '2px 8px',
                fontSize: '0.72rem',
                color: '#15803d',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              {copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
          <div style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: '0.72rem', color: '#334155' }}>
            {googleLensUrl}
          </div>
          <div style={{ marginTop: '6px', fontSize: '0.7rem', color: '#64748b' }}>
            Point Google Lens or iOS/Android Camera to view the live Tree Passport.
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
          <button onClick={downloadQr} className="btn-primary" style={{ justifyContent: 'center', fontSize: '0.8rem', padding: '8px' }}>
            <Download size={14} />
            <span>Download PNG</span>
          </button>
          <button onClick={printQr} className="btn-secondary" style={{ justifyContent: 'center', fontSize: '0.8rem', padding: '8px' }}>
            <Printer size={14} />
            <span>Print Badge</span>
          </button>
        </div>

        <a
          href={googleLensUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '0.75rem',
            color: '#15803d',
            textDecoration: 'none',
            fontWeight: 700,
            marginTop: '4px'
          }}
        >
          <ExternalLink size={13} />
          <span>Preview Public Tree Page</span>
        </a>
      </div>
    </div>
  );
};

export default QrCodeModal;