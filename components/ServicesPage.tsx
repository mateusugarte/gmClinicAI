
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Button from './ui/Button';
import Badge from './ui/Badge';

const ServicesPage: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    const { data: servs } = await supabase.from('services').select('*').order('name');
    const { data: profs } = await supabase.from('professionals').select('*').order('name');
    if (servs) setServices(servs);
    if (profs) setProfessionals(profs);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[var(--glass-border)] pb-8 gap-6">
        <div>
          <h1 className="text-6xl font-black uppercase tracking-tighter leading-none">Serviços</h1>
          <p className="text-[10px] font-bold text-[var(--text-secondary)] tracking-[0.4em] uppercase mt-4">Catálogo de Atendimentos</p>
        </div>
        <Button onClick={() => { setEditingService(null); setShowModal(true); }} size="lg" icon={<Plus size={20} />}>Novo Serviço</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => (
          <div key={service.id} className="bg-[var(--card-bg)] border border-[var(--glass-border)] rounded-[56px] p-10 space-y-8 relative overflow-hidden hover:shadow-2xl transition-all">
            <Badge variant="outline">{service.category}</Badge>
            <h3 className="text-3xl font-black uppercase tracking-tighter">{service.name}</h3>
            <div className="flex justify-between items-center pt-8 border-t border-[var(--glass-border)]">
              <div>
                <p className="text-[9px] font-black opacity-30 uppercase">Duração</p>
                <p className="text-xl font-black">{service.duration}m</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black opacity-30 uppercase">Investimento</p>
                <p className="text-xl font-black">R$ {service.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-backdrop-super animate-in fade-in duration-500">
          <div className="modal-card-solid p-14 animate-in zoom-in-95 duration-500">
            <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-[var(--text-secondary)] hover:text-[var(--brand-color)]"><X size={32} /></button>
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-12 text-center">Procedimento</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              const fd = new FormData(e.currentTarget);
              const { data: { user } } = await supabase.auth.getUser();
              if (user) {
                const payload = { user_id: user.id, name: fd.get('name'), category: fd.get('category'), duration: parseInt(fd.get('duration') as string), price: parseFloat(fd.get('price') as string), is_available: true };
                await supabase.from('services').insert(payload);
                setShowModal(false); fetchData();
              }
              setSubmitting(false);
            }} className="space-y-6">
              <input name="name" required placeholder="Nome do Serviço" className="custom-input" />
              <div className="grid grid-cols-2 gap-6">
                <select name="category" className="custom-input">
                  <option value="Preventivo">Preventivo</option>
                  <option value="Estético">Estético</option>
                  <option value="Cirúrgico">Cirúrgico</option>
                </select>
                <input name="duration" type="number" placeholder="Duração (min)" className="custom-input" />
              </div>
              <input name="price" type="number" step="0.01" placeholder="Preço (R$)" className="custom-input" />
              <div className="flex gap-4 pt-8">
                <Button variant="white" type="button" onClick={() => setShowModal(false)} className="flex-1 py-6">FECHAR</Button>
                <Button loading={submitting} type="submit" className="flex-1 py-6">SALVAR</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesPage;
