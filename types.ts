
export enum LeadQualification {
  ENTROU_EM_CONTATO = 'entrou_em_contato',
  RESPONDENDO_DUVIDAS = 'respondendo_duvidas',
  REPASSANDO_DISPONIBILIDADE = 'repassando_disponibilidade',
  AGENDADO = 'fez_agendamento',
  REPASSADO_ATENDIMENTO_HUMANO = 'repassado_atendimento_humano'
}

export enum AppointmentStatus {
  PENDENTE = 'pendente',
  CONFIRMADO = 'confirmado',
  RISCO = 'risco',
  CANCELADO = 'cancelado',
  ATENDIDO = 'atendido'
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  last_interaction: string;
  qualification: LeadQualification;
  appointments_count: number;
  tags: string[];
  notes?: string;
  created_at: string;
  ia?: 'sim' | 'não';
}

export interface Professional {
  id: string;
  name: string;
  specialty: string;
  start_time: string;
  end_time: string;
  lunch_start: string;
  lunch_end: string;
  work_days: number[]; // 0-6
  interval_min: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  image_url: string;
  professional_id: string;
  is_available: boolean;
  category: 'Preventivo' | 'Restaurador' | 'Estético' | 'Cirúrgico';
}

export interface Appointment {
  id: string;
  lead_id: string;
  professional_id: string;
  service_id: string;
  scheduled_at: string;
  status: AppointmentStatus;
  no_show_risk: boolean;
  notes?: string;
  phoneNumber?: string;
  patientName?: string;
  professionalName?: string;
  serviceName?: string;
  price?: number;
}
