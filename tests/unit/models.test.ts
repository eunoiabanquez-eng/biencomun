// Pruebas unitarias de tipado estricto y esquemas compartidos *.model.ts (historia H2.4).
// Verifican la validación Zod de cada funcionalidad y garantizan que no exista ningún `any` explícito.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CategoryInput, CategoryUpdateInput } from '../../src/categories/category.model.ts';
import { EvidenceInput, MAX_EVIDENCE_SIZE_BYTES } from '../../src/evidences/evidence.model.ts';
import { ModerationActionInput, ModerationFilterQuery } from '../../src/moderation/moderation.model.ts';
import { ReportInput, ReportListQuery, ReportUpdateInput, TagInput } from '../../src/reports/report.model.ts';
import { UserInput, UserUpdateInput } from '../../src/users/user.model.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');

function collectTsFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
        const full = path.join(dir, entry);
        return statSync(full).isDirectory() ? collectTsFiles(full) : full.endsWith('.ts') ? [full] : [];
    });
}

describe('Modelos compartidos y TypeScript estricto (H2.4)', () => {
    it('valida los esquemas de reports y tags', () => {
        const validReport = ReportInput.parse({
            title: 'Bache en avenida principal',
            description: 'Hueco peligroso que afecta el tráfico vehicular y peatonal.',
            latitude: 10.480594,
            longitude: -66.903606,
            address: 'Av. Bolívar, Calle 2',
            categoryId: 1,
            userId: 1,
        });
        expect(validReport.title).toBe('Bache en avenida principal');

        expect(() =>
            ReportUpdateInput.parse({
                title: 'OK',
                description: 'Muy corta',
                status: 'invalid',
                latitude: 100,
                longitude: 0,
                address: 'A',
                categoryId: 0,
            }),
        ).toThrow();

        expect(ReportListQuery.parse({ status: 'approved', limit: '25' })).toEqual({
            status: 'approved',
            limit: 25,
        });
        expect(TagInput.parse({ name: 'Urgente', slug: 'urgente' })).toEqual({ name: 'Urgente', slug: 'urgente' });
    });

    it('valida los esquemas de users, categories, evidences y moderation', () => {
        expect(UserInput.parse({ fullName: 'Rosa Barrera', email: 'rosa@biencomun.test' }).role).toBe('citizen');
        expect(UserUpdateInput.parse({ fullName: 'Rosa Barrera', role: 'moderator' }).role).toBe('moderator');

        expect(CategoryInput.parse({ name: 'Baches', slug: 'baches' }).description).toBe('');
        expect(() => CategoryUpdateInput.parse({})).toThrow();

        expect(
            EvidenceInput.parse({
                reportId: 1,
                imageUrl: 'https://cdn.biencomun.local/photo-1.jpg',
                mimeType: 'image/jpeg',
                sizeBytes: MAX_EVIDENCE_SIZE_BYTES,
            }).mimeType,
        ).toBe('image/jpeg');
        expect(() =>
            EvidenceInput.parse({
                reportId: 1,
                imageUrl: 'https://cdn.biencomun.local/photo-1.gif',
                mimeType: 'image/gif',
                sizeBytes: 1000,
            }),
        ).toThrow();

        expect(
            ModerationActionInput.parse({ reportId: 1, moderatorId: 2, newStatus: 'approved' }).notes,
        ).toBe('');
        expect(ModerationFilterQuery.parse({ reportId: '10', newStatus: 'resolved' })).toEqual({
            reportId: 10,
            newStatus: 'resolved',
        });
    });

    it('no contiene ningún tipo `any` explícito en src/, db/ ni tests/', () => {
        const folders = ['src', 'db', 'tests'].map((folder) => path.join(ROOT, folder));
        const keyword = ['a', 'ny'].join('');
        const explicitAny = new RegExp(`:\\s*${keyword}\\b|\\bas\\s+${keyword}\\b|<${keyword}>`);
        const violations = folders.flatMap((folder) =>
            collectTsFiles(folder).flatMap((file) => {
                const lines = readFileSync(file, 'utf8').split('\n');
                return lines
                    .map((line, index) => ({ line: line.replace(/\/\/.*$/, ''), number: index + 1 }))
                    .filter(({ line }) => explicitAny.test(line))
                    .map(({ number }) => `${path.relative(ROOT, file)}:${number}`);
            }),
        );

        expect(violations).toEqual([]);
    });
});