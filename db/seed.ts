// Datos de prueba de biencomun (historia H10.3).  Ejecuta:  npm run seed
//
// Genera 10.000 reportes urbanos coherentes con el dominio junto con usuarios, categorías,
// etiquetas, evidencias fotográficas, historial de moderación y relaciones N:M (report_tags)
// usando generate_series de PostgreSQL dentro de una transacción reproducible.
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const DEFAULT_TOTAL_REPORTS = 10_000;

export type SeedSummary = {
  users: number;
  categories: number;
  tags: number;
  reports: number;
  evidences: number;
  moderationHistory: number;
  reportTags: number;
};

export async function seed(databaseUrl: string, { totalReports = DEFAULT_TOTAL_REPORTS } = {}): Promise<SeedSummary> {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      'TRUNCATE report_tags, tags, moderation_history, evidences, reports, categories, users RESTART IDENTITY CASCADE',
    );

    // 1. Usuarios: 180 ciudadanos (ids 1..180) + 20 moderadores (ids 181..200)
    await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, created_at)
       SELECT
         CASE WHEN n <= 180 THEN 'Ciudadano ' || n ELSE 'Moderador ' || (n - 180) END,
         CASE WHEN n <= 180 THEN 'ciudadano' || n || '@biencomun.local' ELSE 'moderador' || (n - 180) || '@biencomun.local' END,
         'seed_password_hash_' || lpad(n::text, 4, '0'),
         CASE WHEN n <= 180 THEN 'citizen' ELSE 'moderator' END,
         timestamptz '2026-01-01 08:00:00+00' + (n || ' hours')::interval
       FROM generate_series(1, 200) AS n`,
    );

    // 2. Categorías urbanas (ids 1..6)
    await client.query(
      `INSERT INTO categories (name, slug, description, created_at)
       VALUES
         ('Baches', 'baches', 'Huecos y deterioro del asfaltado en vías públicas', '2026-01-01 08:00:00+00'),
         ('Alumbrado público', 'alumbrado-publico', 'Postes apagados, luminarias rotas o cableado caído', '2026-01-01 08:01:00+00'),
         ('Acumulación de basura', 'acumulacion-basura', 'Desechos sólidos sin recolección o vertederos improvisados', '2026-01-01 08:02:00+00'),
         ('Drenajes obstruidos', 'drenajes-obstruidos', 'Alcantarillas tapadas, fugas de agua o anegaciones', '2026-01-01 08:03:00+00'),
         ('Semáforos dañados', 'semaforos-danados', 'Semáforos fuera de servicio o desincronizados', '2026-01-01 08:04:00+00'),
         ('Aceras deterioradas', 'aceras-deterioradas', 'Brocal o acera rota que dificulta el paso peatonal', '2026-01-01 08:05:00+00')`,
    );

    // 3. Etiquetas (ids 1..6) para la relación N:M con reports
    await client.query(
      `INSERT INTO tags (name, slug, created_at)
       VALUES
         ('Urgente', 'urgente', '2026-01-01 08:10:00+00'),
         ('Vía principal', 'via-principal', '2026-01-01 08:11:00+00'),
         ('Riesgo peatonal', 'riesgo-peatonal', '2026-01-01 08:12:00+00'),
         ('Zona escolar', 'zona-escolar', '2026-01-01 08:13:00+00'),
         ('Nocturno', 'nocturno', '2026-01-01 08:14:00+00'),
         ('Recurrente', 'recurrente', '2026-01-01 08:15:00+00')`,
    );

    // 4. Reportes ciudadanos geolocalizados (10.000 por defecto)
    await client.query(
      `INSERT INTO reports (user_id, category_id, title, description, status, latitude, longitude, address, created_at, updated_at)
       SELECT
         1 + ((n - 1) % 180),
         1 + ((n - 1) % 6),
         (ARRAY[
           'Bache profundo en calzada',
           'Poste de alumbrado apagado',
           'Acumulación de basura en esquina',
           'Alcantarilla obstruida por lluvias',
           'Semáforo intermitente en cruce',
           'Acera fracturada frente a parada'
         ])[1 + ((n - 1) % 6)] || ' #' || n,
         'Incidencia urbana reportada por la comunidad en el sector ' || (1 + ((n - 1) % 25))
           || '. Requiere inspección técnica y seguimiento ciudadano (registro #' || n || ').',
         (ARRAY['pending', 'approved', 'rejected', 'resolved'])[1 + ((n - 1) % 4)],
         round((10.450000 + (((n * 37) % 7000) / 100000.0))::numeric, 6),
         round((-66.960000 + (((n * 53) % 12000) / 100000.0))::numeric, 6),
         'Av. ' || (ARRAY['Bolívar', 'Libertador', 'Sucre', 'Urdaneta', 'Miranda', 'Fuerzas Armadas'])[1 + ((n - 1) % 6)]
           || ', Calle ' || (1 + ((n - 1) % 40)) || ', Sector ' || (1 + ((n - 1) % 25)),
         timestamptz '2026-06-01 08:00:00+00' + (n || ' minutes')::interval,
         CASE
           WHEN (n - 1) % 4 = 0 THEN timestamptz '2026-06-01 08:00:00+00' + (n || ' minutes')::interval
           ELSE timestamptz '2026-06-01 08:00:00+00' + (n || ' minutes')::interval + interval '45 minutes'
         END
       FROM generate_series(1, $1::int) AS n`,
      [totalReports],
    );

    // 5. Evidencias fotográficas (1 por reporte)
    await client.query(
      `INSERT INTO evidences (report_id, image_url, mime_type, size_bytes, created_at)
       SELECT
         r.id,
         'https://cdn.biencomun.local/evidences/report-' || r.id || '.jpg',
         (ARRAY['image/jpeg', 'image/png', 'image/webp'])[1 + ((r.id - 1) % 3)],
         120000 + ((r.id * 997) % 1500000),
         r.created_at
       FROM reports AS r`,
    );

    // 6. Historial de moderación para todos los reportes ya revisados (status <> 'pending')
    await client.query(
      `INSERT INTO moderation_history (report_id, moderator_id, previous_status, new_status, notes, reviewed_at)
       SELECT
         r.id,
         181 + ((r.id - 1) % 20),
         'pending',
         r.status,
         CASE r.status
           WHEN 'approved' THEN 'Evidencia verificada; publicado en el mapa ciudadano.'
           WHEN 'rejected' THEN 'Evidencia insuficiente o reporte duplicado.'
           ELSE 'Incidencia atendida y confirmada como resuelta.'
         END,
         r.updated_at
       FROM reports AS r
       WHERE r.status <> 'pending'`,
    );

    // 7. Relación N:M report_tags (etiqueta principal para todos + segunda etiqueta para reportes pares)
    await client.query(
      `INSERT INTO report_tags (report_id, tag_id, assigned_at)
       SELECT r.id, 1 + ((r.id - 1) % 6), r.created_at
       FROM reports AS r
       UNION ALL
       SELECT r.id, 1 + (r.id % 6), r.created_at
       FROM reports AS r
       WHERE r.id % 2 = 0`,
    );

    const { rows } = await client.query<{
      users: string;
      categories: string;
      tags: string;
      reports: string;
      evidences: string;
      moderation_history: string;
      report_tags: string;
    }>(
      `SELECT
         (SELECT count(*) FROM users) AS users,
         (SELECT count(*) FROM categories) AS categories,
         (SELECT count(*) FROM tags) AS tags,
         (SELECT count(*) FROM reports) AS reports,
         (SELECT count(*) FROM evidences) AS evidences,
         (SELECT count(*) FROM moderation_history) AS moderation_history,
         (SELECT count(*) FROM report_tags) AS report_tags`,
    );

    await client.query('COMMIT');

    const counts = rows[0]!;
    return {
      users: Number(counts.users),
      categories: Number(counts.categories),
      tags: Number(counts.tags),
      reports: Number(counts.reports),
      evidences: Number(counts.evidences),
      moderationHistory: Number(counts.moderation_history),
      reportTags: Number(counts.report_tags),
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copia .env.example a .env.');
    process.exit(1);
  }
  try {
    const summary = await seed(url);
    console.log(
      `Listo: ${summary.reports.toLocaleString('es-VE')} reportes, ${summary.users} usuarios, `
      + `${summary.categories} categorías, ${summary.evidences.toLocaleString('es-VE')} evidencias, `
      + `${summary.moderationHistory.toLocaleString('es-VE')} registros de moderación y `
      + `${summary.reportTags.toLocaleString('es-VE')} etiquetas asignadas.`,
    );
  } catch (error) {
    console.error('No se pudieron cargar los datos:', (error as Error).message);
    process.exit(1);
  }
}