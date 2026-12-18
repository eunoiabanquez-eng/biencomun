// Modelo de la funcionalidad "moderation" (cola de revisión e historial de moderación de reportes).
import { z } from 'zod';
import type { ReportStatus } from '../reports/report.model.ts';

export const MODERATION_DECISIONS = ['approved', 'rejected', 'resolved'] as const;

export type ModerationDecision = (typeof MODERATION_DECISIONS)[number];

export const ModerationActionInput = z.object({
    reportId: z.number().int().positive('Reporte inválido'),
    moderatorId: z.number().int().positive('Moderador inválido'),
    newStatus: z.enum(MODERATION_DECISIONS),
    notes: z.string().trim().max(500).default(''),
});

export type ModerationActionInput = z.infer<typeof ModerationActionInput>;

export const ModerationFilterQuery = z.object({
    reportId: z.coerce.number().int().positive().optional(),
    moderatorId: z.coerce.number().int().positive().optional(),
    newStatus: z.enum(MODERATION_DECISIONS).optional(),
});

export type ModerationFilterQuery = z.infer<typeof ModerationFilterQuery>;

export type ModerationRecord = {
    readonly id: number;
    readonly reportId: number;
    readonly moderatorId: number;
    readonly previousStatus: ReportStatus;
    readonly newStatus: ReportStatus;
    readonly notes: string;
    readonly reviewedAt: string;
};

export type ModerationQueueItem = {
    readonly reportId: number;
    readonly title: string;
    readonly address: string;
    readonly categoryName: string;
    readonly citizenName: string;
    readonly status: ReportStatus;
    readonly createdAt: string;
};