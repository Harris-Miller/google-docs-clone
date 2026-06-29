import { defineConfig, globalIgnores } from 'eslint/config';
import harrisConfigBase from 'eslint-config-harris/base';
import globals from 'eslint-config-harris/globals';

const eslintConfig = defineConfig([
  ...harrisConfigBase,
  globalIgnores(['dist', 'coverage']),
  {
    languageOptions: {
      globals: {
        ...globals.nodeBuiltin,
      },
    },
  },
  {
    rules: {
      // general rules here
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
]);

export default eslintConfig;
