import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { almacen } from './almacen';
import Login from './Login';
import Leads from './Leads';
import type { Sesion } from './types';

export default function App() {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#1a4a38' }).catch(() => {});
    }
    almacen.sesion().then((s) => { setSesion(s); setCargando(false); });
  }, []);

  async function salir() {
    await almacen.salir();
    setSesion(null);
  }

  if (cargando) return <div className="splash"><div className="logo-grande">E</div></div>;
  if (!sesion) {
    return <Login onEntrar={async (s) => { await almacen.guardarSesion(s); setSesion(s); }} />;
  }
  return <Leads sesion={sesion} onSalir={salir} />;
}
