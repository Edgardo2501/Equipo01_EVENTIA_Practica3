import { describe, it, expect } from 'vitest';
import {
  MODALIDADES,
  FILTROS_INICIALES,
  hayFiltrosActivos,
  filtrarEventos,
  inscribirEnEvento,
  cancelarInscripcion,
  validarAnticipacion72h,
} from './eventiaLogic';

const EVENTOS_MOCK = [
  {
    id_evento: 'EVT-1',
    titulo: 'Taller de Arquitecturas Limpias',
    categoria: 'Taller Técnico',
    modalidad: 'Presencial',
    espacio_nombre: 'Auditorio Albert Einstein',
    organizador: 'Jonathan Araiza',
    cupo_maximo: 40,
    cupo_disponible: 5,
    estado: 'PUBLICADO',
  },
  {
    id_evento: 'EVT-2',
    titulo: 'Seminario de Ciencia de Datos',
    categoria: 'Seminario',
    modalidad: 'Híbrido',
    espacio_nombre: 'Laboratorio 104',
    organizador: 'SocieData FCC',
    cupo_maximo: 30,
    cupo_disponible: 0,
    estado: 'PUBLICADO',
  },
  {
    id_evento: 'EVT-3',
    titulo: 'Conferencia Web Cloud',
    categoria: 'Conferencia',
    modalidad: 'En línea',
    espacio_nombre: 'Sala Virtual BUAP',
    organizador: 'Edgardo Flores',
    cupo_maximo: 100,
    cupo_disponible: 42,
    estado: 'PUBLICADO',
  },
  {
    id_evento: 'EVT-4',
    titulo: 'Evento Pendiente de Revisión',
    categoria: 'Hackathon',
    modalidad: 'Presencial',
    espacio_nombre: 'Arena BUAP',
    organizador: 'Ibrahim García',
    cupo_maximo: 80,
    cupo_disponible: 80,
    estado: 'PENDIENTE',
  },
];

describe('eventiaLogic - Constantes y detección de filtros (HU-02)', () => {
  it('exporta las modalidades válidas y los filtros iniciales esperados', () => {
    expect(MODALIDADES).toEqual(['Presencial', 'Híbrido', 'En línea']);
    expect(FILTROS_INICIALES).toEqual({
      busqueda: '',
      categoria: 'Todas',
      modalidad: 'Todas',
      soloDisponibles: false,
    });
  });

  it('hayFiltrosActivos devuelve false con FILTROS_INICIALES', () => {
    expect(hayFiltrosActivos(FILTROS_INICIALES)).toBe(false);
    expect(hayFiltrosActivos({ ...FILTROS_INICIALES, busqueda: '   ' })).toBe(false);
  });

  it('hayFiltrosActivos detecta búsqueda, categoría, modalidad o soloDisponibles', () => {
    expect(hayFiltrosActivos({ ...FILTROS_INICIALES, busqueda: 'datos' })).toBe(true);
    expect(hayFiltrosActivos({ ...FILTROS_INICIALES, categoria: 'Seminario' })).toBe(true);
    expect(hayFiltrosActivos({ ...FILTROS_INICIALES, modalidad: 'En línea' })).toBe(true);
    expect(hayFiltrosActivos({ ...FILTROS_INICIALES, soloDisponibles: true })).toBe(true);
  });
});

describe('eventiaLogic - filtrarEventos (HU-02)', () => {
  it('solo devuelve eventos con estado PUBLICADO', () => {
    const res = filtrarEventos(EVENTOS_MOCK, FILTROS_INICIALES);
    expect(res).toHaveLength(3);
    expect(res.every((e) => e.estado === 'PUBLICADO')).toBe(true);
  });

  it('filtra por texto en título, espacio u organizador sin distinguir mayúsculas', () => {
    expect(filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, busqueda: 'ARQUITECTURAS' })).toHaveLength(1);
    expect(filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, busqueda: 'laboratorio' })).toHaveLength(1);
    expect(filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, busqueda: 'edgardo' })).toHaveLength(1);
  });

  it('filtra por categoría correctamente', () => {
    const res = filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, categoria: 'Seminario' });
    expect(res.map((e) => e.id_evento)).toEqual(['EVT-2']);
  });

  it('filtra por modalidad Presencial, Híbrido y En línea', () => {
    const res = filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, modalidad: 'En línea' });
    expect(res.map((e) => e.id_evento)).toEqual(['EVT-3']);
  });

  it('filtra solo eventos con cupo disponible cuando soloDisponibles es true', () => {
    const res = filtrarEventos(EVENTOS_MOCK, { ...FILTROS_INICIALES, soloDisponibles: true });
    expect(res.map((e) => e.id_evento)).toEqual(['EVT-1', 'EVT-3']);
  });

  it('combina filtros y retorna arreglo vacío cuando no hay coincidencias', () => {
    const res = filtrarEventos(EVENTOS_MOCK, {
      ...FILTROS_INICIALES,
      modalidad: 'Híbrido',
      soloDisponibles: true,
    });
    expect(res).toEqual([]);
  });
});

