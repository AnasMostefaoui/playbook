/**
 * Example Jest Configuration with Coverage Thresholds
 *
 * This configuration enforces shift-left testing through automated coverage gates.
 * Copy this file to jest.config.js and customize for your project.
 *
 * Coverage Strategy:
 * - 80% global minimum for all new code
 * - 90% for critical modules (feature flags, auth, payments)
 * - 60% for legacy code (with documented plan to improve)
 *
 * @see playbook/quality-engineering/shift-left-testing.md
 */

module.exports = {
  // Test environment
  preset: 'react-native',
  testEnvironment: 'node',

  // File patterns
  testMatch: [
    '**/__tests__/**/*.(spec|test).[jt]s?(x)',
    '**/*.(spec|test).[jt]s?(x)'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/build/'
  ],

  // Module resolution
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },

  // Coverage collection
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/**/index.{js,ts}',
    '!src/**/__tests__/**',
    '!src/**/__mocks__/**'
  ],
  coverageDirectory: 'coverage',

  // Coverage reporters
  // - text: Console output for local development
  // - lcov: HTML report and lcov.info for CI tools
  // - json-summary: Machine-readable for CI thresholds
  coverageReporters: [
    'text',
    'text-summary',
    'lcov',
    'json-summary'
  ],

  /**
   * Coverage Thresholds
   *
   * These thresholds are enforced in CI. If coverage drops below
   * these levels, the build fails.
   *
   * Threshold levels:
   * - global: 80% - Baseline for all code
   * - critical paths: 90% - High-risk modules require higher coverage
   * - legacy paths: 60% - Documented exceptions with improvement plan
   */
  coverageThreshold: {
    // Global minimum - applies to all code not matched by specific paths
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80
    },

    // Critical: Feature Flags - Controls all feature rollouts
    './src/services/feature-flags/**/*.ts': {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    },

    // Critical: Authentication - Security boundary
    './src/services/auth/**/*.ts': {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    },

    // Critical: Payment/Subscription - Financial impact
    './src/services/payment/**/*.ts': {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    },

    // Critical: Data persistence - Data integrity
    './src/services/storage/**/*.ts': {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    },

    // Critical: API clients - External dependencies
    './src/api/**/*.ts': {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    },

    // Legacy: Old utilities - Plan to increase to 80% by Q3 2026
    // Reason: Pre-existing code without tests, actively being refactored
    './src/legacy/**/*.js': {
      statements: 60,
      branches: 60,
      functions: 60,
      lines: 60
    }
  },

  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js'
  ],

  // Transform configuration
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest'
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-.*)/)'
  ],

  // Performance
  maxWorkers: '50%',
  cacheDirectory: '.jest-cache',

  // Reporting
  verbose: true,
  errorOnDeprecated: true,

  // Fail fast in CI
  bail: process.env.CI ? 1 : 0,

  // Clear mocks between tests
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true
};

/**
 * Usage:
 *
 * Run all tests with coverage:
 *   npm test -- --coverage
 *
 * Run tests for specific file:
 *   npm test -- src/services/auth/auth.test.ts
 *
 * Update snapshots:
 *   npm test -- -u
 *
 * Watch mode (local development):
 *   npm test -- --watch
 *
 * CI mode (fail on threshold violation):
 *   CI=true npm test
 */
