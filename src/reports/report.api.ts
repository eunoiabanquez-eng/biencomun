// Cliente API del frontend para la funcionalidad "reports".
// Comparte tipos con el servidor a través de report.model.ts.
import { request } from '../shared/http-client.ts';
import type { Report, ReportInput, ReportUpdateInput } from './report.model.ts';

export const reportApi = {
    list: () => request<Report[]>('/reports'),
    findById: (id: number) => request<Report>(`/reports/${id}`),
    create: (input: ReportInput) => request<Report>('/reports', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: number, input: ReportUpdateInput) =>
        request<Report>(`/reports/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: number) => request<void>(`/reports/${id}`, { method: 'DELETE' }),
};