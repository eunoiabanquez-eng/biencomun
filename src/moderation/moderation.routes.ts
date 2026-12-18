// Rutas HTTP de la funcionalidad "moderation" (/api/moderation).
import { Router } from 'express';
import type { ModerationRepository } from './moderation.repository.ts';

export function createModerationRouter(moderation: ModerationRepository): Router {
    const router = Router();

    router.get('/history', async (_req, res) => {
        res.json(await moderation.listHistory());
    });

    return router;
}