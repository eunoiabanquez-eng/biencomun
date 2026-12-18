// Vista de la funcionalidad "moderation" (historial y cola de moderación).
import type { ModerationRecord } from './moderation.model.ts';

export function renderModerationHistory(records: ModerationRecord[]): HTMLUListElement {
    const list = document.createElement('ul');
    list.className = 'moderation-list';

    for (const record of records) {
        const item = document.createElement('li');
        item.textContent = `Reporte #${record.reportId}: ${record.previousStatus} → ${record.newStatus}`;
        list.append(item);
    }

    return list;
}