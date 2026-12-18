// Pruebas de integración de la API REST /api/reports contra PostgreSQL real (historia H5.1).
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

let citizenId = 0;
let categoryId = 0;
let secondCategoryId = 0;

beforeEach(async () => {
    await pool.query(
        'TRUNCATE report_tags, tags, moderation_history, evidences, reports, categories, users RESTART IDENTITY CASCADE',
    );

    const userResult = await pool.query<{ id: number }>(
        `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id`,
        ['Rosa Barrera', 'rosa@biencomun.test', 'hash_seguro_1234', 'citizen'],
    );
    citizenId = userResult.rows[0]!.id;

    const cat1 = await pool.query<{ id: number }>(
        `INSERT INTO categories (name, slug, description)
     VALUES ($1, $2, $3) RETURNING id`,
        ['Baches', 'baches', 'Huecos en la vía pública'],
    );
    categoryId = cat1.rows[0]!.id;

    const cat2 = await pool.query<{ id: number }>(
        `INSERT INTO categories (name, slug, description)
     VALUES ($1, $2, $3) RETURNING id`,
        ['Alumbrado público', 'alumbrado-publico', 'Postes apagados o dañados'],
    );
    secondCategoryId = cat2.rows[0]!.id;
});

afterAll(async () => {
    await pool.end();
});

function buildSampleReport() {
    return {
        title: 'Bache profundo frente a la plaza',
        description: 'Hay un bache de gran tamaño que dificulta el paso de vehículos y peatones.',
        latitude: 10.480594,
        longitude: -66.903606,
        address: 'Av. Bolívar, esquina Calle 4',
        categoryId,
        userId: citizenId,
    };
}

describe('API REST /api/reports (H5.1)', () => {
    it('POST /api/reports crea un reporte en estado pending y GET /api/reports lo lista', async () => {
        const created = await request(app).post('/api/reports').send(buildSampleReport());
        expect(created.status).toBe(201);
        expect(created.body).toMatchObject({
            id: 1,
            title: 'Bache profundo frente a la plaza',
            status: 'pending',
            latitude: 10.480594,
            longitude: -66.903606,
            categoryId,
            userId: citizenId,
        });

        const list = await request(app).get('/api/reports');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
        expect(list.body[0].id).toBe(created.body.id);
    });

    it('GET /api/reports/:id devuelve el detalle y responde 404 si no existe', async () => {
        const created = await request(app).post('/api/reports').send(buildSampleReport());
        const found = await request(app).get(`/api/reports/${created.body.id}`);
        expect(found.status).toBe(200);
        expect(found.body.title).toBe('Bache profundo frente a la plaza');

        const missing = await request(app).get('/api/reports/9999');
        expect(missing.status).toBe(404);
        expect(missing.body.error).toBe('Reporte no encontrado');

        const invalid = await request(app).get('/api/reports/abc');
        expect(invalid.status).toBe(400);
    });

    it('POST /api/reports rechaza datos inválidos o claves foráneas inexistentes con 400', async () => {
        const badCoords = await request(app)
            .post('/api/reports')
            .send({ ...buildSampleReport(), latitude: 120 });
        expect(badCoords.status).toBe(400);
        expect(badCoords.body.error).toBe('Datos no válidos');

        const missingUser = await request(app)
            .post('/api/reports')
            .send({ ...buildSampleReport(), userId: 9999 });
        expect(missingUser.status).toBe(400);
        expect(missingUser.body.error).toBe('El usuario o la categoría indicada no existe');
    });

    it('PUT /api/reports/:id actualiza el reporte y responde 404 si no existe', async () => {
        const created = await request(app).post('/api/reports').send(buildSampleReport());

        const updated = await request(app)
            .put(`/api/reports/${created.body.id}`)
            .send({
                title: 'Poste sin alumbrado en la plaza',
                description: 'Actualización tras verificación técnica en sitio por parte del moderador.',
                status: 'approved',
                latitude: 10.481,
                longitude: -66.904,
                address: 'Av. Bolívar, esquina Calle 5',
                categoryId: secondCategoryId,
            });

        expect(updated.status).toBe(200);
        expect(updated.body).toMatchObject({
            id: created.body.id,
            title: 'Poste sin alumbrado en la plaza',
            status: 'approved',
            categoryId: secondCategoryId,
        });

        const missing = await request(app).put('/api/reports/9999').send({
            title: 'Reporte inexistente',
            description: 'Descripción válida para probar error 404.',
            status: 'approved',
            latitude: 10.48,
            longitude: -66.9,
            address: 'Calle 10',
            categoryId,
        });
        expect(missing.status).toBe(404);
    });

    it('DELETE /api/reports/:id elimina el reporte y luego responde 404', async () => {
        const created = await request(app).post('/api/reports').send(buildSampleReport());
        const deleted = await request(app).delete(`/api/reports/${created.body.id}`);
        expect(deleted.status).toBe(204);

        const afterDelete = await request(app).get(`/api/reports/${created.body.id}`);
        expect(afterDelete.status).toBe(404);

        const deleteAgain = await request(app).delete(`/api/reports/${created.body.id}`);
        expect(deleteAgain.status).toBe(404);
    });

    it('GET /api/reports soporta filtros parametrizados por status y categoryId', async () => {
        const first = await request(app).post('/api/reports').send(buildSampleReport());
        await request(app)
            .put(`/api/reports/${first.body.id}`)
            .send({
                title: first.body.title,
                description: first.body.description,
                status: 'approved',
                latitude: first.body.latitude,
                longitude: first.body.longitude,
                address: first.body.address,
                categoryId,
            });

        await request(app)
            .post('/api/reports')
            .send({ ...buildSampleReport(), title: 'Poste apagado en sector norte', categoryId: secondCategoryId });

        const approved = await request(app).get(`/api/reports?status=approved&categoryId=${categoryId}`);
        expect(approved.status).toBe(200);
        expect(approved.body).toHaveLength(1);
        expect(approved.body[0].status).toBe('approved');
    });

    it('evita inyección SQL guardando payloads maliciosos como texto literal', async () => {
        const malicious = "Bache'); DROP TABLE reports; --";
        const created = await request(app)
            .post('/api/reports')
            .send({ ...buildSampleReport(), title: malicious });

        expect(created.status).toBe(201);
        expect(created.body.title).toBe(malicious);

        const list = await request(app).get('/api/reports');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
    });
});