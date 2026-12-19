import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'render-output/', '.creative-cache/', 'research/notes/', 'tests/fixtures/learn/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.node } },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
  // Code passed to page.evaluate() runs in the browser.
  { files: ['tests/e2e/**/*.mjs', 'scripts/render-motion.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['examples/**/*.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser } } },
];
