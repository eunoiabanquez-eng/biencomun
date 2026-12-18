# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto** (**biencomun**, plataforma ciudadana de reportes urbanos con geolocalización
y moderación), no con qué tecnología está hecho. Cada carpeta de primer nivel es una **funcionalidad del
negocio**, y cada funcionalidad contiene todo lo suyo: modelo, SQL, API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *reportes*, *categorías*, *moderación*, no
> *controllers*, *models*, *services*.

## Estructura

```
src/
├── reports/                     ← reportes ciudadanos geolocalizados (entidad principal)
│   ├── report.model.ts          tipos + validación Zod (los usan la API y el frontend)
│   ├── report.repository.ts     SQL escrito a mano y parametrizado
│   ├── report.routes.ts         endpoints HTTP de la funcionalidad (`/api/reports`)
│   ├── report.api.ts            llamadas del frontend a esos endpoints
│   └── report.view.ts           pantalla (DOM)
├── users/                       ← ciudadanos y moderadores (`citizen`, `moderator`)
│   ├── user.model.ts
│   ├── user.repository.ts
│   ├── user.routes.ts
│   ├── user.api.ts
│   └── user.view.ts
├── categories/                  ← catálogo de incidencias urbanas (baches, alumbrado, basura, drenajes)
│   ├── category.model.ts
│   ├── category.repository.ts
│   ├── category.routes.ts
│   ├── category.api.ts
│   └── category.view.ts
├── evidences/                   ← fotografías de evidencia adjuntas a cada reporte
│   ├── evidence.model.ts
│   ├── evidence.repository.ts
│   ├── evidence.routes.ts
│   ├── evidence.api.ts
│   └── evidence.view.ts
├── moderation/                  ← cola de revisión e historial de moderación de reportes
│   ├── moderation.model.ts
│   ├── moderation.repository.ts
│   ├── moderation.routes.ts
│   ├── moderation.api.ts
│   └── moderation.view.ts
├── shared/                      ← lo técnico y reutilizable, sin reglas de ningún negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/              estructuras de datos propias (E3): pila, lista, cola, tabla hash
│   └── algorithms/              algoritmos propios (E4): ordenamiento, búsqueda, benchmark
└── app/                         ← arranque: conecta las funcionalidades
    ├── server.ts                arranca la API y maneja las señales (SIGINT, SIGTERM)
    ├── create-app.ts            monta las rutas de cada funcionalidad
    └── web/                     index.html, main.ts (arranca las pantallas), styles.css
```

## Funcionalidades de `biencomun`

Proyecto 31 · *Plataforma ciudadana de reportes urbanos con geolocalización y moderación*:

```
src/
├── reports/       reportes urbanos geolocalizados (coordenadas, dirección, estado)
├── users/         ciudadanos que reportan y moderadores que validan incidencias
├── categories/    categorías urbanas para clasificar y filtrar el mapa público
├── evidences/     fotografías y metadatos de evidencia asociados a cada reporte
├── moderation/    cola de reportes pendientes e historial de aprobaciones/rechazos
├── shared/        infraestructura técnica reutilizable (db, logger, estructuras y algoritmos)
└── app/           arranque del servidor Express y punto de entrada web
```

Sin leer una línea de código se sabe que es una plataforma de reportes ciudadanos y moderación.
Con capas técnicas (`controllers/`, `models/`, `services/`) podría ser cualquier cosa.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`reports`, `users`, `categories`, `evidences`, `moderation`) | La estructura cuenta qué hace el producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`… | Repartirían una funcionalidad en cinco lugares |
| `shared/` no importa nada de ninguna funcionalidad | Lo compartido no puede depender del negocio |
| Las funcionalidades no importan nada de `app/` | `app/` conecta las funcionalidades, no al revés |
| Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio | Así el acoplamiento se ve y se controla |
| Las migraciones viven en `db/migrations/` | PostgreSQL necesita un único orden de migraciones |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada `npm test` y en la CI. Si alguien crea
`src/controllers/`, la CI queda en rojo.

## Cómo agregar una funcionalidad nueva

1. Crea la carpeta: `src/reports/`.
2. `report.model.ts`: tipos y esquema Zod.
3. Migración `db/migrations/002_modelo_biencomun.sql` con sus tablas.
4. `report.repository.ts`: el SQL parametrizado.
5. `report.routes.ts`: los endpoints. Móntalos en `src/app/create-app.ts`: `app.use('/api/reports', …)`.
6. `report.api.ts` y `report.view.ts`: la pantalla. Arráncala en `src/app/web/main.ts`.
7. Pruebas en `tests/integration/reports.api.test.ts`.

## Diagrama

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| W["app/web (main.ts)"]
  W --> V["reports · users · categories · evidences · moderation (*.view.ts / *.api.ts)"]
  V -->|fetch /api| R["funcionalidad/*.routes.ts"]
  R --> P["funcionalidad/*.repository.ts"]
  P -->|SQL parametrizado| D[(PostgreSQL)]
  R -. usa .-> S["shared/ (structures · algorithms · logger)"]
```