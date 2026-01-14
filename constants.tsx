
import React from 'react';
import { 
  Users, 
  Calendar, 
  LayoutDashboard,
  ClipboardList,
  Stethoscope,
  PieChart,
  UserCircle,
  Bot
} from 'lucide-react';

export const COLORS = {
  primary: '#0F172A',
  accent: '#3B82F6',
  cyan: '#06B6D4',
  purple: '#9333EA',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F97316',
  attention: '#FBBF24',
};

export const NAVIGATION_ITEMS = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: 'dashboard' },
  { label: 'Agendas', icon: <Calendar size={20} />, path: 'agendas' },
  { label: 'CRM / Kanban', icon: <ClipboardList size={20} />, path: 'crm' },
  { label: 'Clientes', icon: <UserCircle size={20} />, path: 'clients' },
  { label: 'Serviços', icon: <Stethoscope size={20} />, path: 'services' },
  { label: 'Agente de IA', icon: <Bot size={20} />, path: 'ai-agent' },
  { label: 'Relatórios', icon: <PieChart size={20} />, path: 'analytics' },
];

export const MOCK_SERVICES = [
  { id: '1', name: 'Limpeza Dental', duration: 45, price: 150, category: 'Preventivo' },
  { id: '2', name: 'Clareamento a Laser', duration: 60, price: 1200, category: 'Estético' },
  { id: '3', name: 'Implante Dentário', duration: 120, price: 3500, category: 'Cirúrgico' },
];
