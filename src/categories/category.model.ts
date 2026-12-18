// Modelo de la funcionalidad "categories" (categorías de incidencias urbanas: baches, alumbrado, basura, drenajes).
import { z } from 'zod';

export const CategoryInput = z.object({
    name: z.string().trim().min(2, 'El nombre de la categoría es obligatorio').max(80),
    slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener minúsculas, números y guiones')
        .max(80),
    description: z.string().trim().max(300).default(''),
});

export type CategoryInput = z.infer<typeof CategoryInput>;

export type Category = {
    id: number;
    name: string;
    slug: string;
    description: string;
    createdAt: string;
};