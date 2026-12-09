import { expect, test } from '@playwright/test';

test('registro real, cierre de sesión y progreso individual en la nube', async ({ page }) => {
  const suffix = Date.now().toString(36);
  const email = `e2e-${suffix}@example.com`;
  const username = `e2e${suffix}`.slice(0, 20);

  await page.goto('/#/registro');
  await page.getByLabel('Usuario').fill(username);
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByLabel('Confirmar').fill('password123');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByRole('heading', { name: 'Verifica tu correo' })).toBeVisible({ timeout: 10_000 });
  await page.getByLabel('Dígito 1').fill('000000');
  await page.getByRole('button', { name: 'Verificar correo' }).click();
  await expect(page.getByText('El código no es válido o ya venció.')).toBeVisible();
  await page.getByRole('button', { name: 'Hacerlo después' }).click();
  await expect(page.getByTestId('coins')).toBeVisible({ timeout: 10_000 });

  for (let i = 0; i < 3; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(page.getByTestId('coins')).not.toHaveText('0');

  await page.goto('/#/ajustes');
  await page.getByRole('tab', { name: 'Cuenta' }).click();
  await page.getByRole('button', { name: /Cerrar sesión/ }).click();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();

  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('button', { name: 'Hacerlo después' }).click();
  await expect(page.getByTestId('coins')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('coins')).not.toHaveText('0');
});


test('si la nube falla al entrar, la cuenta usa su respaldo local', async ({ page }) => {
  const suffix = Date.now().toString(36);
  const email = `backup-${suffix}@example.com`;
  const username = `backup${suffix}`.slice(0, 20);

  await page.goto('/#/registro');
  await page.getByLabel('Usuario').fill(username);
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByLabel('Confirmar').fill('password123');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page.getByRole('button', { name: 'Hacerlo después' }).click();
  await expect(page.getByTestId('coins')).toBeVisible({ timeout: 10_000 });
  for (let i = 0; i < 3; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });

  await page.goto('/#/ajustes');
  await page.getByRole('tab', { name: 'Cuenta' }).click();
  await page.getByRole('button', { name: /Cerrar sesión/ }).click();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();

  await page.route('**/api/save', async (route) => {
    if (route.request().method() === 'GET') await route.abort();
    else await route.continue();
  });
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('button', { name: 'Hacerlo después' }).click();

  await expect(page.getByTestId('coins')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('coins')).not.toHaveText('0');
});

test('login rechaza credenciales incorrectas', async ({ page }) => {
  const suffix = Date.now().toString(36);
  const email = `bad-${suffix}@example.com`;
  const username = `bad${suffix}`.slice(0, 20);

  await page.goto('/#/registro');
  await page.getByLabel('Usuario').fill(username);
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByLabel('Confirmar').fill('password123');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page.getByRole('button', { name: 'Hacerlo después' }).click();
  await expect(page.getByTestId('coins')).toBeVisible({ timeout: 10_000 });
  await page.goto('/#/ajustes');
  await page.getByRole('tab', { name: 'Cuenta' }).click();
  await page.getByRole('button', { name: /Cerrar sesión/ }).click();

  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('incorrecta123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Correo o contraseña incorrectos.')).toBeVisible();
});
