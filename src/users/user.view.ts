// Vista de la funcionalidad "users" (renderizado seguro con DOM nativo).
import type { User } from './user.model.ts';

export function renderUsersSummary(users: User[]): HTMLUListElement {
    const list = document.createElement('ul');
    list.className = 'user-list';
    for (const user of users) {
        const item = document.createElement('li');
        item.textContent = `${user.fullName} (${user.role})`;
        list.append(item);
    }
    return list;
}