// Repositorio de la funcionalidad "reports".
// Único lugar donde vivirán las consultas SQL parametrizadas sobre la tabla `reports` (H5.1).
import type { Pool } from '../shared/db.ts';
import type { Report, ReportInput } from './report.model.ts';

export function createReportRepository(_pool: Pool) {
    return {
        async list(): Promise<Report[]> {
            return [];
        },

        async findById(_id: number): Promise<Report | null> {
            return null;
        },

        async create(_input: ReportInput): Promise<Report | null> {
            return null;
        },

        async update(_id: number, _input: ReportInput): Promise<Report | null> {
            return null;
        },

        async remove(_id: number): Promise<boolean> {
            return false;
        },
    };
}

export type ReportRepository = ReturnType<typeof createReportRepository>;