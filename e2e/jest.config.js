/**
 * Detox Jest Configuration
 *
 * This configuration is used for E2E testing with Detox.
 * Separate from unit/integration test configuration.
 *
 * Usage:
 *   npx detox test --configuration ios.sim.debug
 */

/** @type {import('jest').Config} */
module.exports = {
  // Use Detox's custom runner
  testRunner: 'jest-circus/runner',
  testEnvironment: './environment',

  // Test file patterns
  testMatch: ['**/*.test.js'],
  testTimeout: 120000,

  // Reporters for CI visibility
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: './artifacts/junit',
        outputName: 'e2e-results.xml',
      },
    ],
  ],

  // Retry failed tests (helps with flakiness)
  // Note: Actual retry logic handled by Detox CLI --retries flag
  maxWorkers: 1, // E2E tests must run serially

  // Verbose output for debugging
  verbose: true,

  // Global setup/teardown
  globalSetup: './globalSetup.js',
  globalTeardown: './globalTeardown.js',

  // Setup file for each test file
  setupFilesAfterEnv: ['./init.js'],
};
