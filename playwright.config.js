const { defineConfig } = require('@playwright/test');
const baseURL = 'http://127.0.0.1:4189';
module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  timeout: 60000,
  workers: 2,
  reporter: 'list',
  use: { baseURL, reducedMotion: 'reduce' },
  webServer: {
    command: process.env.CI ? 'node serve.cjs --site' : 'node serve.cjs',
    url: baseURL,
    env: { PORT: '4189', RUWA_USE_AZURITE: '0' }
  }
});
