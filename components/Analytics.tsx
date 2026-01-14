
import React from 'react';
import { Construction, BellRing } from 'lucide-react';

const Analytics: React.FC = () => {
  return (
    <div className="h-[80vh] flex items-center justify-center">
      <div className="text-center max-w-lg p-8 bg-[#1E293B] border border-white/5 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
        
        <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Construction size={40} className="text-blue-400" />
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-4">Análises e Relatórios em Construção</h2>
        <p className="text-gray-400 mb-8">
          Estamos preparando uma central de BI completa com inteligência preditiva para sua clínica. Em breve disponível.
        </p>
        
        <div className="space-y-4">
          <button className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:scale-105 transition-all flex items-center justify-center gap-2">
            <BellRing size={20} /> Notificar-me quando disponível
          </button>
          <p className="text-xs text-gray-500 italic">Previsão de lançamento: 2º Trimestre 2024</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
