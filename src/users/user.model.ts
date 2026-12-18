// Modelo de la funcionalidad "users" (ciudadanos y moderadores de biencomun).
import { z } from 'zod';

export const USER_ROLES = ['citizen', 'moderator'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const UserInput = z.object({
    fullName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(120),
    email: z.string().trim().email('Correo electrónico no válido').max(160),
    role: z.enum(USER_ROLES).default('citizen'),
});

export type UserInput = z.infer<typeof UserInput>;

export type User = {
    id: number;
    fullName: string;
    email: string;
    role: UserRole;
    createdAt: string;
};