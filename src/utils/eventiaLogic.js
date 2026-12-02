/**
 * Lógica pura de negocio para EVENTIA (HU-01, HU-02, RN-002).
 * Desacoplada de React para facilitar pruebas unitarias con Vitest.
 */

export const MODALIDADES = ['Presencial', 'Híbrido', 'En línea'];

export const FILTROS_INICIALES = {
  busqueda: '',
  categoria: 'Todas',
  modalidad: 'Todas',
  soloDisponibles: false,
};

export const HORAS_ANTICIPACION_MINIMA = 72;
const MS_POR_HORA = 3_600_000;

export function normalizarTexto(texto = '') {
  return String(texto).trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Indica si existe al menos un filtro activo distinto al estado inicial.
 */
export function hayFiltrosActivos(filtros = FILTROS_INICIALES) {
  const {
    busqueda = '',
    categoria = 'Todas',
    modalidad = 'Todas',
    soloDisponibles = false,
  } = filtros;

  return Boolean(
    busqueda.trim() ||
      categoria !== 'Todas' ||
      modalidad !== 'Todas' ||
      soloDisponibles
  );
}

/**
 * Filtra eventos publicados según búsqueda de texto, categoría, modalidad y disponibilidad.
 */
export function filtrarEventos(eventos = [], filtros = FILTROS_INICIALES) {
  const {
    busqueda = '',
    categoria = 'Todas',
    modalidad = 'Todas',
    soloDisponibles = false,
  } = filtros;

  const q = normalizarTexto(busqueda);

  return eventos
    .filter((ev) => ev.estado === 'PUBLICADO')
    .filter((ev) => {
      const matchTexto =
        !q ||
        (ev.titulo || '').toLowerCase().includes(q) ||
        (ev.espacio_nombre || '').toLowerCase().includes(q) ||
        (ev.organizador || '').toLowerCase().includes(q);

      const matchCat = categoria === 'Todas' || ev.categoria === categoria;
      const matchMod = modalidad === 'Todas' || ev.modalidad === modalidad;
      const matchCupo = !soloDisponibles || ev.cupo_disponible > 0;

      return matchTexto && matchCat && matchMod && matchCupo;
    });
}

/**
 * Inscribe de forma inmutable a un usuario en un evento publicado con cupo disponible.
 * Retorna { ok, eventos, inscripciones, motivo? }.
 */
export function inscribirEnEvento(eventos = [], inscripcionesUsuario = [], idEvento) {
  if (!idEvento) {
    return {
      ok: false,
      eventos,
      inscripciones: inscripcionesUsuario,
      motivo: 'Evento no especificado.',
    };
  }

  if (inscripcionesUsuario.includes(idEvento)) {
    return {
      ok: false,
      eventos,
      inscripciones: inscripcionesUsuario,
      motivo: 'Ya te encuentras inscrito en este evento.',
    };
  }

  const objetivo = eventos.find((ev) => ev.id_evento === idEvento);
  if (!objetivo || objetivo.estado !== 'PUBLICADO' || objetivo.cupo_disponible <= 0) {
    return {
      ok: false,
      eventos,
      inscripciones: inscripcionesUsuario,
      motivo: 'El evento no tiene cupo disponible o no está publicado (RN-002).',
    };
  }

  const nuevosEventos = eventos.map((ev) =>
    ev.id_evento === idEvento
      ? { ...ev, cupo_disponible: Math.max(0, ev.cupo_disponible - 1) }
      : ev
  );

  return {
    ok: true,
    eventos: nuevosEventos,
    inscripciones: [...inscripcionesUsuario, idEvento],
  };
}

/**
 * Cancela de forma inmutable la inscripción de un usuario y libera +1 lugar sin rebasar cupo_maximo.
 * Retorna { ok, eventos, inscripciones, motivo? }.
 */
export function cancelarInscripcion(eventos = [], inscripcionesUsuario = [], idEvento) {
  if (!idEvento || !inscripcionesUsuario.includes(idEvento)) {
    return {
      ok: false,
      eventos,
      inscripciones: inscripcionesUsuario,
      motivo: 'No existe una inscripción activa para cancelar.',
    };
  }

  const objetivo = eventos.find((ev) => ev.id_evento === idEvento);
  if (!objetivo) {
    return {
      ok: false,
      eventos,
      inscripciones: inscripcionesUsuario,
      motivo: 'Evento no encontrado.',
    };
  }

  const nuevosEventos = eventos.map((ev) =>
    ev.id_evento === idEvento
      ? { ...ev, cupo_disponible: Math.min(ev.cupo_maximo, ev.cupo_disponible + 1) }
      : ev
  );

  return {
    ok: true,
    eventos: nuevosEventos,
    inscripciones: inscripcionesUsuario.filter((id) => id !== idEvento),
  };
}

/**
 * Valida que la fecha de inicio cumpla con al menos 72 horas de anticipación (RN-005).
 * Retorna { valido, horasDiferencia, motivo? }.
 */
export function validarAnticipacion72h(fechaInicioISO, ahoraISO = new Date().toISOString()) {
  const inicio = new Date(fechaInicioISO).getTime();
  const ahora = new Date(ahoraISO).getTime();

  if (Number.isNaN(inicio) || Number.isNaN(ahora)) {
    return { valido: false, horasDiferencia: 0, motivo: 'Fecha u hora inválida.' };
  }

  const horasDiferencia = (inicio - ahora) / MS_POR_HORA;
  if (horasDiferencia < HORAS_ANTICIPACION_MINIMA) {
    return {
      valido: false,
      horasDiferencia,
      motivo: 'La propuesta debe registrarse con al menos 72 horas de anticipación (RN-005).',
    };
  }

  return { valido: true, horasDiferencia };
}