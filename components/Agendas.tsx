
import React, { useState, useEffect } from 'react';
import { 
  Plus, Clock, User, Calendar as CalendarIcon, X, Trash2, 
  ChevronLeft, ChevronRight, Loader2, Briefcase, Sun, Utensils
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
    { id: 'seg', label: 'SEG' }, { id: 'ter', label: 'TER' }, { id: 'qua', label: 'QUA' },
    { id: 'qui', label: 'QUI' }, { id: 'sex', label: 'SEX' }, { id: 'sab', label: 'SAB' }, { id: 'dom', label: 'DOM' }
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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [selectedProfId]);

  const handleProfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData(e.currentTarget as HTMLFormElement);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const selectedDays = daysOfWeek.filter(d => fd.get(`day_${d.id}`) === 'on').map(d => d.id);
      const payload = {
        user_id: session.user.id,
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
      alert(err.message);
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
  const profNavItems = professionals.map(p => ({ id: p.id, label: p.name, icon: <User size={10} /> }));

  return (
    <div className="space-y-12 animate-in fade-in duration-1000">
      <div className="flex items-end justify-between border-b border-[var(--glass-border)] pb-8 stagger-item">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-tighter text-[var(--text-primary)] leading-none">Agendas</h1>
          <p className="text-[10px] font-bold text-[var(--text-secondary)] tracking-[0.4em] uppercase mt-3">Private Healthcare Management</p>
        </div>
        <Button onClick={() => setShowProfModal(true)} icon={<Plus size={16} />} className="rounded-xl px-6 py-3">Adicionar</Button>
      </div>

      {!loading || professionals.length > 0 ? (
        <>
          <div className="flex justify-center stagger-item">
            <TubelightNavbar items={profNavItems} activeId={selectedProfId || ''} onChange={setSelectedProfId} className="w-full max-w-2xl bg-black/[0.02] border border-[var(--glass-border)]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 bg-black/[0.01] border border-[var(--glass-border)] rounded-[32px] p-8 stagger-item">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black uppercase text-[var(--text-primary)]">{currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h3>
                <div className="flex gap-2">
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))} className="p-2 hover:bg-black/5 rounded-full"><ChevronLeft size={18}/></button>
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))} className="p-2 hover:bg-black/5 rounded-full"><ChevronRight size={18}/></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {['D','S','T','Q','Q','S','S'].map(w => <div key={w} className="text-center text-[10px] font-bold opacity-30 py-3">{w}</div>)}
                {days.map((d, i) => {
                  const dStr = d.date?.toISOString().split('T')[0];
                  const isSelected = selectedDate === dStr;
                  return (
                    <div 
                      key={i} 
                      onClick={() => d.date && setSelectedDate(dStr!)} 
                      className={`aspect-square flex flex-col items-center justify-center cursor-pointer rounded-2xl transition-all ${!d.day ? 'opacity-0' : 'hover:bg-black/5'} ${isSelected ? 'bg-[var(--brand-color)] text-white' : 'text-[var(--text-primary)] opacity-60'}`}
                    >
                      <span className="text-sm font-bold">{d.day}</span>
                      {dStr && appointments.some(a => a.scheduled_at.startsWith(dStr)) && !isSelected && <div className="w-1 h-1 bg-[var(--brand-color)] rounded-full mt-1" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest opacity-40 px-2">Cronograma</h4>
              <div className="space-y-3">
                {appointmentsOnSelectedDay.length === 0 ? (
                  <div className="p-12 border border-dashed border-[var(--glass-border)] rounded-3xl text-center opacity-20">
                    <p className="text-[10px] font-bold uppercase tracking-widest">Livre</p>
                  </div>
                ) : (
                  appointmentsOnSelectedDay.map((apt) => (
                    <div key={apt.id} className="p-5 bg-black/[0.02] border border-[var(--glass-border)] rounded-2xl flex items-center justify-between group hover:border-[var(--brand-color)]/20 transition-all select-none">
                      <div>
                        <p className="text-xl font-black text-[var(--brand-color)]">{apt.scheduled_at.split('T')[1].substring(0,5)}</p>
                        <p className="text-[11px] font-bold uppercase text-[var(--text-primary)] mt-1">{apt.patientName || apt.leads?.name}</p>
                      </div>
                      <Badge variant="outline" className="text-[8px] opacity-60">{apt.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="h-64 flex items-center justify-center"><Loader2 className="animate-spin text-[var(--brand-color)]" /></div>
      )}

      {/* NEW MEMBER MODAL REDESIGN - ULTRA MINIMALIST */}
      {showProfModal && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid animate-in zoom-in-95 duration-500 max-w-[500px] border-none">
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-[var(--text-primary)]">Novo Membro</h3>
                  <p className="text-[9px] font-bold uppercase tracking-[0.3em] opacity-30 mt-1">Configuração de Profissional</p>
                </div>
                <button onClick={() => setShowProfModal(false)} className="p-2 hover:bg-black/5 rounded-full transition-all"><X size={20}/></button>
              </div>

              <form onSubmit={handleProfSubmit} className="space-y-6">
                <div className="space-y-4">
                  <input name="name" required placeholder="NOME COMPLETO" className="custom-input w-full uppercase" />
                  <input name="specialty" required placeholder="ESPECIALIDADE / CARGO" className="custom-input w-full uppercase" />
                </div>

                <div className="space-y-3 pt-4">
                  <label className="text-[9px] font-black uppercase tracking-widest opacity-30 ml-1">DIAS DE ATENDIMENTO</label>
                  <div className="flex gap-1">
                    {daysOfWeek.map(d => (
                      <label key={d.id} className="flex-1 cursor-pointer">
                        <input type="checkbox" name={`day_${d.id}`} className="hidden peer" defaultChecked={d.id !== 'dom'} />
                        <div className="w-full py-3 text-center rounded-xl border border-[var(--glass-border)] text-[9px] font-black peer-checked:bg-[var(--brand-color)] peer-checked:text-white peer-checked:border-transparent transition-all opacity-40 peer-checked:opacity-100">
                          {d.label}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest opacity-30 ml-1">JORNADA</label>
                    <div className="flex gap-2">
                      <input type="time" name="start_time" defaultValue="08:00" className="custom-input !py-2.5 flex-1 text-center" />
                      <input type="time" name="end_time" defaultValue="18:00" className="custom-input !py-2.5 flex-1 text-center" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest opacity-30 ml-1">INTERVALO</label>
                    <div className="flex gap-2">
                      <input type="time" name="lunch_start" defaultValue="12:00" className="custom-input !py-2.5 flex-1 text-center" />
                      <input type="time" name="lunch_end" defaultValue="13:00" className="custom-input !py-2.5 flex-1 text-center" />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-8">
                  <Button variant="white" type="button" onClick={() => setShowProfModal(false)} className="flex-1 rounded-2xl py-5">DESCARTAR</Button>
                  <Button loading={submitting} type="submit" className="flex-1 rounded-2xl py-5">EFETIVAR</Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agendas;
