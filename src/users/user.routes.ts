// Rutas HTTP de la funcionalidad "users" (/api/users).
import { Router } from 'express';
import { z } from 'zod';
import type { UserRepository } from './user.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createUserRouter(users: UserRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await users.list());
    });

    router.get('/:id', async (req, res) => {
        const user = await users.findById(IdParam.parse(req.params.id));
        if (!user) {
            res.status(404).json({ error: 'Usuario no encontrado' });
            return;
        }
        res.json(user);
    });

    return router;
}