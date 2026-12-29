import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            // The shared screens ask for "#ui". This gives them the demo's components, not DRUIDS.
            '#ui': path('./src/ui.tsx'),
            '@shared': path('../datadog-app/src/shared'),
            // The sample app's own shorthand, for its chart and generated data.
            '@': path('../sample-app'),
        },
        // Files from the other apps load their packages from this one.
        dedupe: [
            'react',
            'react-dom',
            '@tanstack/react-query',
            'react-markdown',
            'recharts',
            'remark-gfm',
        ],
    },
    server: { fs: { allow: ['..'] } },
});
