import React, { useState } from 'react';

/**
 * Panel de Revisión y Aprobación de Coordinación
 */
export default function UI08_PanelCoordinacion({ eventos, onAprobar, onRechazar }) {
  const [motivos, setMotivos] = useState({});
  const [errorId, setErrorId] = useState('');

  const pendientes = eventos.filter((e) => e.estado === 'PENDIENTE');
  const historial = eventos.filter((e) => e.estado !== 'PENDIENTE');

  const handleRechazar = (idEvento) => {
    const motivo = (motivos[idEvento] || '').trim();
    if (motivo.length < 8) {
      setErrorId(idEvento);
      return;
    }
    setErrorId('');
    onRechazar(idEvento, motivo);
  };

  return (
    <section>
      <header className="section-header">
        <div className="section-eyebrow">
          <span>GESTIÓN ACADÉMICA</span>
        </div>
        <h1 className="section-title">Panel de Coordinación</h1>
        <p className="section-subtitle">
          Autoriza solicitudes para publicarlas en la cartelera o recházalas indicando el motivo correspondiente.
        </p>
      </header>

      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
        Solicitudes pendientes ({pendientes.length})
      </h2>

      {pendientes.length === 0 ? (
        <div className="card" style={{ marginBottom: '1.75rem', color: 'var(--color-text-muted)' }}>
          No hay solicitudes pendientes por revisar. Crea una nueva desde <strong>Proponer Evento</strong>.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.85rem' }}>
          {pendientes.map((ev) => (
            <div key={ev.id_evento} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <code className="code-tag">{ev.id_evento}</code>
                  <span className="badge badge-amber">Pendiente</span>
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  Solicitante: <strong style={{ color: 'var(--color-primary)' }}>{ev.organizador}</strong>
                </span>
              </div>

              <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.35rem', fontSize: '1.08rem', fontWeight: 700 }}>
                {ev.titulo}
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
                {ev.descripcion}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.9rem' }}>
                <span>{new Date(ev.fecha_inicio).toLocaleString('es-MX')}</span>
                <span>{ev.espacio_nombre} (Cupo: {ev.cupo_maximo})</span>
              </div>

              <div style={{ display: 'grid', gap: '0.65rem' }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Motivo de rechazo (obligatorio únicamente si rechazas la solicitud)..."
                  value={motivos[ev.id_evento] || ''}
                  onChange={(e) => setMotivos({ ...motivos, [ev.id_evento]: e.target.value })}
                />
                {errorId === ev.id_evento && (
                  <span style={{ color: 'var(--color-accent)', fontSize: '0.82rem', fontWeight: 600 }}>
                    Escribe un motivo descriptivo (mínimo 8 caracteres) para rechazar la solicitud.
                  </span>
                )}
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-success" onClick={() => onAprobar(ev.id_evento)}>
                    Aprobar y publicar
                  </button>
                  <button className="btn btn-danger-outline" onClick={() => handleRechazar(ev.id_evento)}>
                    Rechazar con motivo
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
        Historial de resoluciones ({historial.length})
      </h2>
      <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
        <table className="editorial-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Evento</th>
              <th>Auditorio</th>
              <th>Estado</th>
              <th>Observación</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((ev) => (
              <tr key={ev.id_evento}>
                <td><code className="code-tag">{ev.id_evento}</code></td>
                <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{ev.titulo}</td>
                <td>{ev.espacio_nombre}</td>
                <td>
                  <span className={`badge ${ev.estado === 'PUBLICADO' ? 'badge-green' : 'badge-red'}`}>
                    {ev.estado}
                  </span>
                </td>
                <td style={{ color: 'var(--color-text-muted)' }}>
                  {ev.estado === 'RECHAZADO' ? ev.motivo_rechazo : 'Publicado en cartelera'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
