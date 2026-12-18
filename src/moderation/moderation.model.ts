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

export type ModerationRecord = {
    id: number;
    reportId: number;
    moderatorId: number;
    previousStatus: ReportStatus;
    newStatus: ReportStatus;
    notes: string;
    reviewedAt: string;
};