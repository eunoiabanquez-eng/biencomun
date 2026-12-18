# Changelog

Todos los cambios importantes de este proyecto. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones con [Versionado Semántico](https://semver.org/lang/es/).

## [0.2.0] - Sprint 2 · Base de Datos y API

### Agregado

- **H2.1 · Screaming Architecture:** organización de `src/` en las funcionalidades de `biencomun` (`reports`, `users`, `categories`, `evidences` y `moderation`), eliminación de `src/tasks/` y actualización de `docs/arquitectura.md`.
- **H10.1 · Modelo Entidad-Relación:** diagrama Mermaid `erDiagram` en `docs/PRD.md` con 7 tablas y relación muchos a muchos (`reports` ↔ `tags` vía `report_tags`).
- **H10.2 · Migración SQL:** `db/migrations/002_modelo_biencomun.sql` con claves primarias, foráneas y restricciones `NOT NULL`, `UNIQUE` y `CHECK`, más pruebas de integración.
- **H10.3 · Semillas reproducibles:** `db/seed.ts` adaptado para generar 10.000 reportes ciudadanos y datos relacionados en PostgreSQL.
- **H5.1 · API REST CRUD:** endpoints `/api/reports` con SQL escrito a mano y parametrizado (`$1`, `$2`...), validación Zod y pruebas de integración contra PostgreSQL real.
- **H2.4 · Tipado estricto:** tipos compartidos e inmutables (`readonly`) en cada `*.model.ts` sin ningún `any` y pruebas unitarias en `tests/unit/models.test.ts`.
- **H2.2 y H2.3 · DEBUG y Build:** `DEBUG` desactivado siempre en producción (`NODE_ENV=production`), pruebas unitarias en `tests/unit/debug-config.test.ts` y build de producción verificado en `dist/web/`.

## [0.1.0] - Sprint 1 · Ingeniería inversa

### Agregado

- Análisis de ingeniería inversa de FixMyStreet en `docs/ingenieria-inversa.md`, clon responsivo en `clon/` y definición inicial en `docs/PRD.md`.