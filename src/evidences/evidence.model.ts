// Modelo de la funcionalidad "evidences" (evidencias fotográficas asociadas a los reportes ciudadanos).
import { z } from 'zod';

export const ALLOWED_EVIDENCE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type EvidenceMimeType = (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number];

export const EvidenceInput = z.object({
    reportId: z.number().int().positive('Reporte inválido'),
    imageUrl: z.string().trim().url('La URL de la evidencia no es válida').max(500),
    mimeType: z.enum(ALLOWED_EVIDENCE_MIME_TYPES),
    sizeBytes: z.number().int().positive('El tamaño debe ser mayor a 0').max(5_242_880, 'Máximo 5 MB'),
});

export type EvidenceInput = z.infer<typeof EvidenceInput>;

export type Evidence = {
    id: number;
    reportId: number;
    imageUrl: string;
    mimeType: EvidenceMimeType;
    sizeBytes: number;
    createdAt: string;
};