import tsParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';

const eslintConfig = [
  {
    ignores: ['**/dist/**', '**/node_modules/**', '.claude/**'],
  },
  {
    files: ['**/*.ts', '**/*.mts'],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      import: importPlugin,
    },
    settings: {
      'import/resolver': { node: { extensions: ['.js', '.ts'] } },
      // Sorted and checked like a package, the way it is imported from a copy of an output in another project.
      // Inside the repository it is mapped to libs/core by `paths` in tsconfig.json.
      'import/core-modules': ['ferryassets/core'],
    },
    rules: {
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      'no-restricted-syntax': [
        'warn',
        {
          selector: 'SwitchStatement',
          message: 'Switch statements are not allowed. Use early-return ifs, or look the value up in an object or a Map keyed by it.',
        },
        {
          selector: "TSTypeAliasDeclaration[id.name='Args']",
          message: 'Args type name should follow the function name.',
        },
        {
          selector: "TSTypeAliasDeclaration[id.name='Options']",
          message: 'Options type name should follow the class name.',
        },
        {
          selector: 'TSInterfaceDeclaration',
          message: 'Use type instead of interface.',
        },
      ],
      'no-process-env': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^\\.{1,2}/(?!.*\\.js$)',
              message: "End a relative import with .js ('./utils/placeImage.js'), so a copied output compiles in an ESM project with moduleResolution node16 or nodenext.",
            },
          ],
        },
      ],
      'import/no-extraneous-dependencies': 'error',
      'import/no-default-export': 'error',
      'space-before-blocks': 'error',
      'padding-line-between-statements': ['error', { blankLine: 'always', prev: '*', next: 'return' }, { blankLine: 'always', prev: '*', next: 'if' }, { blankLine: 'always', prev: 'if', next: '*' }],
      curly: 'error',
      'import/order': [
        'error',
        {
          groups: [
            ['builtin', 'external'],
            ['internal', 'parent', 'sibling', 'index', 'object', 'type'],
          ],
          'newlines-between': 'never',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: ['**/*.config.mts'],
    rules: { 'import/no-default-export': 'off' },
  },
];

export default eslintConfig;
