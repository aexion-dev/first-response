import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default defineConfig([
    globalIgnores(['dist', 'test-results']),
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            reactHooks.configs.flat.recommended,
        ],
        rules: {
            // This site is public. DRUIDS is licensed only for use with Datadog services.
            'no-restricted-imports': ['error', { patterns: ['@datadog/*'] }],
        },
    },
]);
