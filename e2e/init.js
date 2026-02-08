/**
 * Detox Test Initialization
 *
 * This file runs before each test file.
 * Sets up common Detox configuration and test utilities.
 *
 * Note: This is a skeleton for framework evaluation.
 * TODO: Configure with actual app settings.
 */

const { device, expect, element, by, waitFor } = require('detox');

// Increase default timeout for E2E tests
jest.setTimeout(120000);

// Test credentials (override with environment variables in CI)
const TEST_USER = process.env.TEST_USER || 'test@example.com';
const TEST_PASS = process.env.TEST_PASS || 'testpass123';

// Export for use in test files
global.TEST_USER = TEST_USER;
global.TEST_PASS = TEST_PASS;

// Common setup before all tests in a file
beforeAll(async () => {
  // Launch app - Detox handles app installation
  await device.launchApp({
    newInstance: true,
    permissions: {
      // TODO: Add required permissions for the app
      // notifications: 'YES',
      // camera: 'YES',
    },
  });
});

// Reset state before each test
beforeEach(async () => {
  // Reload React Native to reset JavaScript state
  // This is faster than relaunching the app
  await device.reloadReactNative();
});

// Cleanup after all tests in a file
afterAll(async () => {
  // Optional: Terminate app after tests
  // await device.terminateApp();
});

/**
 * Helper: Wait for element with custom timeout
 * Wraps Detox waitFor with clearer syntax
 */
global.waitForElement = async (matcher, timeoutMs = 5000) => {
  await waitFor(element(matcher))
    .toBeVisible()
    .withTimeout(timeoutMs);
};

/**
 * Helper: Login with test credentials
 * Reusable across test files that need authenticated state
 *
 * TODO: Update selectors to match actual app elements
 */
global.loginWithTestUser = async () => {
  await element(by.text('Sign In')).tap();
  await element(by.id('email_input')).typeText(TEST_USER);
  await element(by.id('password_input')).typeText(TEST_PASS);
  await element(by.text('Login')).tap();
  await waitFor(element(by.text('Dashboard')))
    .toBeVisible()
    .withTimeout(10000);
};
