import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Outside src/shared, build UI only from shared components — no raw HTML tags.
    // This is what keeps spacing, type and colors consistent across every page.
    files: ['src/**/*.tsx'],
    ignores: ['src/shared/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement[name.type="JSXIdentifier"][name.name=/^[a-z]/]',
          message: 'Use a component from @/shared/components instead of a raw HTML tag.',
        },
        {
          selector: 'JSXAttribute[name.name="style"]',
          message: 'No inline styles outside src/shared — use component props or design tokens.',
        },
      ],
    },
  },
])
