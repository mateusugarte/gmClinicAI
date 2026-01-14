
import React from 'react';

const LoadingOverlay: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FDFCF0]/60 backdrop-blur-[40px] animate-in fade-in duration-300">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-t-2 border-[#92140C] animate-spin" />
      </div>
    </div>
  );
};

export default LoadingOverlay;
