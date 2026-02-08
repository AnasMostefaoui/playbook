/**
 * Jest Configuration for React Native
 *
 * Coverage thresholds enforce Phase 5 decisions:
 * - 80% global minimum for all new code
 * - 90% for critical modules (auth, payment, video, feature flags)
 * - 60% legacy exception requires documented improvement plan
 *
 * @type {import('jest').Config}
 */
module.exports = {
  // React Native preset
  preset: 'react-native',

  // Test environment
  testEnvironment: 'node',

  // Test file patterns
  testMatch: [
    '**/__tests__/**/*.(spec|test).[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)',
  ],

  // Module file extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],

  // Transform ignore patterns for React Native modules
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-.*|@react-navigation|react-native-vector-icons)/)',
  ],

  // Setup files
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],

  // Module name mapper for common aliases
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  // ============================================
  // COVERAGE CONFIGURATION
  // ============================================

  // Enable coverage collection
  collectCoverage: true,

  // Coverage output directory
  coverageDirectory: 'coverage',

  // Coverage report formats
  // - text: Console output
  // - lcov: HTML report + data for CI tools
  // - json-summary: Machine-readable summary for CI badges
  coverageReporters: ['text', 'lcov', 'json-summary'],

  // Files to collect coverage from
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    // Exclude type definitions
    '!src/**/*.d.ts',
    // Exclude test files
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.spec.{js,jsx,ts,tsx}',
    '!src/**/__tests__/**',
    // Exclude mocks
    '!src/**/__mocks__/**',
    // Exclude storybook files
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    // Exclude index barrel exports
    '!src/**/index.{js,ts}',
  ],

  // ============================================
  // COVERAGE THRESHOLDS
  // ============================================
  //
  // These thresholds enforce the coverage requirements from Phase 5:
  // - Global: 80% minimum for all new code
  // - Critical modules: 90% for auth, payment, video, feature flags
  // - Legacy: 60% exception (requires improvement plan)
  //
  // To request a legacy exception:
  // 1. Document current coverage level
  // 2. Create improvement plan with timeline
  // 3. Get QE approval
  // 4. Add module path below with 60% threshold
  // 5. Track progress in sprint reviews
  //
  coverageThreshold: {
    // Global threshold: 80% for all new code
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },

    // ----------------------------------------
    // Critical Modules: 90% required
    // These modules handle sensitive functionality
    // ----------------------------------------

    // Authentication - handles user identity and sessions
    './src/features/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },

    // Video playback - core user experience
    './src/features/video/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },

    // Payment processing - handles financial transactions
    './src/features/payment/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },

    // Feature flags - controls feature rollout and experimentation
    './src/features/flags/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },

    // ----------------------------------------
    // Legacy Exceptions: 60% with improvement plan
    // TODO: Add legacy modules here as needed
    // Each entry requires:
    // - Documented current state
    // - Improvement plan with timeline
    // - QE approval
    // ----------------------------------------
    // Example:
    // './src/legacy/old-module/': {
    //   branches: 60,
    //   functions: 60,
    //   lines: 60,
    //   statements: 60,
    // },
  },

  // ============================================
  // ADDITIONAL CONFIGURATION
  // ============================================

  // Clear mocks between tests
  clearMocks: true,

  // Restore mocks after each test
  restoreMocks: true,

  // Verbose output for CI
  verbose: true,

  // Test timeout
  testTimeout: 10000,

  // Detect open handles (async operations not cleaned up)
  detectOpenHandles: true,

  // Force exit after tests complete
  forceExit: true,

  // Fail tests on console warnings/errors
  // Uncomment to enforce clean console output
  // errorOnDeprecated: true,

  // Globals for TypeScript
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.json',
    },
  },
};
