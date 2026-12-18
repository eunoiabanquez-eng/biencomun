// Rutas HTTP de la funcionalidad "categories" (/api/categories).
import { Router } from 'express';
import { z } from 'zod';
import type { CategoryRepository } from './category.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createCategoryRouter(categories: CategoryRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await categories.list());
    });

    router.get('/:id', async (req, res) => {
        const category = await categories.findById(IdParam.parse(req.params.id));
        if (!category) {
            res.status(404).json({ error: 'Categoría no encontrada' });
            return;
        }
        res.json(category);
    });

    return router;
}