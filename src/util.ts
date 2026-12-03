import type { Lead } from './types';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Las fechas llegan en hora de CDMX como 'yyyy-MM-ddTHH:mm:ss': se leen tal cual, sin zona.
function partes(f: string) {
  const m = f.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: m[5] } : null;
}

function hoyCdmx() {
  const s = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [y, mo, d] = s.split('-').map(Number);
  return { y, mo, d };
}

function hora12(h: number, mi: string) {
  const ampm = h >= 12 ? 'p.m.' : 'a.m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mi} ${ampm}`;
}

export function fechaCorta(f: string): string {
  const p = partes(f);
  if (!p) return '';
  const hoy = hoyCdmx();
  const esHoy = p.y === hoy.y && p.mo === hoy.mo && p.d === hoy.d;
  const ayer = new Date(Date.UTC(hoy.y, hoy.mo - 1, hoy.d - 1));
  const esAyer = p.y === ayer.getUTCFullYear() && p.mo === ayer.getUTCMonth() + 1 && p.d === ayer.getUTCDate();
  if (esHoy) return hora12(p.h, p.mi);
  if (esAyer) return 'Ayer';
  return `${p.d} ${MESES[p.mo - 1]}${p.y !== hoy.y ? ' ' + p.y : ''}`;
}

export function fechaLarga(f: string): string {
  const p = partes(f);
  if (!p) return '—';
  return `${p.d} ${MESES[p.mo - 1]} ${p.y}, ${hora12(p.h, p.mi)}`;
}

export function minutosTexto(m: number | null): string {
  if (m === null) return '';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

export type Color = 'verde' | 'amarillo' | 'naranja' | 'rojo' | 'gris' | 'azul';

export function colorSemaforo(l: Lead): Color {
  if (l.atendido) return 'azul';
  const e = l.estado.toLowerCase();
  if (e.includes('perdido')) return 'rojo';
  if (e.includes('riesgo')) return 'naranja';
  if (e.includes('transici')) return 'amarillo';
  if (e.includes('activo')) return 'verde';
  return 'gris';
}

export function textoEstado(l: Lead): string {
  if (l.atendido) return l.tiempo_atendido ? `Atendido en ${l.tiempo_atendido}` : 'Atendido';
  const e0 = l.estado.replace(/^Lead\s+/i, '');
  const e = e0.charAt(0).toUpperCase() + e0.slice(1);
  return l.minutos_sin_atender !== null ? `${e} · ${minutosTexto(l.minutos_sin_atender)}` : e;
}

export function colorStatus(s: string): Color {
  const t = s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (!t) return 'gris';
  if (t.includes('vendido')) return 'verde';
  if (t.includes('cita') || t.includes('cotiza')) return 'azul';
  if (t.includes('prospecto')) return 'amarillo';
  if (t.includes('sin respuesta')) return 'gris';
  return 'rojo';
}

export function iniciales(nombre: string): string {
  const p = nombre.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase() || '?';
}

export function telefonoBonito(t: string): string {
  const d = t.replace(/\D/g, '');
  const n = d.slice(-10);
  if (n.length !== 10) return t;
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

export function linkWhatsApp(telefono: string, texto: string): string {
  let d = telefono.replace(/\D/g, '');
  if (d.length === 10) d = '52' + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`;
}

export function sinAcentos(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
