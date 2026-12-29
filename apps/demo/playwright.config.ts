import { defineConfig } from '@playwright/test';

const port = 4199;

export default defineConfig({
    testDir: './tests',
    forbidOnly: Boolean(process.env.CI),
    reporter: 'list',
    use: {
        baseURL: `http://localhost:${port}`,
        channel: 'chrome', // Uses the installed Google Chrome, so no browser download is needed.
    },
    webServer: {
        command: `npm run build && npm run preview -- --port ${port} --strictPort`,
        url: `http://localhost:${port}`,
    },
});
