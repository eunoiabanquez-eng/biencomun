// Rutas HTTP de la funcionalidad "evidences" (/api/evidences).
import { Router } from 'express';
import { z } from 'zod';
import type { EvidenceRepository } from './evidence.repository.ts';

const ReportIdParam = z.coerce.number().int().positive();

export function createEvidenceRouter(evidences: EvidenceRepository): Router {
    const router = Router();

    router.get('/report/:reportId', async (req, res) => {
        const reportId = ReportIdParam.parse(req.params.reportId);
        res.json(await evidences.listByReportId(reportId));
    });

    return router;
}