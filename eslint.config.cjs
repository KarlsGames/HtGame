const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  js.configs.recommended,
  { rules: { 'no-duplicate-imports': 'error' } },
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-irregular-whitespace': ['error', { skipTemplates: true }],
    },
  },
  {
    files: ['src/fracture.js'],
    languageOptions: { globals: { COAST_LINKS: 'readonly' } },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['{tests,benchmarks,tools}/**/*.cjs'],
    languageOptions: { globals: { ...globals.browser, qa: 'readonly' } },
  },
]
