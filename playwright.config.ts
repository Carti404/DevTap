import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3001',
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    // Permite usar un Chromium ya instalado (CI/box) sin descargar otro.
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  webServer: {
    command: "npm run build && DATABASE_PATH=':memory:' NODE_ENV=test COOKIE_SECURE=false npm run start:server",
    url: 'http://127.0.0.1:3001/api/health',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
