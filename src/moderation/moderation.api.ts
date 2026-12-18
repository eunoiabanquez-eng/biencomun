// Cliente API del frontend para la funcionalidad "moderation".
import { request } from '../shared/http-client.ts';
import type { ModerationRecord } from './moderation.model.ts';

export const moderationApi = {
    listHistory: () => request<ModerationRecord[]>('/moderation/history'),
};