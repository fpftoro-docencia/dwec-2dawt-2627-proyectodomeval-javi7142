// Prueba de humo (requisito 26): comprueba lo mínimo para saber que la web está viva, sin crear
// datos ni depender de lo que haya guardado en el navegador. La ejecuta el trabajo `Humo` del
// workflow de versiones contra la web publicada, con `BASE_URL`, y también vale con `serve`:
//   npx playwright test e2e/humo.spec.js
import { test, expect } from '@playwright/test';

// La página de inicio con su nombre: con `serve` la raíz (`/`) muestra la lista de ficheros en vez
// de `index.html`, y así la prueba vale igual en local y en producción.
const INICIO = '/index.html';

test.describe('Prueba de humo', () => {
  test('la página de inicio responde', async ({ page }) => {
    const respuesta = await page.goto(INICIO);

    expect(respuesta?.ok()).toBe(true);
  });

  test('la página de inicio tiene su título', async ({ page }) => {
    await page.goto(INICIO);

    await expect(page).toHaveTitle('Iniciar sesión | Huellas');
  });

  test('la página de inicio muestra el formulario de inicio de sesión', async ({ page }) => {
    await page.goto(INICIO);

    const formulario = page.locator('#formulario-acceso');
    await expect(formulario).toBeVisible();
    await expect(formulario.getByLabel('Usuario', { exact: true })).toBeVisible();
    await expect(formulario.getByLabel('Contraseña', { exact: true })).toBeVisible();
    await expect(formulario.getByRole('button', { name: 'Entrar' })).toBeVisible();
  });
});
