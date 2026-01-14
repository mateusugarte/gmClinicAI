
import React from 'react';

interface GradualSpacingProps {
  text: string;
  className?: string;
}

const GradualSpacing: React.FC<GradualSpacingProps> = ({ text, className = '' }) => {
  return (
    <div className={`flex flex-wrap justify-center ${className}`}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          className="gradual-char"
          style={{
            animationDelay: `${i * 0.05}s`,
            display: 'inline-block',
            whiteSpace: 'pre'
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
      <style>{`
        .gradual-char {
          opacity: 0;
          will-change: transform, opacity;
          animation: gradual-entrance 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes gradual-entrance {
          from {
            opacity: 0;
            transform: translate3d(0, 15px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
      `}</style>
    </div>
  );
};

export default GradualSpacing;
