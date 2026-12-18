// Vista de la funcionalidad "categories" (selector de categorías urbanas).
import type { Category } from './category.model.ts';

export function renderCategoryFilter(categories: Category[]): HTMLSelectElement {
    const select = document.createElement('select');
    select.name = 'categoryId';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Todas las categorías';
    select.append(defaultOption);

    for (const category of categories) {
        const option = document.createElement('option');
        option.value = String(category.id);
        option.textContent = category.name;
        select.append(option);
    }

    return select;
}