
import React, { useState, useEffect } from 'react';
import { 
  Plus, Clock, User, Calendar as CalendarIcon, X, Edit2, Trash2, 
  ChevronLeft, ChevronRight, CheckCircle, FileText, Loader2,
  Smartphone, Briefcase, Sun, Utensils
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { AppointmentStatus, LeadQualification } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';
import TubelightNavbar from './ui/TubelightNavbar';

const Agendas: React.FC = () => {
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [selectedProfId, setSelectedProfId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [showProfModal, setShowProfModal] = useState(false);
  const [showAptModal, setShowAptModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<any>(null);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [aptPhone, setAptPhone] = useState('');
  const [isNewLead, setIsNewLead] = useState(false);
  const [isCustomService, setIsCustomService] = useState(false);

  const daysOfWeek = [
    { id: 'seg', label: 'Seg' }, { id: 'ter', label: 'Ter' }, { id: 'qua', label: 'Qua' },
    { id: 'qui', label: 'Qui' }, { id: 'sex', label: 'Sex' }, { id: 'sab', label: 'Sáb' }, { id: 'dom', label: 'Dom' }
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: profs } = await supabase.from('professionals').select('*').order('name');
      const { data: allServices } = await supabase.from('services').select('*').order('name');
      const { data: allLeads } = await supabase.from('leads').select('*').order('name');
      
      if (profs) {
        setProfessionals(profs);
        if (!selectedProfId && profs.length > 0) setSelectedProfId(profs[0].id);
      }
      if (allServices) setServices(allServices);
      if (allLeads) setLeads(allLeads);
      
      if (selectedProfId) {
        const { data: apts } = await supabase.from('appointments').select('*, leads(*), services(*)').eq('professional_id', selectedProfId);
        if (apts) setAppointments(apts);
      }
    } catch (err) {
      console.error("Erro ao carregar dados da agenda:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [selectedProfId]);

  const handleDeleteClientFromApt = async (leadId: string) => {
    if (!confirm('Deseja excluir este paciente e todos os seus registros do sistema?')) return;
    setSubmitting(true);
    try {
      await supabase.from('appointments').delete().eq('lead_id', leadId);
      const { error } = await supabase.from('leads').delete().eq('id', leadId);
      if (error) throw error;
      setShowDetailModal(false);
      fetchData();
    } catch (err: any) {
      alert('Erro ao excluir: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData(e.currentTarget as HTMLFormElement);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) throw new Error("Sessão inválida ou expirada");

      const selectedDays = daysOfWeek
        .filter(d => fd.get(`day_${d.id}`) === 'on')
        .map(d => d.id);

      const payload = {
        user_id: user.id,
        name: fd.get('name'),
        specialty: fd.get('specialty'),
        work_days: selectedDays,
        start_time: fd.get('start_time'),
        end_time: fd.get('end_time'),
        lunch_start: fd.get('lunch_start'),
        lunch_end: fd.get('lunch_end')
      };

      const { error } = await supabase.from('professionals').insert(payload);
      if (error) throw error;

      setShowProfModal(false);
      fetchData();
    } catch (err: any) {
      console.error("Erro Profissional:", err);
      alert("Erro ao cadastrar profissional: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData(e.currentTarget as HTMLFormElement);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) throw new Error("Você precisa estar logado para realizar agendamentos.");

      let leadId = fd.get('lead_id');
      let patientName = '';
      let phoneNumber = '';
      const fullPhone = '55' + aptPhone;

      if (isNewLead || !leadId) {
        patientName = fd.get('new_lead_name') as string;
        phoneNumber = fullPhone;
        const { data: newLead, error: leadError } = await supabase.from('leads').insert({
          user_id: user.id,
          name: patientName,
          phone: phoneNumber,
          qualification: LeadQualification.AGENDADO,
          ia: 'sim'
        }).select().single();
        if (leadError) throw leadError;
        leadId = newLead.id;
      } else {
        const existingLead = leads.find(l => l.id === leadId);
        patientName = existingLead?.name || '';
        phoneNumber = existingLead?.phone || '';
      }

      const professionalId = fd.get('professional_id') || selectedProfId;
      const professional = professionals.find(p => p.id === professionalId);
      const professionalName = professional?.name || '';

      let serviceId = fd.get('service_id');
      let serviceName = '';
      let price = 0;

      if (isCustomService) {
        serviceName = fd.get('custom_service_name') as string;
        serviceId = null;
        price = 0;
      } else {
        const selectedService = services.find(s => s.id === serviceId);
        serviceName = selectedService?.name || '';
        price = selectedService?.price || 0;
      }

      const scheduledAt = `${fd.get('date')}T${fd.get('time')}:00`;

      const payload = {
        user_id: user.id,
        lead_id: leadId,
        professional_id: professionalId,
        service_id: serviceId,
        scheduled_at: scheduledAt,
        status: AppointmentStatus.PENDENTE,
        phoneNumber: phoneNumber,
        patientName: patientName,
        professionalName: professionalName,
        serviceName: serviceName,
        price: price,
        notes: fd.get('notes')
      };

      const { error: aptError } = await supabase.from('appointments').insert(payload);
      if (aptError) throw new Error(aptError.message);

      setShowAptModal(false);
      fetchData();
    } catch (err: any) {
      alert("Falha ao registrar agendamento: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const daysInMonth = (date: Date) => {
    const year = date.getFullYear(), month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay(), totalDays = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push({ day: null, date: null });
    for (let i = 1; i <= totalDays; i++) days.push({ day: i, date: new Date(year, month, i) });
    return days;
  };

  const days = daysInMonth(currentMonth);
  const appointmentsOnSelectedDay = appointments.filter(a => a.scheduled_at.startsWith(selectedDate));
  const profNavItems = professionals.map(p => ({ id: p.id, label: p.name, icon: <User size={12} /> }));

  return (
    <div className="space-y-10 reveal">
      <div className="flex items-end justify-between border-b border-[var(--glass-border)] pb-8 stagger-item">
        <div>
          <h1 className="text-6xl font-black text-[var(--text-primary)] uppercase leading-none tracking-tighter">Agendas</h1>
          <p className="text-sm font-semibold text-[var(--text-secondary)] tracking-[0.3em] uppercase mt-4">Gestão de Equipe e Horários</p>
        </div>
        <Button onClick={() => setShowProfModal(true)} icon={<Plus size={18} />}>Adicionar Membro</Button>
      </div>

      {loading && professionals.length === 0 ? (
        <div className="h-64 flex items-center justify-center"><Loader2 className="animate-spin text-[var(--brand-color)]" size={40} /></div>
      ) : (
        <>
          <div className="flex justify-center stagger-item" style={{animationDelay: '0.2s'}}>
            <TubelightNavbar items={profNavItems} activeId={selectedProfId || ''} onChange={setSelectedProfId} className="w-full max-w-3xl glass-panel border-none" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 glass-panel rounded-[56px] p-10 stagger-item" style={{animationDelay: '0.3s'}}>
              <div className="flex items-center justify-between mb-10 px-4">
                <h3 className="text-2xl font-black uppercase tracking-tight text-[var(--text-primary)]">
                  {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex gap-4">
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))} className="p-3 glass-panel rounded-full text-[var(--brand-color)] hover:scale-110 transition-transform"><ChevronLeft size={20} /></button>
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))} className="p-3 glass-panel rounded-full text-[var(--brand-color)] hover:scale-110 transition-transform"><ChevronRight size={20} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {['D','S','T','Q','Q','S','S'].map(w => <div key={w} className="text-center text-[11px] font-black opacity-30 py-4 uppercase text-[var(--brand-color)]">{w}</div>)}
                {days.map((d, i) => {
                  const dStr = d.date?.toISOString().split('T')[0];
                  const isSelected = selectedDate === dStr;
                  return (
                    <div 
                      key={i} 
                      onClick={() => d.date && setSelectedDate(dStr!)} 
                      className={`aspect-square relative flex flex-col items-center justify-center cursor-pointer transition-all duration-500 rounded-[24px] ${!d.day ? 'opacity-0' : 'hover:bg-[var(--brand-color)]/5'} ${isSelected ? 'bg-[var(--brand-color)] text-white shadow-xl scale-95' : 'text-[var(--text-secondary)] font-semibold'}`}
                    >
                      <span className="text-base">{d.day}</span>
                      {dStr && appointments.some(a => a.scheduled_at.startsWith(dStr)) && !isSelected && <div className="absolute bottom-3 w-1.5 h-1.5 bg-[var(--brand-color)] rounded-full" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6 stagger-item" style={{animationDelay: '0.4s'}}>
              <div className="flex items-center justify-between px-4">
                <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-[0.4em]">Compromissos do Dia</h4>
                <Button variant="ghost" size="sm" onClick={() => { setIsNewLead(false); setAptPhone(''); setShowAptModal(true); }} icon={<Plus size={14} />}>Novo</Button>
              </div>
              <div className="space-y-4">
                {appointmentsOnSelectedDay.length === 0 ? (
                  <div className="p-20 glass-panel rounded-[48px] text-center opacity-20 flex flex-col items-center">
                    <Clock size={48} className="mb-4 text-[var(--text-primary)]" />
                    <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">Disponível</p>
                  </div>
                ) : (
                  appointmentsOnSelectedDay.map((apt) => (
                    <div 
                      key={apt.id} 
                      onClick={() => { setSelectedApt(apt); setShowDetailModal(true); }} 
                      className="p-8 bg-[var(--card-bg)] border border-[var(--glass-border)] rounded-[40px] hover:shadow-2xl hover:-translate-x-1 transition-all cursor-pointer group flex items-center justify-between border-l-8 border-l-[var(--brand-color)]/20"
                    >
                      <div>
                        <p className="text-3xl font-black text-[var(--brand-color)] tracking-tighter mb-2">{apt.scheduled_at.split('T')[1].substring(0,5)}</p>
                        <p className="text-sm font-bold uppercase tracking-tight text-[var(--text-primary)]">{apt.leads?.name || apt.patientName}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase font-bold">{apt.services?.name || apt.serviceName || 'Procedimento Avulso'}</p>
                      </div>
                      <Badge variant={apt.status === AppointmentStatus.ATENDIDO ? 'success' : 'outline'}>{apt.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {showDetailModal && selectedApt && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-12 animate-in zoom-in-95 duration-500">
            <button onClick={() => setShowDetailModal(false)} className="absolute top-8 right-8 text-[var(--text-secondary)] hover:text-[var(--brand-color)]"><X size={28} /></button>
            <h3 className="text-2xl font-black uppercase tracking-tighter mb-8 text-[var(--text-primary)]">Detalhes do Agendamento</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-start border-b border-[var(--glass-border)] pb-6">
                <div>
                  <p className="text-[9px] font-black uppercase opacity-40 text-[var(--text-primary)]">Paciente</p>
                  <p className="text-2xl font-black text-[var(--brand-color)]">{selectedApt.patientName || selectedApt.leads?.name}</p>
                  <p className="text-xs font-bold text-[var(--text-secondary)] mt-1">{selectedApt.phoneNumber || selectedApt.leads?.phone}</p>
                </div>
                <Badge variant={selectedApt.status === AppointmentStatus.ATENDIDO ? 'success' : 'outline'}>{selectedApt.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-[9px] font-black uppercase opacity-40 text-[var(--text-primary)]">Serviço</p>
                  <p className="text-lg font-black text-[var(--text-primary)]">{selectedApt.serviceName || selectedApt.services?.name || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black uppercase opacity-40 text-[var(--text-primary)]">Profissional</p>
                  <p className="text-lg font-black text-[var(--text-primary)]">{selectedApt.professionalName || 'Não informado'}</p>
                </div>
              </div>
              <div className="pt-8 border-t border-[var(--glass-border)] flex gap-4">
                 <Button 
                  variant="danger" 
                  className="flex-1"
                  onClick={() => handleDeleteClientFromApt(selectedApt.lead_id)}
                  icon={<Trash2 size={16} />}
                 >
                   Excluir Paciente
                 </Button>
                 <Button 
                  variant="white" 
                  className="flex-1"
                  onClick={() => setShowDetailModal(false)}
                 >
                   Fechar
                 </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showProfModal && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-12 animate-in zoom-in-95 duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide text-[var(--text-primary)]">
            <button onClick={() => setShowProfModal(false)} className="absolute top-8 right-8 text-[var(--text-secondary)] hover:text-[var(--brand-color)] transition-colors"><X size={28} /></button>
            <div className="text-center mb-10">
              <h3 className="text-3xl font-black uppercase tracking-tighter flex items-center justify-center gap-3">
                <Briefcase size={32} className="text-[var(--brand-color)]" /> Novo Membro
              </h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.4em] mt-2">Cadastro de Profissional e Jornada</p>
            </div>
            <form onSubmit={handleProfSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-2 opacity-50">Nome Completo</label>
                  <input name="name" required placeholder="Ex: Dr. Marcelo Rossi" className="custom-input" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-2 opacity-50">Especialidade / Cargo</label>
                  <input name="specialty" required placeholder="Ex: Implantodontista" className="custom-input" />
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50 flex items-center gap-2"><CalendarIcon size={12} /> Dias de Atendimento</label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(d => (
                    <label key={d.id} className="flex-1 min-w-[75px] cursor-pointer">
                      <input type="checkbox" name={`day_${d.id}`} className="hidden peer" defaultChecked={d.id !== 'dom'} />
                      <div className="w-full py-4 text-center rounded-2xl border border-[var(--glass-border)] text-[10px] font-black uppercase tracking-tight peer-checked:bg-[var(--brand-color)] peer-checked:text-white transition-all bg-[var(--input-bg)] text-[var(--text-primary)] hover:bg-[var(--brand-color)]/5">{d.label}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 bg-[var(--brand-color)]/[0.02] rounded-[40px] border border-[var(--glass-border)] space-y-6">
                  <div className="flex items-center gap-2 text-[var(--brand-color)]/60"><Sun size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Jornada</span></div>
                  <div className="flex gap-4">
                    <input type="time" name="start_time" defaultValue="08:00" className="custom-input !p-3 text-center" />
                    <input type="time" name="end_time" defaultValue="18:00" className="custom-input !p-3 text-center" />
                  </div>
                </div>
                <div className="p-8 bg-[var(--brand-color)]/[0.02] rounded-[40px] border border-[var(--glass-border)] space-y-6">
                  <div className="flex items-center gap-2 text-[var(--brand-color)]/60"><Utensils size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Intervalo</span></div>
                  <div className="flex gap-4">
                    <input type="time" name="lunch_start" defaultValue="12:00" className="custom-input !p-3 text-center" />
                    <input type="time" name="lunch_end" defaultValue="13:00" className="custom-input !p-3 text-center" />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <Button variant="white" type="button" onClick={() => setShowProfModal(false)} className="flex-1 py-6">CANCELAR</Button>
                <Button loading={submitting} type="submit" className="flex-1 py-6">EFETIVAR CADASTRO</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAptModal && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-12 animate-in zoom-in-95 duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide text-[var(--text-primary)]">
            <button onClick={() => setShowAptModal(false)} className="absolute top-8 right-8 text-[var(--text-secondary)] hover:text-[var(--brand-color)] transition-colors"><X size={28} /></button>
            <div className="text-center mb-10">
              <h3 className="text-3xl font-black uppercase tracking-tighter">Protocolo de Agendamento</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.4em] mt-2">Reserva Técnica de Horário</p>
            </div>
            <form onSubmit={handleAptSubmit} className="space-y-8">
              <div className="flex p-1.5 bg-[var(--brand-color)]/5 rounded-3xl mb-4">
                <button type="button" onClick={() => setIsNewLead(false)} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all ${!isNewLead ? 'bg-[var(--brand-color)] text-white shadow-xl' : 'text-[var(--text-secondary)] hover:text-[var(--brand-color)]'}`}>Paciente Base</button>
                <button type="button" onClick={() => setIsNewLead(true)} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all ${isNewLead ? 'bg-[var(--brand-color)] text-white shadow-xl' : 'text-[var(--text-secondary)] hover:text-[var(--brand-color)]'}`}>Novo Paciente</button>
              </div>
              {!isNewLead ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Selecionar Paciente</label>
                  <select name="lead_id" required className="custom-input">
                    <option value="">Buscar na lista...</option>
                    {leads.map(lead => <option key={lead.id} value={lead.id}>{lead.name}</option>)}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Nome do Paciente</label>
                    <input name="new_lead_name" required placeholder="Nome Completo" className="custom-input" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">WhatsApp</label>
                    <div className="flex custom-input !p-0 overflow-hidden">
                      <div className="px-5 bg-black/5 flex items-center border-r border-black/5 text-sm font-black text-[var(--brand-color)]">55</div>
                      <input required value={aptPhone} onChange={e => setAptPhone(e.target.value.replace(/\D/g, ''))} placeholder="11994800080" className="flex-1 bg-transparent px-5 py-4 outline-none font-mono font-bold" />
                    </div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Profissional Responsável</label>
                  <select name="professional_id" defaultValue={selectedProfId || ''} className="custom-input">
                    {professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-2 opacity-50">Procedimento</label>
                    <button type="button" onClick={() => setIsCustomService(!isCustomService)} className="text-[8px] font-black uppercase text-[var(--brand-color)]">Alterar</button>
                  </div>
                  {isCustomService ? (
                    <input name="custom_service_name" required placeholder="Nome do procedimento..." className="custom-input" />
                  ) : (
                    <select name="service_id" required className="custom-input">
                      <option value="">Selecione o serviço...</option>
                      {services.map(service => <option key={service.id} value={service.id}>{service.name}</option>)}
                    </select>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Data</label>
                  <input type="date" name="date" required defaultValue={selectedDate} className="custom-input" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Horário</label>
                  <input type="time" name="time" required defaultValue="09:00" className="custom-input" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest ml-3 opacity-50">Observações</label>
                <textarea name="notes" placeholder="Detalhes importantes..." className="custom-input min-h-[100px] resize-none"></textarea>
              </div>
              <div className="flex gap-4 pt-4">
                <Button variant="white" type="button" onClick={() => setShowAptModal(false)} className="flex-1 py-6">VOLTAR</Button>
                <Button loading={submitting} type="submit" className="flex-1 py-6">CONFIRMAR RESERVA</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agendas;
