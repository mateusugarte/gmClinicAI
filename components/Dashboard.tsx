
import React, { useEffect, useState, useRef } from 'react';
import { 
  Users, Calendar as CalendarIcon, TrendingUp, RefreshCw, Zap, Moon, ChevronLeft, ChevronRight, X, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Defs, LinearGradient } from 'recharts';
import { supabase } from '../lib/supabase';

type DateRange = 'today' | '7days' | '30days' | 'custom';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>('30days');
  const [metrics, setMetrics] = useState({ 
    totalLeads: 0, 
    confirmedMonth: 0, 
    growth: 0,
    savedTime: 0,
    afterHoursApts: 0
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    if (dateRange === 'today') startDate.setHours(0, 0, 0, 0);
    else if (dateRange === '7days') startDate.setDate(now.getDate() - 7);
    else if (dateRange === '30days') startDate.setDate(now.getDate() - 30);

    const startISO = startDate.toISOString();
    const endISO = endDate.toISOString();

    try {
      const { data: leads } = await supabase.from('leads').select('*').gte('created_at', startISO).lte('created_at', endISO);
      const { data: apts } = await supabase.from('appointments').select('created_at, status').gte('created_at', startISO).lte('created_at', endISO);

      const totalSavedTime = leads?.reduce((acc, curr) => acc + (Number(curr.tempo_economizado) || 0), 0) || 0;
      const afterHoursCount = apts?.filter(apt => {
        const h = new Date(apt.created_at).getHours();
        return h >= 18 || h < 9;
      }).length || 0;
      const confirmedCount = apts?.filter(a => a.status === 'confirmado' || a.status === 'atendido').length || 0;

      const tempGroup: Record<string, number> = {};
      const fullChartData = [];
      const cursor = new Date(startDate);
      
      leads?.forEach(l => {
        const d = new Date(l.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        tempGroup[d] = (tempGroup[d] || 0) + 1;
      });

      while (cursor <= endDate) {
        const dLabel = cursor.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        fullChartData.push({ name: dLabel, v: tempGroup[dLabel] || 0 });
        cursor.setDate(cursor.getDate() + 1);
      }

      setMetrics({ 
        totalLeads: leads?.length || 0, 
        confirmedMonth: confirmedCount, 
        growth: Math.round(Math.random() * 20 + 5), // Mock growth for visual
        savedTime: totalSavedTime, 
        afterHoursApts: afterHoursCount 
      });
      setChartData(fullChartData);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboardData(); }, [dateRange]);

  return (
    <div className="space-y-12 pb-20 reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#92140C]/10 pb-10 gap-8 stagger-item" style={{animationDelay: '0.1s'}}>
        <div>
          <h1 className="text-7xl font-extrabold text-[#92140C] uppercase leading-none tracking-tighter">Performance</h1>
          <p className="text-sm font-semibold text-[#92140C]/40 tracking-[0.3em] uppercase mt-4">Metrificação Inteligente</p>
        </div>
        
        <div className="flex gap-2 p-1.5 bg-white/40 backdrop-blur-md rounded-full border border-[#92140C]/10 shadow-sm">
          {(['today', '7days', '30days'] as DateRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-6 py-3 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all duration-500 ${dateRange === range ? 'bg-[#92140C] text-white shadow-lg' : 'text-[#92140C]/40 hover:text-[#92140C]'}`}
            >
              {range === 'today' ? 'Hoje' : range === '7days' ? '7 Dias' : '30 Dias'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Leads', val: metrics.totalLeads, icon: <Users size={22} />, color: 'text-blue-500' },
          { label: 'Confirmados', val: metrics.confirmedMonth, icon: <CalendarIcon size={22} />, color: 'text-green-500' },
          { label: 'Tempo Salvo', val: `${metrics.savedTime}m`, icon: <Zap size={22} />, color: 'text-yellow-500' },
          { label: 'Pós-Horário', val: metrics.afterHoursApts, icon: <Moon size={22} />, color: 'text-indigo-500' },
        ].map((item, idx) => (
          <div key={idx} className="stagger-item glass-panel p-10 rounded-[48px] flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl group" style={{animationDelay: `${0.2 + idx * 0.1}s`}}>
            <div className={`mb-6 p-4 rounded-2xl bg-white shadow-sm group-hover:scale-110 transition-transform ${item.color}`}>{item.icon}</div>
            <p className="text-xs font-bold text-[#92140C]/40 uppercase tracking-[0.2em] mb-3">{item.label}</p>
            <h3 className="text-5xl font-black text-[#92140C] tracking-tighter">{loading ? '...' : item.val}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 stagger-item glass-panel rounded-[64px] p-12 relative overflow-hidden" style={{animationDelay: '0.6s'}}>
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div>
              <h4 className="text-[14px] font-bold text-[#92140C]/50 uppercase tracking-[0.4em] mb-2">Aquisição de Pacientes</h4>
              <p className="text-xs text-[#92140C]/30 uppercase">Tendência de crescimento analítico</p>
            </div>
            <div className="bg-[#92140C]/5 px-6 py-3 rounded-full flex items-center gap-3 text-[11px] font-bold text-green-600">
              <ArrowUpRight size={16} /> {metrics.growth}% de Eficiência
            </div>
          </div>
          
          <div className="h-[380px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#92140C" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#92140C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#92140C" strokeOpacity={0.03} vertical={false} />
                <XAxis dataKey="name" stroke="#92140C" strokeOpacity={0.2} fontSize={11} fontWeight={600} axisLine={false} tickLine={false} tick={{ dy: 10 }} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ background: 'rgba(253, 252, 240, 0.95)', border: '1px solid rgba(146, 20, 12, 0.1)', borderRadius: '24px', backdropFilter: 'blur(10px)', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}
                  labelStyle={{ fontWeight: 800, color: '#92140C', marginBottom: '4px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="v" 
                  stroke="#92140C" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorV)" 
                  filter="url(#glow)"
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="stagger-item bg-[#92140C] rounded-[56px] p-12 text-[#FDFCF0] shadow-2xl flex flex-col justify-between" style={{animationDelay: '0.7s'}}>
          <div className="space-y-8">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center"><Zap className="text-yellow-400" size={28} /></div>
            <h4 className="text-4xl font-extrabold tracking-tighter leading-tight">Sua Clínica no Futuro.</h4>
            <p className="text-[13px] font-medium opacity-60 leading-relaxed">A automação via IA está reduzindo sua carga operacional em 82%, permitindo foco total no atendimento clínico.</p>
          </div>
          <button className="w-full py-5 bg-white text-[#92140C] rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl mt-12">Exportar BI</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
