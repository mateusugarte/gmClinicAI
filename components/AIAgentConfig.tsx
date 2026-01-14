
import React, { useState, useEffect } from 'react';
import { 
  Bot, Save, MapPin, Plus, Trash2, Clock, ShieldAlert, UserCheck, 
  PhoneCall, Zap, Info, Loader2, Smartphone, CalendarDays
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import Button from './ui/Button';
import Badge from './ui/Badge';

const AIAgentConfig: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addresses, setAddresses] = useState<string[]>(['']);
  const [config, setConfig] = useState<any>({
    clinic_name: '',
    agent_name: '',
    opening_hours: '',
    owner_name: '',
    support_phone: '',
    connected_phone: '',
    negative_constraints: '',
    delay_policy: '',
    human_handoff_criteria: '',
    allow_upsell: false
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('ai_configs')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setConfig(data);
        if (data.addresses) setAddresses(data.addresses);
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Formata o valor para exibição (remove o 55 inicial se existir para mostrar no input)
  const getDisplayPhone = (fullPhone: string) => {
    if (!fullPhone) return '';
    return fullPhone.startsWith('55') ? fullPhone.substring(2) : fullPhone;
  };

  // Trata a mudança garantindo que o 55 seja sempre o prefixo no estado
  const handlePhoneChange = (val: string, field: string) => {
    const digitsOnly = val.replace(/\D/g, '');
    setConfig({ ...config, [field]: '55' + digitsOnly });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const payload = {
        ...config,
        user_id: user.id,
        addresses,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('ai_configs')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) throw error;
      alert('Configurações do Agente salvas com sucesso!');
    } catch (err: any) {
      alert('Erro ao salvar: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const addAddress = () => setAddresses([...addresses, '']);
  const removeAddress = (index: number) => {
    const newAddrs = addresses.filter((_, i) => i !== index);
    setAddresses(newAddrs.length ? newAddrs : ['']);
  };
  const updateAddress = (index: number, val: string) => {
    const newAddrs = [...addresses];
    newAddrs[index] = val;
    setAddresses(newAddrs);
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center opacity-40 reveal">
        <Loader2 className="animate-spin mb-4 text-[#92140C]" size={40} />
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#92140C]">Sincronizando Módulo de IA</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20 reveal">
      <div className="flex items-end justify-between border-b border-[#92140C]/10 pb-8">
        <div>
          <h1 className="text-6xl font-black text-[#92140C] uppercase leading-none tracking-tighter">Agente de IA</h1>
          <p className="text-xs font-bold text-[#92140C]/40 tracking-[0.4em] uppercase mt-4">Personalização do Cérebro Digital</p>
        </div>
        <div className="flex items-center gap-4">
           <Badge variant="secondary" className="px-5 py-2.5">
             <Bot size={14} className="mr-2" /> Agente Ativo
           </Badge>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-12">
        {/* Seção 1: Identidade e Acesso */}
        <div className="bg-white/40 rounded-[48px] p-12 border border-[#92140C]/5 space-y-10 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-[#92140C]/5 rounded-2xl"><Info size={22} className="text-[#92140C]" /></div>
            <h3 className="text-2xl font-black text-[#92140C] uppercase tracking-tight">Identidade e Acesso</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">Nome da Clínica</label>
              <input 
                required
                value={config.clinic_name}
                onChange={e => setConfig({...config, clinic_name: e.target.value})}
                placeholder="Ex: GM Clinic Private" 
                className="w-full bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl p-5 text-sm focus:ring-1 focus:ring-[#92140C]/30 outline-none shadow-sm transition-all" 
              />
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">Nome do Agente (IA)</label>
              <input 
                required
                value={config.agent_name}
                onChange={e => setConfig({...config, agent_name: e.target.value})}
                placeholder="Ex: Luna" 
                className="w-full bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl p-5 text-sm focus:ring-1 focus:ring-[#92140C]/30 outline-none shadow-sm transition-all" 
              />
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">Horário de Funcionamento</label>
              <div className="relative">
                <CalendarDays className="absolute left-5 top-1/2 -translate-y-1/2 text-[#92140C]/30" size={18} />
                <input 
                  required
                  value={config.opening_hours}
                  onChange={e => setConfig({...config, opening_hours: e.target.value})}
                  placeholder="Ex: Seg a Sex, 08:00 às 18:00" 
                  className="w-full bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl pl-14 pr-5 py-5 text-sm focus:ring-1 focus:ring-[#92140C]/30 outline-none shadow-sm transition-all" 
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">Número Conectado (WhatsApp)</label>
              <div className="relative flex items-center bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl focus-within:ring-1 focus-within:ring-[#92140C]/30 transition-all shadow-sm overflow-hidden group">
                <div className="pl-5 flex items-center gap-3 border-r border-[#92140C]/5 bg-white/30 h-full py-5 pr-4">
                  <Smartphone className="text-[#92140C]/30" size={18} />
                  <span className="text-sm font-black text-[#92140C]/60 select-none">55</span>
                </div>
                <input 
                  required
                  value={getDisplayPhone(config.connected_phone)}
                  onChange={e => handlePhoneChange(e.target.value, 'connected_phone')}
                  placeholder="11994800080" 
                  className="w-full bg-transparent p-5 text-sm outline-none font-mono tracking-wider placeholder:text-[#92140C]/20" 
                />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">Nome do Proprietário</label>
              <div className="relative">
                <UserCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-[#92140C]/30" size={18} />
                <input 
                  required
                  value={config.owner_name}
                  onChange={e => setConfig({...config, owner_name: e.target.value})}
                  placeholder="Dr. Gabriel Mendes" 
                  className="w-full bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl pl-14 pr-5 py-5 text-sm focus:ring-1 focus:ring-[#92140C]/30 outline-none shadow-sm transition-all" 
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-wider ml-2 text-[#92140C]/60">WhatsApp Transbordo (Humano)</label>
              <div className="relative flex items-center bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl focus-within:ring-1 focus-within:ring-[#92140C]/30 transition-all shadow-sm overflow-hidden">
                <div className="pl-5 flex items-center gap-3 border-r border-[#92140C]/5 bg-white/30 h-full py-5 pr-4">
                  <PhoneCall className="text-[#92140C]/30" size={18} />
                  <span className="text-sm font-black text-[#92140C]/60 select-none">55</span>
                </div>
                <input 
                  required
                  value={getDisplayPhone(config.support_phone)}
                  onChange={e => handlePhoneChange(e.target.value, 'support_phone')}
                  placeholder="11994800080" 
                  className="w-full bg-transparent p-5 text-sm outline-none font-mono tracking-wider placeholder:text-[#92140C]/20" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Seção 2: Localização */}
        <div className="bg-white/40 rounded-[48px] p-12 border border-[#92140C]/5 space-y-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-[#92140C]/5 rounded-2xl"><MapPin size={22} className="text-[#92140C]" /></div>
              <h3 className="text-2xl font-black text-[#92140C] uppercase tracking-tight">Unidades de Atendimento</h3>
            </div>
            <button 
              type="button" 
              onClick={addAddress}
              className="p-3 bg-white hover:bg-[#92140C]/5 border border-[#92140C]/10 rounded-2xl transition-all text-[#92140C] shadow-sm active:scale-95"
            >
              <Plus size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 gap-5">
            {addresses.map((addr, idx) => (
              <div key={idx} className="flex gap-4 group animate-in slide-in-from-left-4 duration-500">
                <input 
                  required
                  value={addr}
                  onChange={e => updateAddress(idx, e.target.value)}
                  placeholder={`Endereço Completo - Unidade ${idx + 1}`} 
                  className="flex-1 bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-2xl p-5 text-sm outline-none focus:ring-1 focus:ring-[#92140C]/30 transition-all" 
                />
                {addresses.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => removeAddress(idx)}
                    className="p-5 text-red-400 hover:text-red-600 transition-all opacity-40 group-hover:opacity-100"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Seção 3: Inteligência e Regras */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-white/40 rounded-[48px] p-12 border border-[#92140C]/5 space-y-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-red-500/10 rounded-2xl text-red-600"><ShieldAlert size={22} /></div>
              <h3 className="text-2xl font-black text-[#92140C] uppercase tracking-tight">Restrições Críticas</h3>
            </div>
            <p className="text-[12px] font-medium text-[#92140C]/40 leading-relaxed italic">O que a IA nunca deve dizer ou prometer (Ex: descontos agressivos).</p>
            <textarea 
              value={config.negative_constraints}
              onChange={e => setConfig({...config, negative_constraints: e.target.value})}
              placeholder="Descreva as limitações comportamentais..."
              className="w-full h-48 bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-[32px] p-8 text-sm outline-none focus:ring-1 focus:ring-[#92140C]/30 resize-none transition-all shadow-inner"
            />
          </div>

          <div className="bg-white/40 rounded-[48px] p-12 border border-[#92140C]/5 space-y-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-blue-500/10 rounded-2xl text-blue-600"><Clock size={22} /></div>
              <h3 className="text-2xl font-black text-[#92140C] uppercase tracking-tight">Política de Agendamento</h3>
            </div>
            <p className="text-[12px] font-medium text-[#92140C]/40 leading-relaxed italic">Regras de atraso, faltas e reagendamento.</p>
            <textarea 
              value={config.delay_policy}
              onChange={e => setConfig({...config, delay_policy: e.target.value})}
              placeholder="Ex: Tolerância de 15 minutos, multas ou prazos..."
              className="w-full h-48 bg-[#FDFCF0]/90 border border-[#92140C]/10 rounded-[32px] p-8 text-sm outline-none focus:ring-1 focus:ring-[#92140C]/30 resize-none transition-all shadow-inner"
            />
          </div>
        </div>

        {/* Seção 4: Transbordo e Conversão */}
        <div className="bg-[#720F09] rounded-[64px] p-16 space-y-12 shadow-2xl relative overflow-hidden border border-[#92140C]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white/10 rounded-2xl text-white shadow-sm border border-white/20"><UserCheck size={24} /></div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Gatilhos de Transbordo</h3>
              </div>
              <p className="text-xs font-bold text-white/70 uppercase tracking-widest leading-relaxed">Momento exato para o humano assumir.</p>
              <textarea 
                value={config.human_handoff_criteria}
                onChange={e => setConfig({...config, human_handoff_criteria: e.target.value})}
                placeholder="Ex: Situações de emergência ou dúvidas complexas..."
                className="w-full h-40 bg-[#FDFCF0] border border-white/20 rounded-[32px] p-8 text-sm text-[#92140C] placeholder-[#92140C]/30 outline-none focus:ring-4 focus:ring-white/20 resize-none transition-all shadow-xl font-medium"
              />
            </div>

            <div className="flex flex-col justify-center items-center text-center space-y-8 bg-black/10 rounded-[48px] p-10 border border-white/10">
              <div className="p-5 bg-white/10 rounded-full text-white animate-pulse shadow-lg"><Zap size={32} /></div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-white uppercase tracking-tight">Upselling Automático</h3>
                <p className="text-[13px] font-medium text-white/80 max-w-sm leading-relaxed">
                  Permitir que o agente sugira inteligentemente procedimentos extras baseados no contexto.
                </p>
              </div>
              
              <div 
                onClick={() => setConfig({...config, allow_upsell: !config.allow_upsell})}
                className={`w-24 h-12 rounded-full p-1.5 cursor-pointer transition-all duration-700 relative shadow-inner ${config.allow_upsell ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'bg-white/10'}`}
              >
                <div className={`w-9 h-9 rounded-full bg-white shadow-xl transition-all duration-700 absolute top-1.5 ${config.allow_upsell ? 'left-13.5' : 'left-1.5'}`} />
              </div>
              <p className="text-[10px] font-black text-white uppercase tracking-[0.4em]">
                {config.allow_upsell ? 'Sugestões Ativadas' : 'Apenas Agendamento'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-10">
           <Button 
            type="submit" 
            loading={submitting} 
            size="lg" 
            icon={<Save size={20} />}
            className="px-24 py-10 text-sm shadow-2xl hover:scale-105 active:scale-95"
           >
             Salvar Configurações
           </Button>
        </div>
      </form>
    </div>
  );
};

export default AIAgentConfig;
