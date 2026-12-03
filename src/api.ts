import { API_URL } from './config';
import type { Cambios, RespActualizar, RespLeads, RespLogin } from './types';

export class ErrorApi extends Error {
  codigo?: string;
  constructor(mensaje: string, codigo?: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

async function llamar<T>(cuerpo: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi('Sin conexión. Revisa tu internet e intenta de nuevo.', 'red');
  }
  let data: any = null;
  try { data = await res.json(); } catch { /* respuesta vacía */ }
  if (!data || data.ok !== true) {
    throw new ErrorApi(data?.error || `El servidor respondió ${res.status}. Intenta de nuevo.`, data?.codigo);
  }
  return data as T;
}

export const api = {
  login: (telefono: string, pin: string) => llamar<RespLogin>({ accion: 'app_login', telefono, pin }),
  leads: (sesion: string) => llamar<RespLeads>({ accion: 'app_leads', sesion }),
  actualizar: (sesion: string, id: string, telefono: string, cambios: Cambios) =>
    llamar<RespActualizar>({ accion: 'app_actualizar', sesion, id, telefono, cambios }),
};
