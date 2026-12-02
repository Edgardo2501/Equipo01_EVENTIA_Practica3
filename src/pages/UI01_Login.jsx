import React, { useState } from 'react';
import { USUARIOS_DEMO } from '../data/mockData';

/**
 * Inicio de Sesión Institucional
 */
export default function UI01_Login({ onLoginSuccess }) {
  const [correo, setCorreo] = useState('edgardo.flores@alumno.buap.mx');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailNorm = correo.trim().toLowerCase();
    if (!emailNorm.endsWith('@alumno.buap.mx') && !emailNorm.endsWith('@correo.buap.mx')) {
      setError('Acceso restringido: ingresa un correo institucional válido (@alumno.buap.mx o @correo.buap.mx).');
      return;
    }
    const found = USUARIOS_DEMO.find((u) => u.correo === emailNorm) || {
      id_usuario: 'USR-CUSTOM',
      nombre: emailNorm.split('@')[0],
      correo: emailNorm,
      matricula: '202500000',
      rol: emailNorm.endsWith('@correo.buap.mx') ? 'Coordinación' : 'Participante',
    };
    setError('');
    onLoginSuccess(found);
  };

  return (
    <section style={{ maxWidth: 520, margin: '1rem auto' }}>
      <header className="section-header">
        <div className="section-eyebrow">
          <span>CUENTA UNIVERSITARIA BUAP</span>
        </div>
        <h1 className="section-title">Acceso Institucional</h1>
        <p className="section-subtitle">
          Ingresa con tu correo universitario para inscribirte o gestionar eventos.
        </p>
      </header>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="correo">Correo institucional</label>
            <input
              id="correo"
              type="email"
              className="input"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="nombre.apellido@alumno.buap.mx"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Entrar a la plataforma
          </button>
        </form>

        <div style={{ marginTop: '1.35rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
          <p className="filter-bar-title" style={{ marginBottom: '0.65rem' }}>
            Acceso rápido por perfil
          </p>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {USUARIOS_DEMO.map((u) => (
              <button
                key={u.id_usuario}
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', fontSize: '0.83rem' }}
                onClick={() => onLoginSuccess(u)}
              >
                <span>{u.rol} - {u.nombre}</span>
                <code className="code-tag" style={{ fontSize: '0.72rem' }}>{u.correo}</code>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
