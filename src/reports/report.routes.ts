// Rutas HTTP de la funcionalidad "reports" (/api/reports).
// La implementación completa contra PostgreSQL se completa en H5.1 tras la migración H10.2.
import { Router } from 'express';
import { z } from 'zod';
import { ReportInput } from './report.model.ts';
import type { ReportRepository } from './report.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createReportRouter(reports: ReportRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await reports.list());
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
        const created = await reports.create(input);
        if (!created) {
            res.status(501).json({ error: 'Persistencia de reportes pendiente para H5.1' });
            return;
        }
        res.status(201).json(created);
    });

    return router;
}