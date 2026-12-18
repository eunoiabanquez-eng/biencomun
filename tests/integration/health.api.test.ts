// Prueba de integración base: verifica la conexión real con PostgreSQL (/api/health)
// y el montaje inicial de las funcionalidades de biencomun (Screaming Architecture).
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

afterAll(async () => {
    await pool.end();
});

describe('API base de biencomun', () => {
    it('GET /api/health responde ok contra PostgreSQL real', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ok' });
    });

    it('monta las rutas iniciales de las funcionalidades de biencomun', async () => {
        expect((await request(app).get('/api/reports')).status).toBe(200);
        expect((await request(app).get('/api/users')).status).toBe(200);
        expect((await request(app).get('/api/categories')).status).toBe(200);
        expect((await request(app).get('/api/evidences/report/1')).status).toBe(200);
        expect((await request(app).get('/api/moderation/history')).status).toBe(200);
    });

    it('devuelve 404 para rutas inexistentes bajo /api', async () => {
        const res = await request(app).get('/api/unknown');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: 'Ruta no encontrada' });
    });
});