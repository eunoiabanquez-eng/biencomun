# PRD · biencomun
> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| :--- | :--- |
| Alumno | Rosa Victoria Barrera Banquez |
| Proyecto n.º | 31 |
| Sitio de referencia | FixMyStreet |
| Compañero revisor | Mariangely06 |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema
El deterioro de la infraestructura urbana (baches, alumbrado público dañado, acumulación de basura y drenajes obstruidos) afecta diariamente la movilidad y seguridad de los vecinos. Actualmente no existe un canal web centralizado y georreferenciado donde la comunidad pueda registrar incidencias con evidencia fotográfica y hacer seguimiento transparente de su atención.

## 2. Usuarios
* **Ciudadano (`citizen`):** Vecino que consulta el mapa público de incidencias urbanas y registra nuevos reportes marcando la ubicación exacta y adjuntando una fotografía.
* **Moderador (`moderator`):** Encargado que revisa la cola de reportes pendientes para verificar la evidencia, aprobarlos, rechazarlos o marcarlos como resueltos.

## 3. Alcance
* **Incluye:** Mapa interactivo con reportes validados, registro de reportes con coordenadas geográficas y fotografía, cola de moderación por estados (`pending`, `approved`, `rejected`, `resolved`), filtrado por categoría y etiquetas, y vista de detalle de cada reporte.
* **Fuera de alcance inicial:** Aplicación móvil nativa, notificaciones push/SMS, chat entre usuarios e integración directa con sistemas externos de alcaldías.

## 4. Requisitos Funcionales
* **RF-01:** Mostrar en el mapa público únicamente los reportes con estado `approved` o `resolved`, permitiendo filtrarlos por categoría y etiquetas.
* **RF-02:** Permitir al ciudadano crear un reporte seleccionando ubicación en el mapa, eligiendo categoría, escribiendo descripción y adjuntando una fotografía (nace con estado `pending`).
* **RF-03:** Permitir al ciudadano consultar el detalle completo de un reporte aprobado o resuelto (foto, ubicación, fecha, etiquetas y estado).
* **RF-04:** Permitir al moderador listar la cola de reportes en estado `pending` y cambiar su estado a `approved`, `rejected` o `resolved`, dejando registro en el historial de moderación.

## 5. Funcionalidades y carpetas en `src/`
| Funcionalidad | Carpeta en `src/` | Descripción |
| :--- | :--- | :--- |
| Gestión de reportes | `src/reports/` | Creación de incidencias geolocalizadas, listado público, edición, eliminación y consulta de detalle. |
| Usuarios y roles | `src/users/` | Gestión de ciudadanos (`citizen`) y moderadores (`moderator`). |
| Categorías urbanas | `src/categories/` | Catálogo de incidencias (baches, alumbrado, basura, drenajes) para clasificar y filtrar reportes. |
| Evidencias fotográficas | `src/evidences/` | Registro, validación de formato/tamaño y consulta de fotografías asociadas a los reportes. |
| Cola e historial de moderación | `src/moderation/` | Bandeja de revisión para aprobar, rechazar o resolver reportes pendientes con trazabilidad. |

## 6. Modelo Entidad-Relación (ERD · H10.1)

El modelo relacional de **biencomun** cuenta con **7 tablas** en PostgreSQL (`users`, `categories`, `reports`, `evidences`, `moderation_history`, `tags` y la tabla intermedia N:M `report_tags`).

```mermaid
erDiagram
  users ||--o{ reports : "crea"
  users ||--o{ moderation_history : "revisa"
  categories ||--o{ reports : "clasifica"
  reports ||--o{ evidences : "adjunta"
  reports ||--o{ moderation_history : "registra"
  reports ||--o{ report_tags : "tiene"
  tags ||--o{ report_tags : "etiqueta"

  users {
    int id PK
    text full_name
    text email UK
    text password_hash
    text role "citizen | moderator"
    timestamptz created_at
  }

  categories {
    int id PK
    text name UK
    text slug UK
    text description
    timestamptz created_at
  }

  reports {
    int id PK
    int user_id FK
    int category_id FK
    text title
    text description
    text status "pending | approved | rejected | resolved"
    numeric latitude "-90 a 90"
    numeric longitude "-180 a 180"
    text address
    timestamptz created_at
    timestamptz updated_at
  }

  evidences {
    int id PK
    int report_id FK
    text image_url
    text mime_type "jpeg | png | webp"
    int size_bytes "1 a 5242880"
    timestamptz created_at
  }

  moderation_history {
    int id PK
    int report_id FK
    int moderator_id FK
    text previous_status
    text new_status
    text notes
    timestamptz reviewed_at
  }

  tags {
    int id PK
    text name UK
    text slug UK
    timestamptz created_at
  }

  report_tags {
    int report_id PK,FK
    int tag_id PK,FK
    timestamptz assigned_at
  }
```

### Resumen de tablas, relaciones y restricciones

| Tabla | Clave primaria | Relaciones principales | Restricciones clave (`NOT NULL`, `UNIQUE`, `CHECK`) |
| :--- | :--- | :--- | :--- |
| `users` | `id` | 1:N con `reports`, 1:N con `moderation_history` | `email` `UNIQUE`, `role IN ('citizen', 'moderator')`, `full_name` no vacío |
| `categories` | `id` | 1:N con `reports` | `name` y `slug` `UNIQUE`, `slug` en formato kebab-case |
| `reports` | `id` | N:1 `users`, N:1 `categories`, 1:N `evidences`, 1:N `moderation_history`, **N:M** `tags` | `status IN ('pending', 'approved', 'rejected', 'resolved')`, `latitude BETWEEN -90 AND 90`, `longitude BETWEEN -180 AND 180`, longitudes de `title` y `description` |
| `evidences` | `id` | N:1 `reports` (`ON DELETE CASCADE`) | `mime_type IN ('image/jpeg', 'image/png', 'image/webp')`, `size_bytes BETWEEN 1 AND 5242880` |
| `moderation_history` | `id` | N:1 `reports` (`ON DELETE CASCADE`), N:1 `users` | `previous_status` y `new_status` dentro de estados válidos y `previous_status <> new_status` |
| `tags` | `id` | **N:M** con `reports` vía `report_tags` | `name` y `slug` `UNIQUE` |
| `report_tags` | `(report_id, tag_id)` | Tabla intermedia **N:M** entre `reports` y `tags` (`ON DELETE CASCADE`) | Clave primaria compuesta que impide duplicar la misma etiqueta en un mismo reporte |