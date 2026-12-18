// Rutas HTTP de la funcionalidad "reports" (/api/reports · historia H5.1).
//   GET    /api/reports       200 lista (filtros opcionales: status, categoryId, limit)
//   GET    /api/reports/:id   200 un reporte · 400 id inválido · 404 si no existe
//   POST   /api/reports       201 creado     · 400 datos o FK inválidos
//   PUT    /api/reports/:id   200 editado    · 400 datos o FK inválidos · 404
//   DELETE /api/reports/:id   204 eliminado  · 400 id inválido · 404
import { Router } from 'express';
import { z } from 'zod';
import { ReportInput, ReportListQuery, ReportUpdateInput } from './report.model.ts';
import type { ReportRepository } from './report.repository.ts';

const IdParam = z.coerce.number().int().positive();

function isForeignKeyViolation(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === '23503';
}

export function createReportRouter(reports: ReportRepository): Router {
    const router = Router();

    router.get('/', async (req, res) => {
        const query = ReportListQuery.parse(req.query);
        res.json(await reports.list(query));
    });

    router.get('/:id', async (req, res) => {
        const report = await reports.findById(IdParam.parse(req.params.id));
        if (!report) {
            res.status(404).json({ error: 'Reporte no encontrado' });
            return;
        }
        res.json(report);
    });

    router.post('/', async (req, res) => {
        const input = ReportInput.parse(req.body);
        try {
            const created = await reports.create(input);
            res.status(201).json(created);
        } catch (error) {
            if (isForeignKeyViolation(error)) {
                res.status(400).json({ error: 'El usuario o la categoría indicada no existe' });
                return;
            }
            throw error;
        }
    });

    router.put('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const input = ReportUpdateInput.parse(req.body);
        try {
            const updated = await reports.update(id, input);
            if (!updated) {
                res.status(404).json({ error: 'Reporte no encontrado' });
                return;
            }
            res.json(updated);
        } catch (error) {
            if (isForeignKeyViolation(error)) {
                res.status(400).json({ error: 'La categoría indicada no existe' });
                return;
            }
            throw error;
        }
    });

    router.delete('/:id', async (req, res) => {
        const removed = await reports.remove(IdParam.parse(req.params.id));
        if (!removed) {
            res.status(404).json({ error: 'Reporte no encontrado' });
            return;
        }
        res.status(204).end();
    });

    return router;
}