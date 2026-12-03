export interface Vendedor {
  nombre: string;
  telefono: string;
  activo: boolean;
  link_crm: string;
}

export interface Lead {
  id: string;
  nombre: string;
  telefono: string;
  correo: string;
  origen: string;
  tipo: 'Meta' | 'WhatsApp Forms';
  estado: string;
  probabilidad: string;
  llegada: string;            // 'yyyy-MM-ddTHH:mm:ss' hora de CDMX
  atendido: boolean;
  atendido_en: string;
  tiempo_atendido: string;
  minutos_sin_atender: number | null;
  comentarios: string;
  status: string;
  seguimiento_1: string;
  seguimiento_2: string;
  respuestas: string;
  enviado_meta: string[];
  error_meta: boolean;
}

export interface Cambios {
  atendido?: boolean;
  status?: string;
  comentarios?: string;
  seguimiento_1?: string;
  seguimiento_2?: string;
}

export interface Sesion {
  sesion: string;
  vendedor: Vendedor;
  opciones_status: string[];
}

export interface RespLogin extends Sesion { ok: true }
export interface RespLeads {
  ok: true;
  vendedor: Vendedor;
  opciones_status: string[];
  generado_en: string;
  total: number;
  leads: Lead[];
}
export interface RespActualizar {
  ok: true;
  cambios: string[];
  meta: { estado: string; eventos: number; mensaje: string } | null;
  lead: Lead;
}
