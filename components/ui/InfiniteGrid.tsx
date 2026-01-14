
import React from 'react';

const InfiniteGrid: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-[#FDFCF0]">
      {/* Subtle vignettes */}
      <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-[#92140C]/[0.02]" />
      
      {/* Animated Grid */}
      <div 
        className="absolute inset-[-100%] opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #92140C 0.5px, transparent 0.5px),
            linear-gradient(to bottom, #92140C 0.5px, transparent 0.5px)
          `,
          backgroundSize: '60px 60px',
          animation: 'grid-movement 80s linear infinite'
        }}
      />
      
      <style>{`
        @keyframes grid-movement {
          0% { transform: translateY(0) translateX(0); }
          100% { transform: translateY(60px) translateX(60px); }
        }
      `}</style>
    </div>
  );
};

export default InfiniteGrid;
