
import React from 'react';

interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TubelightNavbarProps {
  items: NavItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

const TubelightNavbar: React.FC<TubelightNavbarProps> = ({ items, activeId, onChange, className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center p-1.5 bg-white/50 backdrop-blur-md rounded-full border border-[#92140C]/10 shadow-sm ${className}`}>
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`
              relative flex items-center gap-2 px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-500 z-10
              ${isActive ? 'text-white' : 'text-[#92140C]/50 hover:text-[#92140C]'}
            `}
          >
            {item.icon && <span className={`${isActive ? 'scale-110' : ''} transition-all`}>{item.icon}</span>}
            <span>{item.label}</span>
            
            {isActive && (
              <div className="absolute inset-0 bg-[#92140C] rounded-full z-[-1] animate-in fade-in zoom-in-95 duration-500 shadow-lg shadow-[#92140C]/20" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TubelightNavbar;
