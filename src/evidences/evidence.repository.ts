// Repositorio de la funcionalidad "evidences".
// Contendrá las consultas SQL parametrizadas sobre la tabla `evidences`.
import type { Pool } from '../shared/db.ts';
import type { Evidence } from './evidence.model.ts';

export function createEvidenceRepository(_pool: Pool) {
    return {
        async listByReportId(_reportId: number): Promise<Evidence[]> {
            return [];
        },
    };
}

export type EvidenceRepository = ReturnType<typeof createEvidenceRepository>;