describe('eventiaLogic - inscribirEnEvento y cancelarInscripcion (HU-01)', () => {
  it('inscribe al usuario, descuenta 1 cupo de forma inmutable y registra el id', () => {
    const res = inscribirEnEvento(EVENTOS_MOCK, [], 'EVT-1');
    expect(res.ok).toBe(true);
    expect(res.inscripciones).toEqual(['EVT-1']);
    expect(res.eventos.find((e) => e.id_evento === 'EVT-1').cupo_disponible).toBe(4);
    expect(EVENTOS_MOCK[0].cupo_disponible).toBe(5);
  });

  it('rechaza inscripción duplicada sin descontar cupo adicional', () => {
    const res = inscribirEnEvento(EVENTOS_MOCK, ['EVT-1'], 'EVT-1');
    expect(res.ok).toBe(false);
    expect(res.inscripciones).toEqual(['EVT-1']);
    expect(res.eventos.find((e) => e.id_evento === 'EVT-1').cupo_disponible).toBe(5);
  });

  it('bloquea inscripción cuando cupo_disponible es 0 (RN-002)', () => {
    const res = inscribirEnEvento(EVENTOS_MOCK, [], 'EVT-2');
    expect(res.ok).toBe(false);
    expect(res.inscripciones).toEqual([]);
    expect(res.eventos.find((e) => e.id_evento === 'EVT-2').cupo_disponible).toBe(0);
  });

  it('cancela inscripción, libera 1 cupo y remueve el id del historial', () => {
    const trasInscripcion = inscribirEnEvento(EVENTOS_MOCK, [], 'EVT-1');
    const res = cancelarInscripcion(trasInscripcion.eventos, trasInscripcion.inscripciones, 'EVT-1');
    expect(res.ok).toBe(true);
    expect(res.inscripciones).toEqual([]);
    expect(res.eventos.find((e) => e.id_evento === 'EVT-1').cupo_disponible).toBe(5);
  });

  it('no rebasa cupo_maximo al cancelar y rechaza si no existía inscripción', () => {
    const eventosAlTope = [{ ...EVENTOS_MOCK[0], cupo_disponible: 40, cupo_maximo: 40 }];
    const resTope = cancelarInscripcion(eventosAlTope, ['EVT-1'], 'EVT-1');
    expect(resTope.ok).toBe(true);
    expect(resTope.eventos[0].cupo_disponible).toBe(40);

    const resInexistente = cancelarInscripcion(EVENTOS_MOCK, [], 'EVT-1');
    expect(resInexistente.ok).toBe(false);
  });
});

describe('Ciclo TDD P5 - DEF-001 (Normalización de búsqueda y regla RN-005)', () => {
  it('encuentra eventos aunque la búsqueda tenga espacios múltiples intermedios (RF-011)', () => {
    const eventosMock = [
      {
        id_evento: 'EVT-101',
        titulo: 'Taller de Arquitecturas Limpias y Monolitos Modulares',
        espacio_nombre: 'Auditorio Albert Einstein (FCC)',
        organizador: 'Dra. Elena Ríos',
        categoria: 'Taller Técnico',
        modalidad: 'Presencial',
        cupo_disponible: 3,
        estado: 'PUBLICADO',
      },
    ];

    const res = filtrarEventos(eventosMock, {
      ...FILTROS_INICIALES,
      busqueda: '   arquitecturas    limpias   ',
    });

    expect(res).toHaveLength(1);
    expect(res[0].id_evento).toBe('EVT-101');
  });

  it('valida anticipación mínima de 72 horas exactas (RN-005)', () => {
    const ahora = '2026-12-02T12:00:00Z';
    // 71 horas después -> debe rechazarse
    expect(validarAnticipacion72h('2026-12-05T11:00:00Z', ahora).valido).toBe(false);
    // 72 horas exactas después -> debe aceptarse (valor frontera)
    expect(validarAnticipacion72h('2026-12-05T12:00:00Z', ahora).valido).toBe(true);
  });
});