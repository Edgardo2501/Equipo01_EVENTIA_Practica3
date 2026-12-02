import React, { useMemo, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { CATEGORIAS_EVENTO } from '../data/mockData';
import {
  filtrarEventos,
  hayFiltrosActivos,
  MODALIDADES,
  FILTROS_INICIALES,
} from '../utils/eventiaLogic.js';

/**
 * Cartelera Pública de Eventos BUAP
 */
export default function UI02_Cartelera({ eventos, inscripcionesUsuario, onVerDetalle }) {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  const eventosPublicados = useMemo(
    () => filtrarEventos(eventos, filtros),
    [eventos, filtros]
  );

  const filtrosActivos = hayFiltrosActivos(filtros);

  const handleLimpiarFiltros = () => {
    setFiltros(FILTROS_INICIALES);
  };

  const formatFecha = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <section>
      <header className="section-header">
        <div className="section-eyebrow">
          <span>CARTELERA UNIVERSITARIA</span>
        </div>
        <h1 className="section-title">Cartelera de Eventos</h1>
        <p className="section-subtitle">
          Explora los eventos académicos autorizados de la BUAP y reserva tu lugar en pocos pasos.
        </p>
      </header>

      {/* Barra de buscador y filtros */}
      <div className="filter-bar">
        <div className="filter-bar-header">
          <span className="filter-bar-title">Filtros de búsqueda</span>
          <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--color-text)' }}>
            Mostrando <strong style={{ color: 'var(--color-primary)' }}>{eventosPublicados.length}</strong> evento(s)
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '0.85rem', alignItems: 'end' }}>
          <div>
            <label className="form-label" htmlFor="buscador">Buscar evento, sede u organizador</label>
            <input
              id="buscador"
              type="text"
              className="input"
              placeholder="Ej. Arquitecturas, Einstein, Datos..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros((prev) => ({ ...prev, busqueda: e.target.value }))}
            />
          </div>

          <div>
            <label className="form-label" htmlFor="filtro-cat">Categoría</label>
            <select
              id="filtro-cat"
              className="select"
              value={filtros.categoria}
              onChange={(e) => setFiltros((prev) => ({ ...prev, categoria: e.target.value }))}
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIAS_EVENTO.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="filtro-mod">Modalidad</label>
            <select
              id="filtro-mod"
              className="select"
              value={filtros.modalidad}
              onChange={(e) => setFiltros((prev) => ({ ...prev, modalidad: e.target.value }))}
            >
              <option value="Todas">Todas las modalidades</option>
              {MODALIDADES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', paddingBottom: '0.45rem', flexWrap: 'wrap' }}>
            <label htmlFor="solo-disponibles" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', color: 'var(--color-text)' }}>
              <input
                id="solo-disponibles"
                type="checkbox"
                checked={filtros.soloDisponibles}
                onChange={(e) => setFiltros((prev) => ({ ...prev, soloDisponibles: e.target.checked }))}
                style={{ width: 15, height: 15, accentColor: 'var(--color-primary)' }}
              />
              Solo con cupo disponible
            </label>
            {filtrosActivos && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLimpiarFiltros}
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              >
                <RotateCcw size={13} /> Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Listado de tarjetas o estado vacío */}
      {eventosPublicados.length === 0 ? (
        <div
          className="empty-state"
          role="status"
          aria-live="polite"
        >
          <Search size={30} color="var(--color-primary-hover)" style={{ marginBottom: '0.6rem' }} />
          <h2 style={{ fontSize: '1.1rem', color: 'var(--color-primary)', marginBottom: '0.3rem', fontWeight: 700 }}>
            Sin resultados para mostrar
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.15rem', fontSize: '0.88rem' }}>
            No se encontraron eventos publicados que coincidan con los filtros seleccionados.
          </p>
          {filtrosActivos && (
            <button type="button" className="btn btn-primary" onClick={handleLimpiarFiltros}>
              <RotateCcw size={14} /> Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="grid-cards">
          {eventosPublicados.map((ev) => {
            const lleno = ev.cupo_disponible <= 0;
            const yaInscrito = inscripcionesUsuario.includes(ev.id_evento);
            const ocupados = ev.cupo_maximo - ev.cupo_disponible;
            const porcentaje = Math.round((ocupados / ev.cupo_maximo) * 100);
            const ocupacionAlta = porcentaje >= 80;

            return (
              <article key={ev.id_evento} className="card event-card">
                <div className="event-card-header">
                  <span className="event-category-label">
                    {ev.categoria} - {ev.modalidad}
                  </span>
                  {yaInscrito ? (
                    <span className="badge badge-green">Inscrito</span>
                  ) : lleno ? (
                    <span className="badge badge-red">Cupo completo</span>
                  ) : (
                    <span className="badge badge-neutral">
                      {ev.cupo_disponible === 1
                        ? '1 lugar disponible'
                        : `${ev.cupo_disponible} lugares disponibles`}
                    </span>
                  )}
                </div>

                <h3 className="event-card-title">
                  {ev.titulo}
                </h3>

                <p className="event-card-desc">
                  {ev.descripcion}
                </p>

                <div className="event-meta-clean">
                  <span>{formatFecha(ev.fecha_inicio)}</span>
                  <span>{ev.espacio_nombre}</span>
                </div>

                <div className="event-card-footer">
                  <div className="event-occupancy-row">
                    <span className="code-inline-muted">{ev.id_evento}</span>
                    <span>
                      {ocupados} / {ev.cupo_maximo} ({porcentaje}%)
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${ocupacionAlta ? 'high' : ''}`}
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>

                  <button
                    className={`btn ${lleno && !yaInscrito ? 'btn-ghost' : 'btn-primary'}`}
                    style={{ width: '100%' }}
                    onClick={() => onVerDetalle(ev.id_evento)}
                  >
                    {yaInscrito
                      ? 'Ver comprobante'
                      : lleno
                      ? 'Consultar detalles'
                      : 'Inscribirme / Ver detalle'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
