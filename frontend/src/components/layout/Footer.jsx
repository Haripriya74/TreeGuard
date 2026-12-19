import React from 'react';
import { Trees, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#ffffff',
      borderTop: '1px solid #e2e8f0',
      padding: '24px 20px',
      marginTop: 'auto',
      textAlign: 'center',
      color: '#64748b',
      fontSize: '0.85rem'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#14532d' }}>
          <Trees size={18} color="#15803d" />
          <span>TREEGUARD – Smart Tree Monitoring &amp; Survival Tracking System</span>
        </div>
        <div>
          Final-Year College Engineering Project &bull; Powered by Spring Boot, React, Leaflet &amp; AI
        </div>
      </div>
    </footer>
  );
};

export default Footer;