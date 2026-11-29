import React from 'react';

export const CRTOverlay = ({ scanlines = true, vignette = true, flicker = false }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {/* Scanlines layer */}
      {scanlines && (
        <div className="absolute inset-0 scanlines-overlay opacity-60 mix-blend-overlay" />
      )}

      {/* Screen Vignette & edge curvature shadow */}
      {vignette && (
        <div 
          className="absolute inset-0" 
          style={{
            background: 'radial-gradient(circle at center, transparent 60%, rgba(8, 1, 20, 0.65) 100%)',
            boxShadow: 'inset 0 0 100px rgba(0, 0, 0, 0.7)'
          }}
        />
      )}

      {/* Subtle CRT Flicker */}
      {flicker && (
        <div className="absolute inset-0 bg-white/5 animate-flicker pointer-events-none" />
      )}
    </div>
  );
};

export default CRTOverlay;
