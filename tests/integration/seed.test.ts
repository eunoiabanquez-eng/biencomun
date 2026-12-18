// Prueba de integración del script de semillas (historia H10.3).
// Verifica que el seed sea reproducible y respete las claves foráneas y restricciones del modelo.
import { describe, expect, it } from 'vitest';
import { seed } from '../../db/seed.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const testDatabaseUrl = process.env.TEST_DATABASE_URL!;

describe('Seed de biencomun (db/seed.ts)', () => {
    it('es reproducible y carga datos coherentes en las 7 tablas', async () => {
        const first = await seed(testDatabaseUrl, { totalReports: 100 });
        const second = await seed(testDatabaseUrl, { totalReports: 100 });

        expect(first).toEqual({
            users: 200,
            categories: 6,
            tags: 6,
            reports: 100,
            evidences: 100,
            moderationHistory: 75,
            reportTags: 150,
        });
        expect(second).toEqual(first);
    });
});