import { Preferences } from '@capacitor/preferences';
import type { Lead, Sesion } from './types';

const K_SESION = 'ev_sesion';
const K_LEADS = 'ev_leads';

async function leer<T>(k: string): Promise<T | null> {
  try {
    const { value } = await Preferences.get({ key: k });
    return value ? (JSON.parse(value) as T) : null;
  } catch { return null; }
}
async function escribir(k: string, v: unknown) {
  try { await Preferences.set({ key: k, value: JSON.stringify(v) }); } catch { /* sin almacenamiento */ }
}

export const almacen = {
  sesion: () => leer<Sesion>(K_SESION),
  guardarSesion: (s: Sesion) => escribir(K_SESION, s),
  leads: () => leer<{ leads: Lead[]; generado_en: string }>(K_LEADS),
  guardarLeads: (leads: Lead[], generado_en: string) => escribir(K_LEADS, { leads, generado_en }),
  async salir() {
    try { await Preferences.remove({ key: K_SESION }); await Preferences.remove({ key: K_LEADS }); } catch { /* nada */ }
  },
};
