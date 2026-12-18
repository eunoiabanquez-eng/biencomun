// Repositorio de la funcionalidad "users".
// Contendrá las consultas SQL parametrizadas sobre la tabla `users`.
import type { Pool } from '../shared/db.ts';
import type { User } from './user.model.ts';

export function createUserRepository(_pool: Pool) {
    return {
        async list(): Promise<User[]> {
            return [];
        },

        async findById(_id: number): Promise<User | null> {
            return null;
        },
    };
}

export type UserRepository = ReturnType<typeof createUserRepository>;