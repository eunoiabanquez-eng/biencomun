// Modelo de la funcionalidad "categories" (categorías de incidencias urbanas: baches, alumbrado, basura, drenajes).
import { z } from 'zod';

export const CategoryIdParam = z.coerce.number().int().positive('Identificador de categoría inválido');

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

export const CategoryUpdateInput = z
    .object({
        name: z.string().trim().min(2, 'El nombre de la categoría es obligatorio').max(80).optional(),
        slug: z
            .string()
            .trim()
            .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener minúsculas, números y guiones')
            .max(80)
            .optional(),
        description: z.string().trim().max(300).optional(),
    })
    .refine(
        (data) => data.name !== undefined || data.slug !== undefined || data.description !== undefined,
        'Debes enviar al menos un campo para actualizar la categoría',
    );

export type CategoryUpdateInput = z.infer<typeof CategoryUpdateInput>;

export type Category = {
    readonly id: number;
    readonly name: string;
    readonly slug: string;
    readonly description: string;
    readonly createdAt: string;
};