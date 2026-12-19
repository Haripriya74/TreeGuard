import React from 'react';
import { Sprout, HelpCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

export function parseFertilizerGuidance(text) {
  if (!text) return null;
  const nameMatch = text.match(/Fertilizer Name:\s*(.*?)(?=\nPurpose:|$)/is);
  const purposeMatch = text.match(/Purpose:\s*(.*?)(?=\nRecommended Application Guidance:|$)/is);
  const guidanceMatch = text.match(/Recommended Application Guidance:\s*(.*)/is);

  if (nameMatch || purposeMatch || guidanceMatch) {
    return {
      name: nameMatch ? nameMatch[1].trim() : 'Soil-Test Guided Organic Fertilizer',
      purpose: purposeMatch ? purposeMatch[1].trim() : 'Support optimal vegetative and canopy vigor.',
      guidance: guidanceMatch ? guidanceMatch[1].trim() : text,
      raw: text
    };
  }
  return {
    name: 'Soil-Test Guided Organic Fertilizer',
    purpose: 'Support balanced root establishment and vegetative growth.',
    guidance: text,
    raw: text
  };
}

const FertilizerGuidanceCard = ({ text, title = "FERTILIZER & CARE GUIDANCE", compact = false }) => {
  if (!text) return null;
  const parsed = parseFertilizerGuidance(text);

  return (
    <div style={{
      backgroundColor: '#f0fdf4',
      border: '1.5px solid #86efac',
      borderRadius: '12px',
      padding: compact ? '10px 12px' : '14px 16px',
      marginTop: '10px',
      textAlign: 'left'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.78rem',
        fontWeight: 800,
        color: '#166534',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        <Sprout size={16} color="#15803d" />
        <span>{title}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ fontSize: '0.82rem', color: '#0f172a' }}>
          <strong style={{ color: '#14532d' }}>Fertilizer Name:</strong>{' '}
          <span style={{ fontWeight: 600, color: '#166534' }}>{parsed.name}</span>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#334155' }}>
          <strong style={{ color: '#14532d' }}>Purpose:</strong> {parsed.purpose}
        </div>

        <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.4 }}>
          <strong style={{ color: '#14532d' }}>Recommended Application Guidance:</strong> {parsed.guidance}
        </div>
      </div>
    </div>
  );
};

export default FertilizerGuidanceCard;
