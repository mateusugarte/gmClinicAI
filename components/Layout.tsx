
import React, { useState } from 'react';
import { NAVIGATION_ITEMS } from '../constants';
import { 
  Menu, X, Bell, Settings, User, Moon, Sun
} from 'lucide-react';
import GradualSpacing from './ui/GradualSpacing';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: any) => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate, onLogout, theme, toggleTheme }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[var(--bg-main)] overflow-hidden transition-colors duration-500">
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Luxury Minimal Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-[110] w-[220px] bg-[var(--bg-main)] border-r border-[var(--glass-border)] flex flex-col transition-all duration-700 ease-in-out
        lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-10 pb-16">
          <div className="flex flex-col items-start gap-6">
            <div className="w-10 h-10 rounded-full border border-[var(--brand-color)] flex items-center justify-center text-[var(--brand-color)] font-black text-sm transition-colors duration-500">GM</div>
            <div>
              <GradualSpacing text="GM CLINIC" className="text-[10px] font-black text-[var(--brand-color)] uppercase tracking-[0.4em]" />
              <p className="text-[7px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.3em] mt-2">Private Office</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive = currentPage === item.path;
            return (
              <button
                key={item.path}
                onClick={() => { onNavigate(item.path); setIsSidebarOpen(false); }}
                className={`
                  w-full flex items-center gap-4 px-6 py-4 rounded-3xl transition-all duration-500
                  ${isActive ? 'bg-[var(--brand-color)] text-white shadow-xl shadow-[var(--brand-color)]/10' : 'text-[var(--text-secondary)] hover:text-[var(--brand-color)] hover:bg-[var(--brand-color)]/5'}
                `}
              >
                <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>{item.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-6 mt-auto space-y-4">
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-3xl text-[var(--text-secondary)] hover:text-[var(--brand-color)] hover:bg-[var(--brand-color)]/5 transition-all duration-500"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <div className="p-6 rounded-[40px] bg-[var(--brand-color)]/[0.02] border border-[var(--glass-border)] space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-[var(--brand-color)]/10 flex items-center justify-center text-[var(--brand-color)]"><User size={12} /></div>
              <p className="text-[8px] font-black text-[var(--text-primary)] uppercase tracking-[0.2em]">Administrador</p>
            </div>
            <button onClick={onLogout} className="w-full text-[8px] font-black uppercase tracking-[0.4em] text-[var(--text-secondary)] hover:text-[var(--brand-color)] transition-all text-left px-1">SAIR</button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 flex items-center justify-between px-10 z-40 bg-transparent">
          <button className="lg:hidden p-2 text-[var(--brand-color)]" onClick={() => setIsSidebarOpen(true)}><Menu size={20} /></button>
          <div className="flex items-center gap-6 ml-auto">
            <Bell size={16} className="text-[var(--text-secondary)] hover:text-[var(--brand-color)] cursor-pointer transition-all" />
            <Settings size={16} className="text-[var(--text-secondary)] hover:text-[var(--brand-color)] cursor-pointer transition-all" />
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto px-10 pb-16 scrollbar-hide">
          <div className="w-full max-w-[1920px] mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
