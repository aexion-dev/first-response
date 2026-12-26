import { defineConfig } from '@playwright/test';

const port = 3199;

export default defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    channel: 'chrome', // Uses the installed Google Chrome, so no browser download is needed.
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    timeout: 180_000,
    env: {
      NEXT_DIST_DIR: '.next-test',
      // Fake values. The tests intercept every request to Datadog, so nothing is sent.
      NEXT_PUBLIC_DD_RUM_APPLICATION_ID: '00000000-0000-0000-0000-000000000000',
      NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN: 'fake-client-token',
      NEXT_PUBLIC_DD_SITE: 'datadoghq.com',
      NEXT_PUBLIC_DD_ENV: 'test',
    },
  },
});
