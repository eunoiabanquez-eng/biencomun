// Prueba E2E base: verifica que la interfaz de biencomun carga correctamente en Chromium
// y consulta el endpoint inicial de reportes sin errores.
import { expect, test } from '@playwright/test';

test('la aplicación biencomun carga y muestra la sección de reportes urbanos', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'biencomun' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Reportes urbanos/ })).toBeVisible();
    await expect(page.getByText('Todavía no hay reportes registrados.')).toBeVisible();
});