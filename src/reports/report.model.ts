// Modelo de la funcionalidad "reports" (reportes ciudadanos geolocalizados y etiquetas N:M).
// Define tipos compartidos entre API y frontend junto con validación Zod en tiempo de ejecución.
import { z } from 'zod';

export const REPORT_STATUSES = ['pending', 'approved', 'rejected', 'resolved'] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const ReportIdParam = z.coerce.number().int().positive('Identificador de reporte inválido');

export const ReportInput = z.object({
    title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(120, 'Máximo 120 caracteres'),
    description: z.string().trim().min(10, 'La descripción debe tener al menos 10 caracteres').max(2000),
    latitude: z.number().min(-90, 'Latitud fuera de rango').max(90, 'Latitud fuera de rango'),
    longitude: z.number().min(-180, 'Longitud fuera de rango').max(180, 'Longitud fuera de rango'),
    address: z.string().trim().min(3, 'La dirección es obligatoria').max(255),
    categoryId: z.number().int().positive('Categoría inválida'),
    userId: z.number().int().positive('Usuario inválido'),
});

export type ReportInput = z.infer<typeof ReportInput>;

export const ReportUpdateInput = z.object({
    title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(120, 'Máximo 120 caracteres'),
    description: z.string().trim().min(10, 'La descripción debe tener al menos 10 caracteres').max(2000),
    status: z.enum(REPORT_STATUSES),
    latitude: z.number().min(-90, 'Latitud fuera de rango').max(90, 'Latitud fuera de rango'),
    longitude: z.number().min(-180, 'Longitud fuera de rango').max(180, 'Longitud fuera de rango'),
    address: z.string().trim().min(3, 'La dirección es obligatoria').max(255),
    categoryId: z.number().int().positive('Categoría inválida'),
});

export type ReportUpdateInput = z.infer<typeof ReportUpdateInput>;

export const ReportListQuery = z.object({
    status: z.enum(REPORT_STATUSES).optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().min(1).max(500).default(50),
});

export type ReportListQuery = z.infer<typeof ReportListQuery>;

export const TagInput = z.object({
    name: z.string().trim().min(2, 'El nombre de la etiqueta es obligatorio').max(60),
    slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener minúsculas, números y guiones')
        .max(60),
});

export type TagInput = z.infer<typeof TagInput>;

export type Tag = {
    readonly id: number;
    readonly name: string;
    readonly slug: string;
    readonly createdAt: string;
};

export type ReportTag = {
    readonly reportId: number;
    readonly tagId: number;
    readonly assignedAt: string;
};

export type Report = {
    readonly id: number;
    readonly title: string;
    readonly description: string;
    readonly status: ReportStatus;
    readonly latitude: number;
    readonly longitude: number;
    readonly address: string;
    readonly categoryId: number;
    readonly userId: number;
    readonly createdAt: string;
    readonly updatedAt: string;
};

export type ReportWithTags = Report & {
    readonly tags: readonly Tag[];
};