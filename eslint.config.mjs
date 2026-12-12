import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import importPlugin from 'eslint-plugin-import';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import { existsSync, readdirSync } from 'node:fs';
import tseslint from 'typescript-eslint';

const MODULE_BOUNDARY_MESSAGE = 'A module never imports another module: move shared code to src/packages.';

const modulesDir = new URL('./src/modules', import.meta.url);
const moduleNames = existsSync(modulesDir)
  ? readdirSync(modulesDir, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name)
  : [];

/** Each module may import only itself from `@/modules`. */
const moduleBoundaries = moduleNames.map(name => ({
  files: [`src/modules/${name}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        group: ['@/modules/*', `!@/modules/${name}`, `!@/modules/${name}/**`],
        message: MODULE_BOUNDARY_MESSAGE
      }]
    }]
  }
}));

export default defineConfig([
  {
    ignores: ['.output/**', '.wxt/**', 'node_modules/**']
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  {
    languageOptions: {
      globals: {
        ...globals.browser
      }
    },
    settings: {
      react: {
        version: 'detect'
      }
    },
    plugins: {
      'simple-import-sort': simpleImportSort,
      'import': importPlugin,
      'react-hooks': reactHooks
    },
    // Rules of gading.dev's eslint.config.mjs, without the Next.js presets.
    rules: {
      'simple-import-sort/imports': ['error', {
        groups: [
          ['^\\u0000'],
          ['^[^.]'],
          ['^@/'],
          ['^\\.'],
          ['^\\u0000']
        ]
      }],
      'simple-import-sort/exports': 'error',
      'import/first': 'error',
      'import/newline-after-import': 'error',
      'import/no-duplicates': 'error',
      'semi': ['error', 'always'],
      'indent': ['error', 2, { 'SwitchCase': 1 }],
      'comma-dangle': ['error', 'never'],
      'comma-spacing': ['error', { 'before': false, 'after': true }],
      'space-before-blocks': 'error',
      'no-multiple-empty-lines': ['error', { 'max': 1 }],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': 'error',
      'keyword-spacing': 'error',
      'arrow-spacing': 'error',
      'space-infix-ops': 'error',
      'no-console': 'warn',
      'no-useless-catch': 'off',
      'jsx-quotes': ['error', 'prefer-double'],
      'space-in-parens': ['error', 'never'],
      'space-before-function-paren': ['error', 'never'],
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'quotes': ['error', 'single'],
      'eqeqeq': ['error', 'always'],
      // The TypeScript version of `no-unused-vars` understands types and enums.
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { 'argsIgnorePattern': '^_', 'varsIgnorePattern': '^_' }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react/jsx-wrap-multilines': ['error', {
        'declaration': 'parens-new-line',
        'assignment': 'parens-new-line',
        'return': 'parens-new-line',
        'arrow': 'parens-new-line',
        'condition': 'parens-new-line',
        'logical': 'ignore',
        'prop': 'ignore'
      }]
    }
  },
  ...moduleBoundaries,
  {
    files: ['src/packages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@/modules/*'], message: 'Packages never import modules.' }]
      }]
    }
  },
  {
    files: ['*.config.{ts,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  }
]);
