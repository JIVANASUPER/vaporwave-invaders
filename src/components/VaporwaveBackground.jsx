import React from 'react';

export const VaporwaveBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#0c021e]">
      {/* Deep space starry sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060012] via-[#1a0438] to-[#2d054d]" />

      {/* Retro stars */}
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `radial-gradient(1px 1px at 25px 35px, #fff, rgba(0,0,0,0)),
                            radial-gradient(1.5px 1.5px at 120px 80px, #00f5d4, rgba(0,0,0,0)),
                            radial-gradient(1px 1px at 240px 150px, #ff2a85, rgba(0,0,0,0)),
                            radial-gradient(1.5px 1.5px at 380px 60px, #e0aaff, rgba(0,0,0,0)),
                            radial-gradient(1px 1px at 450px 220px, #fff, rgba(0,0,0,0)),
                            radial-gradient(2px 2px at 580px 120px, #ff6d00, rgba(0,0,0,0))`,
          backgroundSize: '600px 300px',
        }}
      />

      {/* Retrowave Neon Sunset Sun on the Horizon */}
      <div className="absolute bottom-[28%] left-1/2 -translate-x-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full overflow-hidden opacity-90 filter drop-shadow-[0_0_35px_rgba(255,42,133,0.85)]">
        {/* Sun Gradient */}
        <div className="w-full h-full bg-gradient-to-t from-[#ff007f] via-[#ff6d00] to-[#ffee55] relative">
          {/* Horizontal sun stripe cutouts (widening as they go down) */}
          <div className="absolute inset-0 flex flex-col justify-end space-y-1.5 pb-2">
            <div className="w-full h-1 bg-[#1a0438]" />
            <div className="w-full h-1.5 bg-[#1a0438]" />
            <div className="w-full h-2.5 bg-[#1a0438]" />
            <div className="w-full h-3.5 bg-[#1a0438]" />
            <div className="w-full h-5 bg-[#1a0438]" />
            <div className="w-full h-7 bg-[#1a0438]" />
          </div>
        </div>
      </div>

      {/* Mountain Silhouettes behind horizon */}
      <div className="absolute bottom-[28%] left-0 right-0 h-28 opacity-40 flex items-end">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-full fill-[#12022b] stroke-[#ff2a85]/40 stroke-1">
          <polygon points="0,120 0,60 150,15 280,75 420,25 580,95 720,20 890,85 1050,30 1200,80 1200,120" />
        </svg>
      </div>

      {/* Horizon Glow Line */}
      <div className="absolute bottom-[28%] left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#00f5d4] to-transparent shadow-[0_0_20px_#00f5d4]" />
      <div className="absolute bottom-[28%] left-0 right-0 h-8 bg-gradient-to-t from-transparent to-[#ff2a85]/30 blur-sm" />

      {/* Infinite 3D Perspective Wireframe Grid */}
      <div className="absolute bottom-0 left-[-25%] right-[-25%] h-[32%] overflow-hidden">
        <div className="w-full h-full vapor-grid" />
      </div>

      {/* Retro scanline texture across background */}
      <div className="absolute inset-0 scanlines-overlay opacity-30" />
    </div>
  );
};

export default VaporwaveBackground;
