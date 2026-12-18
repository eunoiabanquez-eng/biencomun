// Repositorio de la funcionalidad "reports" (historia H5.1).
// Único lugar donde se escribe SQL para la entidad `reports`.
// Toda consulta es escrita a mano y parametrizada ($1, $2...) para evitar inyección SQL.
import type { Pool } from '../shared/db.ts';
import type { Report, ReportInput, ReportListQuery, ReportStatus, ReportUpdateInput } from './report.model.ts';

type ReportRow = {
    id: number;
    user_id: number;
    category_id: number;
    title: string;
    description: string;
    status: ReportStatus;
    latitude: string;
    longitude: string;
    address: string;
    created_at: Date;
    updated_at: Date;
};

const COLUMNS =
    'id, user_id, category_id, title, description, status, latitude, longitude, address, created_at, updated_at';

function toReport(row: ReportRow): Report {
    return {
        id: row.id,
        userId: row.user_id,
        categoryId: row.category_id,
        title: row.title,
        description: row.description,
        status: row.status,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        address: row.address,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
    };
}

export function createReportRepository(pool: Pool) {
    return {
        async list(filters: Partial<ReportListQuery> = {}): Promise<Report[]> {
            const conditions: string[] = [];
            const params: Array<string | number> = [];

            if (filters.status) {
                params.push(filters.status);
                conditions.push(`status = $${params.length}`);
            }
            if (filters.categoryId !== undefined) {
                params.push(filters.categoryId);
                conditions.push(`category_id = $${params.length}`);
            }

            const limit = filters.limit ?? 50;
            params.push(limit);

            const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
            const { rows } = await pool.query<ReportRow>(
                `SELECT ${COLUMNS}
         FROM reports
         ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${params.length}`,
                params,
            );
            return rows.map(toReport);
        },

        async findById(id: number): Promise<Report | null> {
            const { rows } = await pool.query<ReportRow>(`SELECT ${COLUMNS} FROM reports WHERE id = $1`, [id]);
            const row = rows[0];
            return row ? toReport(row) : null;
        },

        async create(input: ReportInput): Promise<Report> {
            const { rows } = await pool.query<ReportRow>(
                `INSERT INTO reports (user_id, category_id, title, description, latitude, longitude, address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${COLUMNS}`,
                [
                    input.userId,
                    input.categoryId,
                    input.title,
                    input.description,
                    input.latitude,
                    input.longitude,
                    input.address,
                ],
            );
            return toReport(rows[0]!);
        },

        async update(id: number, input: ReportUpdateInput): Promise<Report | null> {
            const { rows } = await pool.query<ReportRow>(
                `UPDATE reports
         SET title = $2,
             description = $3,
             status = $4,
             latitude = $5,
             longitude = $6,
             address = $7,
             category_id = $8,
             updated_at = now()
         WHERE id = $1
         RETURNING ${COLUMNS}`,
                [
                    id,
                    input.title,
                    input.description,
                    input.status,
                    input.latitude,
                    input.longitude,
                    input.address,
                    input.categoryId,
                ],
            );
            const row = rows[0];
            return row ? toReport(row) : null;
        },

        async remove(id: number): Promise<boolean> {
            const result = await pool.query('DELETE FROM reports WHERE id = $1', [id]);
            return (result.rowCount ?? 0) > 0;
        },
    };
}

export type ReportRepository = ReturnType<typeof createReportRepository>;