// Modelo de la funcionalidad "reports" (reportes ciudadanos geolocalizados).
// Define tipos compartidos entre API y frontend junto con validación Zod en tiempo de ejecución.
import { z } from 'zod';

export const REPORT_STATUSES = ['pending', 'approved', 'rejected', 'resolved'] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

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

export type Report = {
    id: number;
    title: string;
    description: string;
    status: ReportStatus;
    latitude: number;
    longitude: number;
    address: string;
    categoryId: number;
    userId: number;
    createdAt: string;
    updatedAt: string;
};