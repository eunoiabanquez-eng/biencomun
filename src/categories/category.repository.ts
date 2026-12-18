// Repositorio de la funcionalidad "categories".
// Contendrá las consultas SQL parametrizadas sobre la tabla `categories`.
import type { Pool } from '../shared/db.ts';
import type { Category } from './category.model.ts';

export function createCategoryRepository(_pool: Pool) {
    return {
        async list(): Promise<Category[]> {
            return [];
        },

        async findById(_id: number): Promise<Category | null> {
            return null;
        },
    };
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;