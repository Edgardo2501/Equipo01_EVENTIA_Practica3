import React, { useState } from 'react';

/**
 * Detalle de Evento e Inscripción
 */
export default function UI03_DetalleInscripcion({
  evento,
  usuario,
  yaInscrito,
  onInscribir,
  onCancelarInscripcion,
  onVolver,
  onIrALogin,
}) {
  const [folio, setFolio] = useState('');
  const [avisoEstado, setAvisoEstado] = useState('');

  if (!evento) {
    return (
      <div className="card">
        <p style={{ color: 'var(--color-text-muted)' }}>No se seleccionó ningún evento.</p>
        <button className="btn btn-secondary" onClick={onVolver} style={{ marginTop: '0.85rem' }}>
          Volver a Cartelera
        </button>
      </div>
    );
  }

  const lleno = evento.cupo_disponible <= 0;
  const ocupados = evento.cupo_maximo - evento.cupo_disponible;
  const porcentaje = Math.round((ocupados / evento.cupo_maximo) * 100);
  const ocupacionAlta = porcentaje >= 80;

  const handleConfirmar = () => {
    if (!usuario) {
      onIrALogin();
      return;
    }
    const ok = onInscribir(evento.id_evento);
    if (ok) {
      setFolio(`EV-${evento.id_evento}-${usuario.matricula || 'BUAP'}`);
      setAvisoEstado('');
    }
  };

  const handleCancelar = () => {
    const ok = onCancelarInscripcion?.(evento.id_evento);
    if (ok) {
      setFolio('');
      setAvisoEstado('Inscripción cancelada. Se liberó 1 lugar en el cupo del evento.');
    }
  };

  return (
    <section style={{ maxWidth: 820, margin: '0 auto' }}>
      <div style={{ marginBottom: '1rem' }}>
        <button className="btn btn-secondary" onClick={onVolver}>
          Volver a Cartelera
        </button>
      </div>

      <header className="section-header">
        <div className="section-eyebrow">
          <span>DETALLE DEL EVENTO |</span>
          <span className="code-inline-muted">{evento.id_evento}</span>
        </div>
        <h1 className="section-title">Detalle e Inscripción</h1>
        <p className="section-subtitle">
          Consulta la disponibilidad del auditorio en tiempo real y gestiona tu registro.
        </p>
      </header>

      <div className="card">
        <div className="event-card-header" style={{ marginBottom: '0.9rem' }}>
          <span className="event-category-label">
            {evento.categoria} - {evento.modalidad}
          </span>
          {yaInscrito ? (
            <span className="badge badge-green">Inscrito</span>
          ) : lleno ? (
            <span className="badge badge-red">Cupo completo</span>
          ) : (
            <span className="badge badge-neutral">
              {evento.cupo_disponible === 1
                ? '1 lugar disponible'
                : `${evento.cupo_disponible} lugares disponibles`}
            </span>
          )}
        </div>

        <h2 style={{ color: 'var(--color-primary)', fontSize: '1.48rem', fontWeight: 800, marginBottom: '0.55rem', lineHeight: 1.25 }}>
          {evento.titulo}
        </h2>
        <p style={{ color: 'var(--color-text)', marginBottom: '1.2rem', fontSize: '0.98rem' }}>
          {evento.descripcion}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem', background: '#F8FAF9', padding: '0.95rem 1rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-primary-hover)', marginBottom: 4 }}>
              Fecha y hora
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--color-text)' }}>
              {new Date(evento.fecha_inicio).toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' })}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-primary-hover)', marginBottom: 4 }}>
              Sede / Auditorio
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--color-text)' }}>{evento.espacio_nombre}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-primary-hover)', marginBottom: 4 }}>
              Organizador
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--color-text)' }}>{evento.organizador}</div>
          </div>
        </div>

        {/* Control de cupo */}
        <div style={{ marginBottom: '1.25rem', paddingBottom: '0.35rem' }}>
          <div className="event-occupancy-row" style={{ marginBottom: '0.2rem' }}>
            <span>
              Ocupación: <strong style={{ color: 'var(--color-primary)' }}>{ocupados} / {evento.cupo_maximo}</strong> ({porcentaje}%)
            </span>
            <span>{evento.cupo_disponible} lugares disponibles</span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${ocupacionAlta ? 'high' : ''}`}
              style={{ width: `${porcentaje}%` }}
            />
          </div>
        </div>

        {avisoEstado && !yaInscrito && (
          <div className="alert alert-warning" role="status" aria-live="polite" style={{ marginBottom: '1rem' }}>
            {avisoEstado}
          </div>
        )}

        {/* Estado de acción */}
        {yaInscrito ? (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <div className="alert alert-success" role="status" aria-live="polite" style={{ marginBottom: 0 }}>
              <strong>Inscripción confirmada.</strong> Tu lugar fue descontado del cupo disponible.
              <div style={{ fontSize: '0.83rem', marginTop: 6 }}>
                Folio: <code className="code-tag">{folio || `EV-${evento.id_evento}-${usuario?.matricula || 'BUAP'}`}</code> |{' '}
                Participante: <strong>{usuario?.nombre || 'Usuario Institucional'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-danger-outline" onClick={handleCancelar}>
                Cancelar mi inscripción
              </button>
            </div>
          </div>
        ) : lleno ? (
          <div className="alert alert-error" style={{ marginBottom: 0 }}>
            <strong>Cupo agotado:</strong> Este evento alcanzó el límite de lugares del auditorio y el registro se encuentra cerrado.
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              {usuario
                ? `Registrando como ${usuario.nombre} (${usuario.correo})`
                : 'Inicia sesión institucional para completar tu registro en 1 clic.'}
            </span>
            <button className="btn btn-primary" onClick={handleConfirmar}>
              Confirmar inscripción
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
