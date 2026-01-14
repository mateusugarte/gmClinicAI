
import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Search, X, Smartphone, Plus, 
  Calendar as CalendarIcon, DollarSign, Clock, MessageSquare,
  ChevronRight, Award, History, Filter, ArrowUpDown, ChevronLeft, ChevronRight as ChevronRightIcon,
  Trash2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LeadQualification, AppointmentStatus } from '../types';
import Button from './ui/Button';
import Badge from './ui/Badge';

type SortOption = 'more_appointments' | 'less_appointments' | 'oldest' | 'newest';
type DateFilter = 'all' | '7days' | '15days' | 'custom';

const CustomDatePicker: React.FC<{ value: string, onChange: (date: string) => void }> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? new Date(value + 'T12:00:00') : new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  const daysInMonth = (date: Date) => {
    const year = date.getFullYear(), month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay(), totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDay, totalDays };
  };

  const { firstDay, totalDays } = daysInMonth(viewDate);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => { if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="custom-input !py-2.5 !px-6 flex items-center gap-3 w-auto whitespace-nowrap text-[var(--text-primary)]">
        <CalendarIcon size={14} className="opacity-40" />
        {value ? new Date(value + 'T12:00:00').toLocaleDateString('pt-BR') : 'DATA INICIAL'}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-4 z-[100] bg-[var(--card-bg)] border border-[var(--glass-border)] rounded-[32px] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-300 min-w-[280px]">
          <div className="flex items-center justify-between mb-4 px-2">
            <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}><ChevronLeft size={16}/></button>
            <span className="text-[10px] font-black uppercase text-[var(--text-primary)]">{viewDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
            <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}><ChevronRightIcon size={16}/></button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={i} />)}
            {Array.from({ length: totalDays }).map((_, i) => {
              const d = i + 1;
              const ds = new Date(viewDate.getFullYear(), viewDate.getMonth(), d).toISOString().split('T')[0];
              return <button key={d} onClick={() => { onChange(ds); setIsOpen(false); }} className={`aspect-square text-[10px] font-bold rounded-full hover:bg-[var(--brand-color)]/10 text-[var(--text-primary)] ${value === ds ? 'bg-[var(--brand-color)] !text-white' : ''}`}>{d}</button>
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const Clients: React.FC = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [phoneValue, setPhoneValue] = useState('');

  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [customStartDate, setCustomStartDate] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('leads')
      .select('*, appointments(*)')
      .order('name');
    
    if (data) {
      setLeads(data.filter(l => 
        l.qualification === LeadQualification.AGENDADO || 
        (l.appointments && l.appointments.length > 0)
      ));
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const calculateTotalSpent = (appointments: any[]) => {
    return appointments?.reduce((acc, curr) => acc + (Number(curr.price) || 0), 0) || 0;
  };

  const handleOpenDetails = (client: any) => {
    setSelectedClient(client);
    setShowDetailModal(true);
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Deseja realmente excluir este cliente e todo o seu histórico? Esta ação é irreversível.')) return;
    setSubmitting(true);
    try {
      await supabase.from('appointments').delete().eq('lead_id', id);
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (error) throw error;
      setShowDetailModal(false);
      fetchData();
    } catch (err: any) {
      alert('Erro ao excluir: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getProcessedLeads = () => {
    let result = [...leads];
    if (searchTerm) {
      result = result.filter(l => 
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        l.phone.includes(searchTerm)
      );
    }
    const now = new Date();
    if (dateFilter === '7days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      result = result.filter(l => new Date(l.created_at) >= sevenDaysAgo);
    } else if (dateFilter === '15days') {
      const fifteenDaysAgo = new Date();
      fifteenDaysAgo.setDate(now.getDate() - 15);
      result = result.filter(l => new Date(l.created_at) >= fifteenDaysAgo);
    } else if (dateFilter === 'custom' && customStartDate) {
      result = result.filter(l => l.created_at.startsWith(customStartDate));
    }
    result.sort((a, b) => {
      if (sortBy === 'more_appointments') return (b.appointments?.length || 0) - (a.appointments?.length || 0);
      if (sortBy === 'less_appointments') return (a.appointments?.length || 0) - (b.appointments?.length || 0);
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return 0;
    });
    return result;
  };

  const processedLeads = getProcessedLeads();

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[var(--glass-border)] pb-8 gap-6">
        <div>
          <h1 className="text-6xl font-black uppercase tracking-tighter leading-none text-[var(--text-primary)]">Clientes</h1>
          <p className="text-[10px] font-bold text-[var(--text-secondary)] tracking-[0.4em] uppercase mt-4">Base de Dados e Prontuários</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] opacity-40" size={14} />
            <input 
              type="text" 
              placeholder="BUSCAR CLIENTE..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="custom-input !py-3 !pl-12 !pr-6 !w-64 uppercase tracking-widest font-black"
            />
          </div>
          <Button onClick={() => { setPhoneValue(''); setShowCreateModal(true); }} icon={<Plus size={18}/>}>Novo Cadastro</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-6 bg-black/[0.01] p-6 rounded-[32px] border border-[var(--glass-border)]">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 px-4 py-2 border-r border-[var(--glass-border)] mr-2">
            <ArrowUpDown size={14} className="text-[var(--brand-color)] opacity-40" />
            <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Ordenar</span>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'newest', label: 'Recentes' },
              { id: 'more_appointments', label: 'Volume' }
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => setSortBy(opt.id as SortOption)}
                className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${sortBy === opt.id ? 'bg-[var(--brand-color)] text-white' : 'bg-white text-[var(--text-secondary)] hover:bg-black/5'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {processedLeads.map((lead) => (
          <div 
            key={lead.id} 
            onClick={() => handleOpenDetails(lead)}
            className="bg-[var(--card-bg)] border border-[var(--glass-border)] rounded-[40px] p-10 hover:shadow-2xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between h-full select-none"
          >
            <div>
              <div className="flex items-center gap-6 mb-8">
                 <div className="w-14 h-14 rounded-full bg-black/[0.02] flex items-center justify-center text-[var(--brand-color)] border border-[var(--glass-border)]"><User size={24} /></div>
                 <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter leading-tight text-[var(--text-primary)]">{lead.name}</h3>
                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase mt-1 tracking-widest">{lead.phone}</p>
                 </div>
              </div>
              <div className="space-y-3 pt-6 border-t border-[var(--glass-border)] opacity-40 text-[9px] font-black uppercase tracking-[0.2em]">
                <p className="flex items-center gap-3"><Smartphone size={10}/> {lead.appointments?.length || 0} VISITAS</p>
                <p className="flex items-center gap-3"><CalendarIcon size={10}/> DESDE {new Date(lead.created_at).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <div className="mt-8 flex justify-end">
              <div className="p-3 bg-black/[0.02] rounded-full text-[var(--brand-color)] opacity-0 group-hover:opacity-100 transition-all">
                <ChevronRight size={16} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDetailModal && selectedClient && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-0 animate-in zoom-in-95 duration-500 overflow-hidden max-w-[850px] shadow-2xl">
            <button 
              onClick={() => setShowDetailModal(false)} 
              className="absolute top-8 right-8 z-20 p-3 bg-white/40 hover:bg-white rounded-full text-[var(--text-secondary)] transition-all shadow-sm"
            >
              <X size={24} />
            </button>

            <div className="flex flex-col h-[85vh]">
              {/* Futuristic Glass Header */}
              <div className="p-12 pb-10 bg-black/[0.01] border-b border-[var(--glass-border)]">
                <div className="flex flex-col md:flex-row gap-10 items-start">
                  <div className="w-32 h-32 rounded-[32px] bg-white shadow-xl flex items-center justify-center text-[var(--brand-color)] border border-[var(--glass-border)] select-none">
                    <User size={64} />
                  </div>
                  <div className="flex-1 space-y-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-5xl font-black uppercase tracking-tighter leading-tight text-[var(--text-primary)]">{selectedClient.name}</h2>
                        <div className="flex items-center gap-4 mt-3">
                          <Badge variant="success" className="px-4 py-1.5">CLIENTE VIP</Badge>
                          <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest opacity-60">REGISTRADO EM {new Date(selectedClient.created_at).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteClient(selectedClient.id)}
                        className="p-4 bg-black/[0.02] text-black/20 hover:text-red-500 hover:bg-red-500/5 rounded-2xl transition-all select-none"
                      >
                        <Trash2 size={22} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <a 
                        href={`https://wa.me/${selectedClient.phone}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-3 px-8 py-4 bg-[var(--brand-color)] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg select-none"
                      >
                        <MessageSquare size={16} /> WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Minimal Stats */}
              <div className="px-12 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: 'Visitas', val: selectedClient.appointments?.length || 0, icon: <History size={16} /> },
                  { label: 'Investimento', val: `R$ ${calculateTotalSpent(selectedClient.appointments)}`, icon: <DollarSign size={16} /> },
                  { label: 'Fidelidade', val: 'Premium', icon: <Award size={16} /> },
                  { label: 'Última', val: selectedClient.appointments?.length > 0 ? new Date(selectedClient.appointments[0].scheduled_at).toLocaleDateString('pt-BR') : '-', icon: <Clock size={16} /> }
                ].map((stat, i) => (
                  <div key={i} className="p-6 bg-black/[0.01] border border-[var(--glass-border)] rounded-[32px] text-center">
                    <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)] opacity-40 mb-2">
                      {stat.icon}
                      <span className="text-[9px] font-black uppercase tracking-widest">{stat.label}</span>
                    </div>
                    <p className="text-xl font-black text-[var(--text-primary)]">{stat.val}</p>
                  </div>
                ))}
              </div>

              {/* History List */}
              <div className="flex-1 overflow-y-auto px-12 pb-12 scrollbar-hide">
                <div className="flex items-center gap-4 mb-8">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--text-secondary)] opacity-30">Cronologia</h4>
                  <div className="h-px flex-1 bg-[var(--glass-border)]"></div>
                </div>

                <div className="space-y-4">
                  {!selectedClient.appointments || selectedClient.appointments.length === 0 ? (
                    <div className="py-20 text-center opacity-10">
                      <History size={40} className="mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)]">Sem registros</p>
                    </div>
                  ) : (
                    selectedClient.appointments
                      .sort((a: any, b: any) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())
                      .map((apt: any) => (
                        <div key={apt.id} className="p-8 bg-black/[0.01] border border-[var(--glass-border)] rounded-[40px] flex items-center justify-between group transition-all select-none">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-white border border-[var(--glass-border)] rounded-2xl flex flex-col items-center justify-center text-[var(--brand-color)] shadow-sm">
                              <span className="text-[8px] font-black uppercase">{new Date(apt.scheduled_at).toLocaleDateString('pt-BR', { month: 'short' })}</span>
                              <span className="text-xl font-black leading-none">{new Date(apt.scheduled_at).getDate()}</span>
                            </div>
                            <div>
                              <p className="text-sm font-black uppercase tracking-tight text-[var(--text-primary)]">{apt.serviceName || 'Procedimento'}</p>
                              <div className="flex items-center gap-3 mt-1 opacity-40">
                                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase">{apt.professionalName}</span>
                                <div className="w-1 h-1 bg-black rounded-full"></div>
                                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase">{apt.scheduled_at.split('T')[1].substring(0,5)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right flex flex-col items-end gap-2">
                            <p className="text-base font-black text-[var(--brand-color)]">R$ {apt.price || '0,00'}</p>
                            <Badge variant={apt.status === AppointmentStatus.ATENDIDO ? 'success' : 'outline'} className="text-[7px]">{apt.status}</Badge>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-14 animate-in zoom-in-95 duration-500">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-10 right-10 text-[var(--text-secondary)] hover:text-[var(--brand-color)] transition-all"><X size={32} /></button>
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-12 text-center text-[var(--text-primary)]">Cadastro de Paciente</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              const fd = new FormData(e.currentTarget);
              const { data: { user } } = await supabase.auth.getUser();
              if (user) {
                await supabase.from('leads').insert({ 
                  user_id: user.id, 
                  name: fd.get('name'), 
                  phone: '55' + phoneValue, 
                  qualification: LeadQualification.AGENDADO, 
                  ia: 'sim', 
                  created_at: new Date().toISOString() 
                });
                setShowCreateModal(false); fetchData();
              }
              setSubmitting(false);
            }} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase opacity-30 ml-2 tracking-widest text-[var(--text-primary)]">Nome Completo</label>
                <input name="name" required placeholder="Ex: Marcelo Rossi" className="custom-input" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase opacity-30 ml-2 tracking-widest text-[var(--text-primary)]">WhatsApp</label>
                <div className="flex custom-input !p-0 overflow-hidden">
                  <div className="px-5 bg-black/[0.02] flex items-center border-r border-black/5 text-sm font-black text-[var(--brand-color)] opacity-60">55</div>
                  <input required value={phoneValue} onChange={e => setPhoneValue(e.target.value.replace(/\D/g, ''))} placeholder="11994800080" className="flex-1 bg-transparent px-5 py-4 outline-none font-mono font-bold text-[var(--text-primary)]" />
                </div>
              </div>
              <div className="flex gap-4 pt-10">
                <Button variant="white" type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-6">CANCELAR</Button>
                <Button loading={submitting} type="submit" className="flex-1 py-6">EFETIVAR CADASTRO</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
