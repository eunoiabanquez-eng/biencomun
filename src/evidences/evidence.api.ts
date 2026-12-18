// Cliente API del frontend para la funcionalidad "evidences".
import { request } from '../shared/http-client.ts';
import type { Evidence } from './evidence.model.ts';

export const evidenceApi = {
    listByReportId: (reportId: number) => request<Evidence[]>(`/evidences/report/${reportId}`),
};