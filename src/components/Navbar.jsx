import React from 'react';

export default function Navbar({ vistaActual, setVistaActual, usuario, onLogout, pendientesCount }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand" onClick={() => setVistaActual('UI-02')}>
          <span className="brand-badge">BUAP</span>
          <div>
            <span className="brand-title-row">
              <span className="brand-accent-bar" aria-hidden="true" />
              <span className="brand-title">EVENTIA</span>
            </span>
            <span className="brand-sub">Gestión de Eventos Universitarios - FCC-BUAP</span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Navegación principal">
          <button
            className={`nav-btn ${vistaActual === 'UI-02' || vistaActual === 'UI-03' ? 'active' : ''}`}
            onClick={() => setVistaActual('UI-02')}
          >
            Cartelera
          </button>

          <button
            className={`nav-btn ${vistaActual === 'UI-07' ? 'active' : ''}`}
            onClick={() => setVistaActual('UI-07')}
          >
            Proponer Evento
          </button>

          <button
            className={`nav-btn ${vistaActual === 'UI-08' ? 'active' : ''}`}
            onClick={() => setVistaActual('UI-08')}
          >
            Coordinación
            {pendientesCount > 0 && (
              <span className="badge badge-amber" style={{ marginLeft: 4 }}>
                {pendientesCount}
              </span>
            )}
          </button>

          <div className="nav-session">
            {usuario ? (
              <>
                <span className="nav-session-user">
                  {usuario.nombre} <span className="nav-session-role">({usuario.rol})</span>
                </span>
                <button className="nav-btn" onClick={onLogout} title="Cambiar de cuenta o cerrar sesión">
                  Salir
                </button>
              </>
            ) : (
              <>
                <span className="nav-session-user">Invitado</span>
                <button
                  className={`nav-btn ${vistaActual === 'UI-01' ? 'active' : ''}`}
                  onClick={() => setVistaActual('UI-01')}
                >
                  Acceso
                </button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
