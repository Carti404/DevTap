import { expect, test, type ConsoleMessage } from '@playwright/test';

/** Captura cada pantalla en ambos temas y falla si hay errores de consola. */
const OUT = process.env.SHOTS_DIR ?? 'test-results/shots';
const ROUTES = ['login', 'registro', 'recuperar', 'restablecer', 'ajustes', 'home', 'red', 'mejoras', 'tienda', 'personalizar', 'logros', 'modal'] as const;
const THEMES = ['dark', 'light'] as const;

for (const theme of THEMES) {
  test.describe(`tema ${theme}`, () => {
    for (const route of ROUTES) {
      test(`${route}`, async ({ page }) => {
        const errors: string[] = [];
        page.on('console', (m: ConsoleMessage) => m.type() === 'error' && errors.push(m.text()));
        page.on('pageerror', (e) => errors.push(e.message));
        await page.addInitScript((t) => {
          const envelope = { version: 1, savedAt: new Date().toISOString(), data: { theme: t, soundOn: false, hapticsOn: false, reduceMotion: false, switchId: 'blue' } };
          localStorage.setItem('devtap.settings', JSON.stringify(envelope));
          localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' }));
        }, theme);
        await page.goto(`/?demo#/${route}`);
        await page.waitForTimeout(1400);
        await page.screenshot({ path: `${OUT}/${route}-${theme}.png` });
        expect(errors).toEqual([]);
      });
    }
  });
}

test('tap suma monedas y combo', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' })));
  await page.goto('/#/home');
  const coins = page.getByTestId('coins');
  await expect(coins).toHaveText('0');
  await expect(page.locator('.pixel-companion')).toBeVisible();
  await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(page.locator('.pixel-fx').first()).toBeVisible();
  for (let i = 0; i < 59; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(coins).not.toHaveText('0');
  await expect(page.getByTestId('combo')).not.toHaveText('×1');
  await expect(page.locator('.play-key.is-burning')).toHaveCount(2);
  await expect(page.locator('.combo-fire')).toHaveCount(1);
  await expect(page.locator('.term--alive')).toBeVisible();
  await expect(page.locator('.fx-fire').first()).toBeVisible();
  await expect(page.locator('.fx-word-rainbow').first()).toBeVisible();
});


test('home muestra el bug activo y las teclas reducen su vida', async ({ page }) => {
  await page.goto('/?demo#/home');
  await expect(page.locator('.bug-encounter')).toBeVisible({ timeout: 6000 });
  await expect(page.locator('.bug-health-fill')).toBeVisible();
  const before = await page.locator('.bug-hp').textContent();
  for (let i = 0; i < 4; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(page.locator('.bug-hp')).not.toHaveText(before ?? '');
  await page.screenshot({ path: `${OUT}/bug-encounter.png` });
});

test('escritorio: marco de teléfono centrado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' })));
  await page.goto('/?demo#/home');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/desktop-home-dark.png` });
  await page.goto('/?demo#/login');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/desktop-login-dark.png` });
});
