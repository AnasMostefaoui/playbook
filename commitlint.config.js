// commitlint.config.js
// Enforces conventional commit message format
// Documentation: https://commitlint.js.org/

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Allowed commit types
    'type-enum': [
      2,
      'always',
      [
        'feat',     // New feature
        'fix',      // Bug fix
        'docs',     // Documentation only
        'style',    // Formatting (no logic change)
        'refactor', // Code restructure (no new feature or fix)
        'perf',     // Performance improvement
        'test',     // Adding/updating tests
        'chore',    // Build process, dependencies
        'ci',       // CI configuration changes
        'revert',   // Revert previous commit
      ],
    ],
    // Scope must be lowercase
    'scope-case': [2, 'always', 'lower-case'],
    // Subject (description) must be lowercase
    'subject-case': [2, 'always', 'lower-case'],
    // Subject line max 72 characters (fits in GitHub UI)
    'subject-max-length': [2, 'always', 72],
    // Body lines max 100 characters (readable in terminals)
    'body-max-line-length': [2, 'always', 100],
  },
};
