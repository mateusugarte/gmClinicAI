
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'glass' | 'danger' | 'ghost' | 'white';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  icon, 
  loading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center font-bold uppercase tracking-widest transition-all duration-500 overflow-hidden active:scale-95 disabled:opacity-50 disabled:pointer-events-none group";
  
  const variants = {
    primary: "bg-[#92140C] text-white shadow-[0_10px_20px_-5px_rgba(146,20,12,0.3)] hover:shadow-[0_20px_30px_-10px_rgba(146,20,12,0.4)] hover:-translate-y-0.5",
    glass: "bg-white/10 backdrop-blur-md border border-white/20 text-[#92140C] hover:bg-white/20 hover:border-white/40 shadow-sm",
    danger: "bg-red-500/10 text-red-600 border border-red-500/20 hover:bg-red-500 hover:text-white",
    ghost: "text-[#92140C]/60 hover:text-[#92140C] hover:bg-[#92140C]/5",
    white: "bg-white/80 backdrop-blur-sm text-[#92140C] border border-[#92140C]/10 hover:bg-white",
  };

  const sizes = {
    sm: "px-5 py-2.5 text-[10px] rounded-2xl",
    md: "px-8 py-4 text-[11px] rounded-[24px]",
    lg: "px-12 py-5 text-[13px] rounded-[32px]",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {/* Glass Shine Effect */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shine_1.5s_infinite] pointer-events-none" />
      
      <div className={`flex items-center gap-3 ${loading ? 'opacity-0' : 'opacity-100'}`}>
        {icon && <span className="transition-transform duration-500 group-hover:scale-110">{icon}</span>}
        <span>{children}</span>
      </div>

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      )}

      <style>{`
        @keyframes shine {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </button>
  );
};

export default Button;
