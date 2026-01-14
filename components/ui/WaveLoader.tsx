
import React from 'react';

const WaveLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full min-h-[60vh] animate-in fade-in duration-500">
      <div className="flex items-center gap-1.5 h-16">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="w-1.5 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full animate-wave"
            style={{ 
              animationDelay: `${i * 0.1}s`,
              height: '24px'
            }}
          />
        ))}
      </div>
      <p className="mt-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] animate-pulse">
        Sincronizando
      </p>
      <style>{`
        @keyframes wave {
          0%, 100% { 
            height: 20px;
            opacity: 0.3;
          }
          50% { 
            height: 48px;
            opacity: 1;
          }
        }
        .animate-wave {
          animation: wave 1.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default WaveLoader;
