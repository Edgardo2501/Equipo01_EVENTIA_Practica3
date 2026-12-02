# Equipo01_EVENTIA_Practica3 (`v0.2.0-p4-inc1`)

Prototipo funcional del frontend de **EVENTIA** (Plataforma de Gestión de Eventos Universitarios — FCC BUAP), consolidado para la **Práctica 4 (versión `v0.2.0-p4-inc1`)** de la asignatura *Ingeniería de Software I* (Otoño 2026).

- **Repositorio único:** `https://github.com/Edgardo2501/Equipo01_EVENTIA_Practica3.git`

> **Aviso de alcance (Mitigación R-01):** Este repositorio contiene únicamente el **prototipo funcional del frontend** con datos simulados en memoria (`src/data/mockData.js`). **No** incluye servidor backend, API REST, base de datos PostgreSQL 16 ni persistencia en servidor; dichos módulos quedan excluidos de esta entrega y corresponden a las tareas pendientes **T10–T15**.

## Integrantes — Equipo 01 (FCC BUAP)
- **Jonathan Araiza Guzmán** (202501620)
- **Edgardo Flores Gutiérrez** (202511900)
- **José Gael Leyva Alvarado** (202510481)
- **Ibrahim García Ibañez** (202508576)
- **Joseph Diego Luna Velazquez**

## Alcance Funcional (Práctica 4 · `v0.2.0-p4-inc1`)
- **HU-01 — Inscripción y cancelación de eventos (`UI-03`):**
  - Registro en <= 3 clics (`RFG-002`) con descuento inmediato de cupo y bloqueo automático cuando `cupo_disponible === 0` (`RN-002`).
  - Historial de inscripciones aislado por correo del usuario autenticado (`inscripcionesPorUsuario[correo]`).
  - Cancelación en 2 clics desde Cartelera (`Cartelera -> Detalle -> Cancelar mi inscripción`), liberando `+1` cupo sin rebasar `cupo_maximo`, limpiando el folio de confirmación y notificando con `aria-live="polite"`.
- **HU-02 — Cartelera pública y filtros (`UI-02`):**
  - Búsqueda por texto (título, auditorio u organizador), filtro por **Categoría**, filtro por **Modalidad** (`Presencial`, `Híbrido`, `En línea`) y checkbox **"Solo con cupo disponible"**.
  - Estado vacío accesible con botón **"Limpiar filtros"** para restablecer `FILTROS_INICIALES`.
- **Vistas previas conservadas (`UI-01`, `UI-07`, `UI-08`):**
  - `UI-01` (`src/pages/UI01_Login.jsx`): Acceso institucional (`@alumno.buap.mx` / `@correo.buap.mx`) y acceso rápido por rol.
  - `UI-07` (`src/pages/UI07_PropuestaEvento.jsx`): Propuesta de eventos con validación de 72 h (`RN-005`) y prevención de empalmes (`RN-001`).
  - `UI-08` (`src/pages/UI08_PanelCoordinacion.jsx`): Panel de Coordinación para aprobar o rechazar con motivo obligatorio (`RN-003`).

## Paleta Editorial (`src/styles/theme.css`)
- `--color-primary: #0B2545` (Catalina Blue)
- `--color-primary-hover: #2B5B84` (Jelly Bean)
- `--color-accent: #D62828` (Amaranth)
- `--color-secondary: #83C5BE` (Charlotte)
- `--color-bg: #E8EFEA` (Panache)

## Estructura del Proyecto
```text
Equipo01_EVENTIA_Practica3/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── docs/
│   └── diagrama_despliegue_eventia.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── theme.css
    ├── data/
    │   └── mockData.js
    ├── utils/
    │   ├── eventiaLogic.js
    │   └── eventiaLogic.test.js
    ├── components/
    │   └── Navbar.jsx
    └── pages/
        ├── UI01_Login.jsx
        ├── UI02_Cartelera.jsx
        ├── UI03_DetalleInscripcion.jsx
        ├── UI07_PropuestaEvento.jsx
        └── UI08_PanelCoordinacion.jsx
```

## Comandos de Ejecución y Verificación
```bash
npm install
npm run dev
npm test
npm run build
```

## Exclusiones del Backend (Pendientes para T10–T15)
- Implementación de API REST bajo Monolito Modular en Capas (`ADR-01`).
- Persistencia en PostgreSQL 16 (`ENT-01` a `ENT-08`) y control de concurrencia transaccional (`ADR-02`).
- Integración de notificaciones SMTP Outbox (`ADR-03`), pase de lista (`UI-05`) y reportes/bitácora (`UI-06`).
