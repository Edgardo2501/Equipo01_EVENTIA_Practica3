import React, { useState } from 'react';
import Navbar from './components/Navbar';
import UI01_Login from './pages/UI01_Login';
import UI02_Cartelera from './pages/UI02_Cartelera';
import UI03_DetalleInscripcion from './pages/UI03_DetalleInscripcion';
import UI07_PropuestaEvento from './pages/UI07_PropuestaEvento';
import UI08_PanelCoordinacion from './pages/UI08_PanelCoordinacion';
import { EVENTOS_INICIALES } from './data/mockData';
import { inscribirEnEvento, cancelarInscripcion } from './utils/eventiaLogic.js';

export default function App() {
  const [vistaActual, setVistaActual] = useState('UI-02');
  const [usuario, setUsuario] = useState(null);
  const [eventos, setEventos] = useState(EVENTOS_INICIALES);
  const [eventoSeleccionadoId, setEventoSeleccionadoId] = useState(null);
  const [inscripcionesPorUsuario, setInscripcionesPorUsuario] = useState({});

  const correoActivo = usuario?.correo || '';
  const inscripcionesUsuario = correoActivo ? (inscripcionesPorUsuario[correoActivo] || []) : [];

  const eventoActual = eventos.find((e) => e.id_evento === eventoSeleccionadoId);
  const pendientesCount = eventos.filter((e) => e.estado === 'PENDIENTE').length;

  const handleLogin = (userObj) => {
    setUsuario(userObj);
    if (eventoSeleccionadoId) {
      setVistaActual('UI-03');
    } else if (userObj.rol === 'Coordinación') {
      setVistaActual('UI-08');
    } else if (userObj.rol === 'Organizador') {
      setVistaActual('UI-07');
    } else {
      setVistaActual('UI-02');
    }
  };

  const handleVerDetalle = (idEvento) => {
    setEventoSeleccionadoId(idEvento);
    setVistaActual('UI-03');
  };

  const handleInscribir = (idEvento) => {
    if (!correoActivo) return false;
    const resultado = inscribirEnEvento(eventos, inscripcionesUsuario, idEvento);
    if (!resultado.ok) return false;

    setEventos(resultado.eventos);
    setInscripcionesPorUsuario((prev) => ({
      ...prev,
      [correoActivo]: resultado.inscripciones,
    }));
    return true;
  };

  const handleCancelarInscripcion = (idEvento) => {
    if (!correoActivo) return false;
    const resultado = cancelarInscripcion(eventos, inscripcionesUsuario, idEvento);
    if (!resultado.ok) return false;

    setEventos(resultado.eventos);
    setInscripcionesPorUsuario((prev) => ({
      ...prev,
      [correoActivo]: resultado.inscripciones,
    }));
    return true;
  };

  const handleCrearPropuesta = (nueva) => {
    const nuevoEvento = {
      ...nueva,
      id_evento: `EVT-${100 + eventos.length + 1}`,
      estado: 'PENDIENTE',
      motivo_rechazo: '',
    };
    setEventos((prev) => [nuevoEvento, ...prev]);
  };

  const handleAprobar = (idEvento) => {
    setEventos((prev) =>
      prev.map((ev) => (ev.id_evento === idEvento ? { ...ev, estado: 'PUBLICADO' } : ev))
    );
  };

  const handleRechazar = (idEvento, motivo) => {
    setEventos((prev) =>
      prev.map((ev) =>
        ev.id_evento === idEvento ? { ...ev, estado: 'RECHAZADO', motivo_rechazo: motivo } : ev
      )
    );
  };

  return (
    <div className="app-shell">
      <Navbar
        vistaActual={vistaActual}
        setVistaActual={setVistaActual}
        usuario={usuario}
        onLogout={() => {
          setUsuario(null);
          setVistaActual('UI-01');
        }}
        pendientesCount={pendientesCount}
      />

      <main className="container">
        {vistaActual === 'UI-01' && <UI01_Login onLoginSuccess={handleLogin} />}

        {vistaActual === 'UI-02' && (
          <UI02_Cartelera
            eventos={eventos}
            inscripcionesUsuario={inscripcionesUsuario}
            onVerDetalle={handleVerDetalle}
          />
        )}

        {vistaActual === 'UI-03' && (
          <UI03_DetalleInscripcion
            evento={eventoActual}
            usuario={usuario}
            yaInscrito={inscripcionesUsuario.includes(eventoSeleccionadoId)}
            onInscribir={handleInscribir}
            onCancelarInscripcion={handleCancelarInscripcion}
            onVolver={() => setVistaActual('UI-02')}
            onIrALogin={() => setVistaActual('UI-01')}
          />
        )}

        {vistaActual === 'UI-07' && (
          <UI07_PropuestaEvento
            eventos={eventos}
            usuario={usuario}
            onCrearPropuesta={handleCrearPropuesta}
          />
        )}

        {vistaActual === 'UI-08' && (
          <UI08_PanelCoordinacion
            eventos={eventos}
            onAprobar={handleAprobar}
            onRechazar={handleRechazar}
          />
        )}
      </main>

      <footer className="app-footer">
        EVENTIA - Facultad de Ciencias de la Computación BUAP - Entorno de demostración (v0.2.0-p4-inc1, datos simulados en memoria).
      </footer>
    </div>
  );
}
