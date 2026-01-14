
import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Agendas from './components/Agendas';
import CRM from './components/CRM';
import Clients from './components/Clients';
import ServicesPage from './components/ServicesPage';
import Analytics from './components/Analytics';
import AIAgentConfig from './components/AIAgentConfig';
import InfiniteGrid from './components/ui/InfiniteGrid';

type Page = 'dashboard' | 'agendas' | 'crm' | 'clients' | 'services' | 'analytics' | 'ai-agent';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const session = localStorage.getItem('gm_session');
    if (session) setIsLoggedIn(true);

    const savedTheme = localStorage.getItem('gm_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  const handleLogin = () => {
    localStorage.setItem('gm_session', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('gm_session');
    setIsLoggedIn(false);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('gm_theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleNavigate = (page: Page) => {
    if (page === currentPage) return;
    setIsNavigating(true);
    setTimeout(() => {
      setCurrentPage(page);
      setIsNavigating(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 400);
  };

  if (!isLoggedIn) return <Auth onLogin={handleLogin} />;

  return (
    <div className="selection:bg-transparent">
      <InfiniteGrid />
      <Layout 
        currentPage={currentPage} 
        onNavigate={handleNavigate} 
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
      >
        <div className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isNavigating ? 'opacity-0 translate-y-4 scale-95 blur-sm' : 'opacity-100 translate-y-0 scale-100 blur-0'}`}>
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'agendas' && <Agendas />}
          {currentPage === 'crm' && <CRM />}
          {currentPage === 'clients' && <Clients />}
          {currentPage === 'services' && <ServicesPage />}
          {currentPage === 'ai-agent' && <AIAgentConfig />}
          {currentPage === 'analytics' && <Analytics />}
        </div>
      </Layout>
    </div>
  );
};

export default App;
