import { useEffect, useState } from 'react';
import { api, ErrorApi } from './api';
import type { Cambios, Lead, Sesion } from './types';
import {
  colorSemaforo, colorStatus, fechaLarga, iniciales, linkWhatsApp, telefonoBonito, textoEstado,
} from './util';

interface Props {
  lead: Lead;
  sesion: Sesion;
  opciones: string[];
  onCerrar: () => void;
  onGuardado: (l: Lead) => void;
  onSesionVencida: () => void;
}

export default function Detalle({ lead, sesion, opciones, onCerrar, onGuardado, onSesionVencida }: Props) {
  const [comentarios, setComentarios] = useState(lead.comentarios);
  const [seg1, setSeg1] = useState(lead.seguimiento_1);
  const [seg2, setSeg2] = useState(lead.seguimiento_2);
  const [ocupado, setOcupado] = useState<string>('');
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [confirmar, setConfirmar] = useState<null | { titulo: string; texto: string; accion: () => void }>(null);
  const [verStatus, setVerStatus] = useState(false);

  // Si el lead se refresca desde el servidor y no hay cambios sin guardar, tomar lo nuevo
  const sucio = comentarios !== lead.comentarios || seg1 !== lead.seguimiento_1 || seg2 !== lead.seguimiento_2;
  useEffect(() => {
    if (!sucio) { setComentarios(lead.comentarios); setSeg1(lead.seguimiento_1); setSeg2(lead.seguimiento_2); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead]);

  useEffect(() => {
    if (!mensaje || mensaje.tipo === 'error') return;
    const t = setTimeout(() => setMensaje(null), 3500);
    return () => clearTimeout(t);
  }, [mensaje]);

  async function guardar(cambios: Cambios, que: string) {
    setOcupado(que);
    setMensaje(null);
    try {
      const r = await api.actualizar(sesion.sesion, lead.id, lead.telefono, cambios);
      onGuardado(r.lead);
      let texto = 'Guardado en el CRM ✅';
      if (r.meta?.estado === 'ok') texto = `Guardado y enviado a META ✅`;
      if (r.meta?.estado === 'error') texto = 'Guardado en el CRM. META no respondió; se reintenta solo.';
      setMensaje({ tipo: 'ok', texto });
    } catch (e) {
      if (e instanceof ErrorApi && e.codigo === 'sesion') { onSesionVencida(); return; }
      setMensaje({ tipo: 'error', texto: (e as Error).message });
    } finally {
      setOcupado('');
    }
  }

  const primerNombre = lead.nombre.split(' ')[0] || '';
  const saludo = `Hola ${primerNombre}, soy ${sesion.vendedor.nombre} de Entrevalles Residencial. ` +
    `Vi que te interesó nuestro desarrollo y me gustaría darte más información. ¿Tienes un momento?`;
  const color = colorSemaforo(lead);

  return (
    <div className="detalle" role="dialog" aria-label={lead.nombre}>
      <header className="barra">
        <button className="icono" aria-label="Regresar" onClick={onCerrar}>
          <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>
        </button>
        <div className="barra-titulo"><span className="barra-hola">Detalle del lead</span></div>
      </header>

      <div className="detalle-cuerpo">
        <section className="tarjeta cabecera">
          <span className={`avatar avatar-grande avatar-${color}`}>{iniciales(lead.nombre)}</span>
          <h2>{lead.nombre}</h2>
          <p className="cabecera-tel">{telefonoBonito(lead.telefono)}</p>
          <span className={`estado-grande txt-${color}`}><span className={`punto punto-${color}`} />{textoEstado(lead)}</span>
          <div className="acciones">
            <a className="accion whatsapp" href={linkWhatsApp(lead.telefono, saludo)} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3z" /></svg>
              WhatsApp
            </a>
            <a className="accion" href={`tel:+${lead.telefono.replace(/\D/g, '').length === 10 ? '52' : ''}${lead.telefono.replace(/\D/g, '')}`}>
              <svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" /></svg>
              Llamar
            </a>
            {lead.correo && (
              <a className="accion" href={`mailto:${lead.correo}`}>
                <svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" /></svg>
                Correo
              </a>
            )}
          </div>
        </section>

        {mensaje && <div className={`aviso ${mensaje.tipo === 'ok' ? 'aviso-ok' : 'aviso-error'}`}>{mensaje.texto}</div>}

        <section className="tarjeta">
          {lead.atendido ? (
            <div className="atendido-ok">
              <svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" /></svg>
              <div>
                <strong>Atendido</strong>
                <span>{fechaLarga(lead.atendido_en)}{lead.tiempo_atendido ? ` · en ${lead.tiempo_atendido}` : ''}</span>
              </div>
            </div>
          ) : (
            <button className="btn btn-primario btn-grande" disabled={!!ocupado}
              onClick={() => setConfirmar({
                titulo: '¿Ya lo atendiste?',
                texto: 'Se marca como atendido en el CRM y se avisa a META. Ya no se puede desmarcar.',
                accion: () => guardar({ atendido: true }, 'atendido'),
              })}>
              {ocupado === 'atendido' ? 'Guardando…' : '✓ Marcar como atendido'}
            </button>
          )}
        </section>

        <section className="tarjeta">
          <h3>STATUS</h3>
          <button className="selector" onClick={() => setVerStatus(!verStatus)} disabled={!!ocupado} aria-expanded={verStatus}>
            {lead.status
              ? <span className={`chip chip-${colorStatus(lead.status)}`}>{lead.status}</span>
              : <span className="selector-vacio">Elegir etiqueta…</span>}
            <span className="selector-flecha">{ocupado === 'status' ? '…' : verStatus ? '▴' : '▾'}</span>
          </button>
          {verStatus && (
            <div className="opciones">
              {opciones.map((o) => (
                <button key={o} className={`opcion ${o === lead.status ? 'elegida' : ''}`} disabled={!!ocupado}
                  onClick={() => {
                    setVerStatus(false);
                    if (o !== lead.status) guardar({ status: o }, 'status');
                  }}>
                  <span className={`punto punto-${colorStatus(o)}`} />{o}
                </button>
              ))}
            </div>
          )}
          {lead.enviado_meta.length > 0 && (
            <p className="nota">Enviado a META: {lead.enviado_meta.join(' → ')}{lead.error_meta ? ' · ⚠️ hubo un error' : ''}</p>
          )}
        </section>

        <section className="tarjeta">
          <h3>Notas</h3>
          <label className="campo">Comentarios
            <textarea rows={3} value={comentarios} onChange={(e) => setComentarios(e.target.value)} placeholder="¿Qué platicaron?" />
          </label>
          <label className="campo">Seguimiento 1
            <textarea rows={2} value={seg1} onChange={(e) => setSeg1(e.target.value)} />
          </label>
          <label className="campo">Seguimiento 2
            <textarea rows={2} value={seg2} onChange={(e) => setSeg2(e.target.value)} />
          </label>
          {sucio && (
            <button className="btn btn-primario" disabled={!!ocupado}
              onClick={() => guardar({ comentarios, seguimiento_1: seg1, seguimiento_2: seg2 }, 'notas')}>
              {ocupado === 'notas' ? 'Guardando…' : 'Guardar notas'}
            </button>
          )}
        </section>

        <section className="tarjeta datos">
          <h3>Datos</h3>
          <Dato k="Llegó" v={fechaLarga(lead.llegada)} />
          <Dato k="Origen" v={lead.origen || lead.tipo} />
          {lead.correo && <Dato k="Correo" v={lead.correo} />}
          <Dato k="Teléfono" v={lead.telefono} />
          {lead.id && <Dato k={lead.tipo === 'Meta' ? 'ID Meta' : 'Folio'} v={lead.id} />}
        </section>

        {lead.respuestas && (
          <section className="tarjeta">
            <h3>Respuestas del formulario</h3>
            <p className="respuestas">{lead.respuestas}</p>
          </section>
        )}
      </div>

      {confirmar && (
        <div className="hoja-fondo" onClick={() => setConfirmar(null)}>
          <div className="dialogo" onClick={(e) => e.stopPropagation()}>
            <h3>{confirmar.titulo}</h3>
            <p>{confirmar.texto}</p>
            <div className="dialogo-botones">
              <button className="btn" onClick={() => setConfirmar(null)}>Cancelar</button>
              <button className="btn btn-primario" onClick={() => { const a = confirmar.accion; setConfirmar(null); a(); }}>Sí, atendido</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return <div className="dato"><span>{k}</span><strong>{v}</strong></div>;
}
