import { expect, test, type ConsoleMessage } from '@playwright/test';
import { serializeGameSave } from '../../src/services/api/mappers/game-save.mapper';
import { createInitialSnapshot } from '../../src/store/initialState';

/** Captura cada pantalla en ambos temas y valida flujos clave sin errores de consola. */
const OUT = process.env.SHOTS_DIR ?? 'test-results/shots';
const ROUTES = ['login', 'registro', 'recuperar', 'restablecer', 'verificar', 'ajustes', 'home', 'red', 'mejoras', 'tienda', 'personalizar', 'logros', 'acerca', 'modal'] as const;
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
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${OUT}/${route}-${theme}.png` });
        expect(errors).toEqual([]);
      });
    }
  });
}

test('interfaz limpia: sin bottom bar, sin badge Live, con menú lateral y toast superior', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' })));
  await page.goto('/#/home');

  await expect(page.locator('nav.dock')).toHaveCount(0);
  await expect(page.locator('.term .live')).toHaveCount(0);
  await expect(page.locator('svg.dt-icon').first()).toBeVisible();

  await page.getByRole('button', { name: 'Menú' }).click();
  const menu = page.locator('#game-menu');
  await expect(menu).toBeVisible();
  for (const label of ['Inicio', 'Red', 'Mejoras', 'Tienda', 'Acerca de', 'Cerrar sesión']) {
    await expect(menu.getByRole('button', { name: label })).toBeVisible();
  }
  await page.waitForTimeout(360);
  await page.screenshot({ path: `${OUT}/menu-open-dark.png` });

  await menu.getByRole('button', { name: 'Acerca de' }).click();
  await expect(page.getByRole('heading', { name: 'Acerca de' })).toBeVisible();
  await page.getByRole('button', { name: 'Volver' }).click();

  await page.getByRole('button', { name: /boost/i }).click();
  await page.getByRole('button', { name: /boost/i }).click();
  const toast = page.locator('[role="status"]').last();
  await expect(toast).toBeVisible();
  await page.waitForTimeout(450);
  const box = await toast.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(8);
  expect(box!.y).toBeLessThan(100);
  await page.screenshot({ path: `${OUT}/toast-top-dark.png` });

  while ((await page.getByRole('button', { name: 'Cerrar notificación' }).count()) > 0) {
    await page.getByRole('button', { name: 'Cerrar notificación' }).last().click();
  }
  await expect(page.locator('[role="status"]')).toHaveCount(0);
});

test('al cargar una partida aplica progreso offline visible', async ({ page }) => {
  const initial = createInitialSnapshot();
  const snapshot = {
    ...initial,
    upgradeLevels: { ...initial.upgradeLevels, 'passive-income': 1 },
    nodes: { ...initial.nodes, core: 'idle' as const },
  };
  const envelope = serializeGameSave(snapshot, new Date(Date.now() - 20 * 60 * 1000));
  await page.addInitScript((save) => {
    localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' }));
    localStorage.setItem('devtap.game-save', JSON.stringify(save));
  }, envelope);

  await page.goto('/#/home');
  await expect(page.locator('[role="status"]').filter({ hasText: 'Progreso offline' })).toBeVisible();
  const coins = Number.parseFloat((await page.getByTestId('coins').textContent()) ?? '0');
  expect(coins).toBeGreaterThanOrEqual(480);
});

test('tap suma monedas, enciende combo y flamas limpias sin oscurecer', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' })));
  await page.goto('/#/home');
  const coins = page.getByTestId('coins');
  await expect(coins).toBeVisible();
  const initialCoins = Number.parseFloat((await coins.textContent()) ?? '0');
  await expect(page.locator('.pixel-companion')).toBeVisible();
  await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(page.locator('.pixel-fx').first()).toBeVisible();
  for (let i = 0; i < 59; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  const finalCoins = Number.parseFloat((await coins.textContent()) ?? '0');
  expect(finalCoins - initialCoins).toBeGreaterThan(20);
  await expect(page.getByTestId('combo')).not.toHaveText('×1');
  await expect(page.locator('.play-key.is-burning')).toHaveCount(2);
  await expect(page.locator('.combo-fire')).toHaveCount(1);
  await expect(page.locator('.term--alive')).toBeVisible();
  await expect(page.getByTestId('frontend-progress-label')).not.toHaveText('0%');
  await expect(page.locator('.fx-fire').first()).toBeVisible();
  await expect(page.locator('.fx-word-rainbow').first()).toBeVisible();
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/combo-burning-dark.png` });
});

test('frontend casi completo termina y muestra la interfaz simulada', async ({ page }) => {
  const initial = createInitialSnapshot();
  const snapshot = {
    ...initial,
    project: {
      ...initial.project,
      layers: { ...initial.project.layers, frontend: { progress: 990, status: 'active' as const } },
    },
  };
  const envelope = serializeGameSave(snapshot, new Date());
  await page.addInitScript((save) => {
    localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' }));
    localStorage.setItem('devtap.game-save', JSON.stringify(save));
  }, envelope);

  await page.goto('/#/home');
  for (let i = 0; i < 12; i += 1) await page.getByTestId('key-code').dispatchEvent('pointerdown', { clientX: 100, clientY: 700 });
  await expect(page.getByText('¡Felicidades! Tu primera interfaz está lista.')).toBeVisible();
  await expect(page.getByTestId('frontend-progress-label')).toHaveText('100%');
  await expect(page.locator('.mini-browser')).toBeVisible();
  await page.screenshot({ path: `${OUT}/frontend-complete.png` });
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

test('ventanas bajas conservan terminal legible y permiten desplazarse', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await page.addInitScript(() => localStorage.setItem('devtap.session', JSON.stringify({ kind: 'guest', displayName: 'Invitado' })));
  await page.goto('/#/home');

  const terminal = await page.locator('.term').boundingBox();
  expect(terminal?.height).toBeGreaterThanOrEqual(180);
  const scroll = await page.locator('.shell').evaluate((node) => ({ client: node.clientHeight, scroll: node.scrollHeight }));
  expect(scroll.scroll).toBeGreaterThan(scroll.client);
  await page.locator('.shell').evaluate((node) => { node.scrollTop = node.scrollHeight; });
  await expect(page.getByTestId('key-code')).toBeInViewport();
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
