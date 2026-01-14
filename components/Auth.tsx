
import React, { useState } from 'react';
import { LogIn, Lock, Mail, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Button from './ui/Button';
import GradualSpacing from './ui/GradualSpacing';
import InfiniteGrid from './ui/InfiniteGrid';

interface AuthProps {
  onLogin: () => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (data.session) {
        // A persistência é automática via cookies/localStorage pelo SDK do Supabase
        localStorage.setItem('gm_session', 'active'); 
        onLogin();
      }
    } catch (err: any) {
      setError('Credenciais inválidas. Verifique e tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#FDFCF0]">
      <InfiniteGrid />

      {!showModal ? (
        <div className="text-center z-10 p-6 flex flex-col items-center stagger-item">
          <GradualSpacing 
            text="GM CLINIC AI" 
            className="text-6xl md:text-9xl font-black text-[#92140C] mb-4 tracking-tighter uppercase" 
          />
          
          <div className="mt-4">
            <p className="text-[12px] font-bold text-[#92140C]/60 mb-16 uppercase tracking-[0.5em] max-w-xs mx-auto leading-relaxed">
              GESTÃO INTELIGENTE DE ALTO PADRÃO
            </p>
          </div>

          <Button 
            onClick={() => setShowModal(true)}
            size="lg"
            className="px-20 py-8 shadow-2xl"
          >
            INICIAR SESSÃO
          </Button>
        </div>
      ) : (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FDFCF0]/60 backdrop-blur-xl p-4 animate-in fade-in duration-700">
          <div className="glass-panel w-full max-w-[420px] rounded-[56px] p-14 shadow-3xl relative overflow-hidden stagger-item">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-[#92140C] mb-3 uppercase tracking-tighter">Entrar</h2>
              <p className="text-[#92140C]/40 text-[10px] font-black uppercase tracking-[0.3em]">Acesso Administrativo</p>
            </div>

            <form onSubmit={handleAccess} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest ml-3 text-[#92140C]/40">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="admin@clinic.com"
                  className="w-full bg-white/50 border border-[#92140C]/10 rounded-2xl px-6 py-5 text-sm focus:outline-none focus:border-[#92140C]/40 transition-all font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest ml-3 text-[#92140C]/40">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-white/50 border border-[#92140C]/10 rounded-2xl px-6 py-5 text-sm focus:outline-none focus:border-[#92140C]/40 transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-600 p-5 rounded-2xl flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full mt-4" size="lg">
                AUTENTICAR
              </Button>
            </form>

            <button 
              onClick={() => setShowModal(false)} 
              className="mt-10 w-full text-[10px] font-black uppercase tracking-[0.4em] text-[#92140C]/30 hover:text-[#92140C] transition-all"
            >
              CANCELAR
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
