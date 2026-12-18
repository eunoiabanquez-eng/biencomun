// Pantalla de la funcionalidad "reports" (DOM sin framework).
// Se arranca desde src/app/web/main.ts mediante startReportView().
import { reportApi } from './report.api.ts';
import type { Report } from './report.model.ts';

function byId<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) throw new Error(`No existe el elemento #${id}`);
    return element as T;
}

export function startReportView(): void {
    const list = byId<HTMLUListElement>('report-list');
    const count = byId<HTMLSpanElement>('report-count');
    const emptyState = byId<HTMLParagraphElement>('empty-state');
    const statusMessage = byId<HTMLParagraphElement>('status-message');

    let reports: Report[] = [];

    function render(): void {
        list.replaceChildren(
            ...reports.map((report) => {
                const item = document.createElement('li');
                item.className = 'report-item';

                const title = document.createElement('strong');
                title.textContent = report.title;

                const meta = document.createElement('span');
                meta.className = 'muted';
                meta.textContent = ` · ${report.status} · ${report.address}`;

                item.append(title, meta);
                return item;
            }),
        );
        count.textContent = `(${reports.length})`;
        emptyState.hidden = reports.length > 0;
    }

    async function load(): Promise<void> {
        reports = await reportApi.list();
        statusMessage.textContent = '';
        render();
    }

    load().catch(() => {
        statusMessage.textContent = 'No se pudo conectar con la API de biencomun. ¿Está corriendo `npm run dev`?';
    });
}