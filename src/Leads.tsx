import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { api, ErrorApi } from './api';
import { almacen } from './almacen';
import { RECARGA_MS } from './config';
import Detalle from './Detalle';
import type { Lead, Sesion } from './types';
import { colorSemaforo, colorStatus, fechaCorta, iniciales, sinAcentos, textoEstado } from './util';

type Filtro = 'pendientes' | 'todos' | 'seguimiento';

export default function Leads({ sesion, onSalir }: { sesion: Sesion; onSalir: () => void }) {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [opciones, setOpciones] = useState<string[]>(sesion.opciones_status);
  const [actualizado, setActualizado] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('pendientes');
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState<Lead | null>(null);
  const [menu, setMenu] = useState(false);
  const abiertoRef = useRef<Lead | null>(null);
  abiertoRef.current = abierto;

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const r = await api.leads(sesion.sesion);
      setLeads(r.leads);
      setOpciones(r.opciones_status);
      setActualizado(r.generado_en);
      setError('');
      almacen.guardarLeads(r.leads, r.generado_en);
      // si hay un lead abierto, refrescarlo con lo nuevo
      const a = abiertoRef.current;
      if (a) {
        const nuevo = r.leads.find((l) => l.id === a.id && l.telefono === a.telefono);
        if (nuevo) setAbierto(nuevo);
      }
    } catch (e) {
      if (e instanceof ErrorApi && e.codigo === 'sesion') { onSalir(); return; }
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, [sesion.sesion, onSalir]);

  // Primero lo guardado (abre al instante), luego lo del servidor
  useEffect(() => {
    almacen.leads().then((c) => {
      if (c && !leads) { setLeads(c.leads); setActualizado(c.generado_en); }
    });
    cargar();
    const t = setInterval(() => { if (document.visibilityState === 'visible') cargar(); }, RECARGA_MS);
    const resume = CapApp.addListener('resume', () => cargar());
    return () => { clearInterval(t); resume.then((h) => h.remove()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargar]);

  // Botón "atrás" de Android: cierra el detalle o el menú antes de salir
  useEffect(() => {
    const h = CapApp.addListener('backButton', () => {
      if (abiertoRef.current) setAbierto(null);
      else if (menu) setMenu(false);
      else CapApp.minimizeApp();
    });
    return () => { h.then((x) => x.remove()); };
  }, [menu]);

  const conteo = useMemo(() => {
    const l = leads || [];
    return {
      pendientes: l.filter((x) => !x.atendido).length,
      todos: l.length,
      seguimiento: l.filter((x) => x.atendido && enSeguimiento(x.status)).length,
    };
  }, [leads]);

  const visibles = useMemo(() => {
    let l = leads || [];
    if (filtro === 'pendientes') l = l.filter((x) => !x.atendido);
    if (filtro === 'seguimiento') l = l.filter((x) => x.atendido && enSeguimiento(x.status));
    const q = sinAcentos(busqueda.trim());
    if (q) {
      const qd = q.replace(/\D/g, '');
      l = l.filter((x) => sinAcentos(x.nombre).includes(q) || (qd.length >= 3 && x.telefono.includes(qd)));
    }
    return l;
  }, [leads, filtro, busqueda]);

  function alGuardar(lead: Lead) {
    setLeads((prev) => {
      const l = (prev || []).map((x) => (x.id === lead.id && x.telefono === lead.telefono ? lead : x));
      almacen.guardarLeads(l, actualizado);
      return l;
    });
    setAbierto(lead);
  }

  return (
    <div className="pantalla">
      <header className="barra">
        <div className="barra-titulo">
          <span className="barra-hola">Hola, {sesion.vendedor.nombre.split(' ')[0]}</span>
          <span className="barra-sub">{leads ? `${conteo.pendientes} por atender · ${conteo.todos} leads` : 'Cargando…'}</span>
        </div>
        <button className="icono" aria-label="Actualizar" onClick={cargar} disabled={cargando}>
          <svg viewBox="0 0 24 24" className={cargando ? 'girando' : ''}><path d="M17.65 6.35A7.95 7.95 0 0 0 12 4a8 8 0 1 0 7.75 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" /></svg>
        </button>
        <button className="icono" aria-label="Menú" onClick={() => setMenu(true)}>
          <svg viewBox="0 0 24 24"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" /></svg>
        </button>
      </header>

      <div className="herramientas">
        <input className="buscar" type="search" placeholder="Buscar por nombre o teléfono"
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <div className="pestanas" role="tablist">
          <Pestana activa={filtro === 'pendientes'} onClick={() => setFiltro('pendientes')} texto="Por atender" n={conteo.pendientes} />
          <Pestana activa={filtro === 'seguimiento'} onClick={() => setFiltro('seguimiento')} texto="En seguimiento" n={conteo.seguimiento} />
          <Pestana activa={filtro === 'todos'} onClick={() => setFiltro('todos')} texto="Todos" n={conteo.todos} />
        </div>
      </div>

      {error && (
        <div className="aviso aviso-error aviso-fijo">
          {error} <button className="link" onClick={cargar}>Reintentar</button>
        </div>
      )}

      <main className="lista">
        {!leads && !error && <Esqueleto />}
        {leads && visibles.length === 0 && (
          <div className="vacio">
            {busqueda ? 'Nadie coincide con tu búsqueda.'
              : filtro === 'pendientes' ? '¡Todo atendido! 🎉 No tienes leads pendientes.'
              : 'No hay leads aquí todavía.'}
          </div>
        )}
        {visibles.map((l) => (
          <button key={l.id + l.telefono} className="fila" onClick={() => setAbierto(l)}>
            <span className={`avatar avatar-${colorSemaforo(l)}`}>{iniciales(l.nombre)}</span>
            <span className="fila-cuerpo">
              <span className="fila-linea">
                <span className="fila-nombre">{l.nombre}</span>
                <span className="fila-fecha">{fechaCorta(l.llegada)}</span>
              </span>
              <span className="fila-linea">
                <span className={`fila-estado txt-${colorSemaforo(l)}`}>
                  <span className={`punto punto-${colorSemaforo(l)}`} />{textoEstado(l)}
                </span>
                {l.status
                  ? <span className={`chip chip-${colorStatus(l.status)}`}>{l.status}</span>
                  : <span className="fila-origen">{l.tipo === 'Meta' ? 'Meta' : 'WhatsApp'}</span>}
              </span>
            </span>
          </button>
        ))}
        {leads && actualizado && <p className="pie">Actualizado {fechaCorta(actualizado)}</p>}
      </main>

      {abierto && (
        <Detalle lead={abierto} sesion={sesion} opciones={opciones}
          onCerrar={() => setAbierto(null)} onGuardado={alGuardar} onSesionVencida={onSalir} />
      )}

      {menu && (
        <div className="hoja-fondo" onClick={() => setMenu(false)}>
          <div className="hoja-menu" onClick={(e) => e.stopPropagation()}>
            <div className="hoja-menu-quien">
              <strong>{sesion.vendedor.nombre}</strong>
              <span>{sesion.vendedor.telefono}</span>
            </div>
            {sesion.vendedor.link_crm && (
              <a className="hoja-menu-item" href={sesion.vendedor.link_crm} target="_blank" rel="noreferrer">Abrir mi hoja de CRM</a>
            )}
            <button className="hoja-menu-item peligro" onClick={() => { setMenu(false); onSalir(); }}>Cerrar sesión</button>
          </div>
        </div>
      )}
    </div>
  );
}

function enSeguimiento(status: string) {
  const s = sinAcentos(status);
  return !s || s.includes('prospecto') || s.includes('cotiza') || s.includes('cita') || s.includes('sin respuesta');
}

function Pestana({ activa, onClick, texto, n }: { activa: boolean; onClick: () => void; texto: string; n: number }) {
  return (
    <button role="tab" aria-selected={activa} className={`pestana ${activa ? 'activa' : ''}`} onClick={onClick}>
      {texto} <span className="pestana-n">{n}</span>
    </button>
  );
}

function Esqueleto() {
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="fila esqueleto">
          <span className="avatar" />
          <span className="fila-cuerpo"><span className="barra-gris" /><span className="barra-gris corta" /></span>
        </div>
      ))}
    </>
  );
}
