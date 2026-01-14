
import React from 'react';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-[#92140C] text-[#FDFCF0]',
    secondary: 'bg-[#92140C]/5 text-[#92140C] border border-[#92140C]/10',
    outline: 'border border-[#92140C]/30 text-[#92140C]',
    destructive: 'bg-red-50 text-red-700 border border-red-200',
    success: 'bg-green-50 text-green-700 border border-green-200',
    warning: 'bg-orange-50 text-orange-700 border border-orange-200',
  };

  return (
    <span className={`
      inline-flex items-center px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.2em] transition-all
      ${variants[variant]}
      ${className}
    `}>
      {children}
    </span>
  );
};

export default Badge;
