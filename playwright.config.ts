import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Assignment rules: no parallel runs, no retry loops
  fullyParallel: false,
  workers: 1,
  retries: 0,

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://www.ghadiscovery.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { slowMo: 300 }, 
    permissions: ['geolocation'],                          // new
    geolocation: { latitude: 25.0743, longitude: 55.1885 },// normal user pace
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});