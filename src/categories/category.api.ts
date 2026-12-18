// Cliente API del frontend para la funcionalidad "categories".
import { request } from '../shared/http-client.ts';
import type { Category } from './category.model.ts';

export const categoryApi = {
    list: () => request<Category[]>('/categories'),
    findById: (id: number) => request<Category>(`/categories/${id}`),
};