// Repositorio de la funcionalidad "moderation".
// Contendrá las consultas SQL parametrizadas sobre la cola e historial de moderación.
import type { Pool } from '../shared/db.ts';
import type { ModerationRecord } from './moderation.model.ts';

export function createModerationRepository(_pool: Pool) {
    return {
        async listHistory(): Promise<ModerationRecord[]> {
            return [];
        },
    };
}

export type ModerationRepository = ReturnType<typeof createModerationRepository>;