// Pruebas de integración de la migración 002_modelo_biencomun.sql (historia H10.2).
// Verifican que las 7 tablas existan y que las restricciones PK, FK, UNIQUE y CHECK funcionen en PostgreSQL.
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);

beforeEach(async () => {
    await pool.query(
        'TRUNCATE report_tags, tags, moderation_history, evidences, reports, categories, users RESTART IDENTITY CASCADE',
    );
});

afterAll(async () => {
    await pool.end();
});

describe('Migración 002_modelo_biencomun.sql', () => {
    it('crea las 7 tablas del modelo de biencomun', async () => {
        const { rows } = await pool.query<{ table_name: string }>(
            `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name <> 'schema_migrations'
       ORDER BY table_name`,
        );
        expect(rows.map((r) => r.table_name)).toEqual([
            'categories',
            'evidences',
            'moderation_history',
            'report_tags',
            'reports',
            'tags',
            'users',
        ]);
    });

    it('rechaza roles inválidos, correos duplicados y coordenadas fuera de rango', async () => {
        await expect(
            pool.query(
                `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)`,
                ['Ana Perez', 'ana@biencomun.test', 'hash_seguro_123', 'admin'],
            ),
        ).rejects.toThrow();

        await pool.query(
            `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)`,
            ['Ana Perez', 'ana@biencomun.test', 'hash_seguro_123', 'citizen'],
        );

        await expect(
            pool.query(
                `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)`,
                ['Otra Ana', 'ana@biencomun.test', 'hash_seguro_456', 'citizen'],
            ),
        ).rejects.toThrow();

        const { rows: catRows } = await pool.query<{ id: number }>(
            `INSERT INTO categories (name, slug, description)
       VALUES ($1, $2, $3) RETURNING id`,
            ['Baches', 'baches', 'Huecos en la vía'],
        );
        const categoryId = catRows[0]!.id;

        await expect(
            pool.query(
                `INSERT INTO reports (user_id, category_id, title, description, latitude, longitude, address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [1, categoryId, 'Bache grande', 'Bache profundo frente a la plaza central', 95.123456, -66.9, 'Av. Bolívar'],
            ),
        ).rejects.toThrow();
    });

    it('enforce clave foránea y relación muchos a muchos en report_tags', async () => {
        const { rows: userRows } = await pool.query<{ id: number }>(
            `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING id`,
            ['Carlos Ruiz', 'carlos@biencomun.test', 'hash_seguro_123', 'citizen'],
        );
        const { rows: catRows } = await pool.query<{ id: number }>(
            `INSERT INTO categories (name, slug, description)
       VALUES ($1, $2, $3) RETURNING id`,
            ['Alumbrado', 'alumbrado', 'Postes sin luz'],
        );
        const { rows: repRows } = await pool.query<{ id: number }>(
            `INSERT INTO reports (user_id, category_id, title, description, latitude, longitude, address)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [userRows[0]!.id, catRows[0]!.id, 'Poste apagado', 'El poste lleva cinco noches apagado', 10.480594, -66.903606, 'Calle 5'],
        );
        const { rows: tagRows } = await pool.query<{ id: number }>(
            `INSERT INTO tags (name, slug) VALUES ($1, $2) RETURNING id`,
            ['Urgente', 'urgente'],
        );

        await pool.query('INSERT INTO report_tags (report_id, tag_id) VALUES ($1, $2)', [
            repRows[0]!.id,
            tagRows[0]!.id,
        ]);

        await expect(
            pool.query('INSERT INTO report_tags (report_id, tag_id) VALUES ($1, $2)', [repRows[0]!.id, tagRows[0]!.id]),
        ).rejects.toThrow();

        await expect(
            pool.query(
                `INSERT INTO reports (user_id, category_id, title, description, latitude, longitude, address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [9999, catRows[0]!.id, 'Sin usuario', 'Intento de reporte con usuario inexistente', 10.48, -66.9, 'Calle 9'],
            ),
        ).rejects.toThrow();
    });
});