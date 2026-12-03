import { useState } from 'react';
import { api } from './api';
import type { Sesion } from './types';

export default function Login({ onEntrar }: { onEntrar: (s: Sesion) => void }) {
  const [telefono, setTelefono] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const tel = telefono.replace(/\D/g, '');
    if (tel.length < 10) { setError('Escribe tu teléfono a 10 dígitos.'); return; }
    if (!pin.trim()) { setError('Escribe tu PIN.'); return; }
    setEnviando(true);
    try {
      const r = await api.login(tel, pin.trim());
      onEntrar({ sesion: r.sesion, vendedor: r.vendedor, opciones_status: r.opciones_status });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <div className="login-marca">
        <div className="logo-grande">E</div>
        <h1>Entrevalles</h1>
        <p>CRM de vendedores</p>
      </div>
      <form className="login-form" onSubmit={entrar}>
        <label>
          Tu teléfono
          <input type="tel" inputMode="numeric" autoComplete="tel" placeholder="442 123 4567"
            value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </label>
        <label>
          PIN
          <input type="password" inputMode="numeric" autoComplete="one-time-code" placeholder="••••"
            value={pin} onChange={(e) => setPin(e.target.value)} maxLength={8} />
        </label>
        {error && <div className="aviso aviso-error">{error}</div>}
        <button className="btn btn-primario btn-grande" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="ayuda">Tu PIN te lo da el administrador del CRM.</p>
      </form>
    </div>
  );
}
