// Vista de la funcionalidad "evidences" (galería de evidencias fotográficas).
import type { Evidence } from './evidence.model.ts';

export function renderEvidenceGallery(evidences: Evidence[]): HTMLDivElement {
    const container = document.createElement('div');
    container.className = 'evidence-gallery';

    for (const evidence of evidences) {
        const figure = document.createElement('figure');
        const img = document.createElement('img');
        img.src = evidence.imageUrl;
        img.alt = `Evidencia #${evidence.id} del reporte #${evidence.reportId}`;
        img.loading = 'lazy';
        figure.append(img);
        container.append(figure);
    }

    return container;
}