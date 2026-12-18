// Modelo de la funcionalidad "evidences" (evidencias fotográficas asociadas a los reportes ciudadanos).
import { z } from 'zod';

export const ALLOWED_EVIDENCE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type EvidenceMimeType = (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number];

export const MAX_EVIDENCE_SIZE_BYTES = 5_242_880;

export const EvidenceIdParam = z.coerce.number().int().positive('Identificador de evidencia inválido');

export const EvidenceInput = z.object({
    reportId: z.number().int().positive('Reporte inválido'),
    imageUrl: z.string().trim().url('La URL de la evidencia no es válida').max(500),
    mimeType: z.enum(ALLOWED_EVIDENCE_MIME_TYPES),
    sizeBytes: z.number().int().positive('El tamaño debe ser mayor a 0').max(MAX_EVIDENCE_SIZE_BYTES, 'Máximo 5 MB'),
});

export type EvidenceInput = z.infer<typeof EvidenceInput>;

export type Evidence = {
    readonly id: number;
    readonly reportId: number;
    readonly imageUrl: string;
    readonly mimeType: EvidenceMimeType;
    readonly sizeBytes: number;
    readonly createdAt: string;
};