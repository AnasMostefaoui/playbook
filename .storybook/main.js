/**
 * Storybook Main Configuration
 *
 * This configuration sets up Storybook for React Native with:
 * - TypeScript/TSX story support
 * - On-device controls for interactive prop editing
 * - On-device actions for event logging
 * - Accessibility addon for a11y testing
 *
 * Installation:
 * npm install @storybook/react-native @storybook/addon-ondevice-controls \
 *   @storybook/addon-ondevice-actions @storybook/addon-a11y
 */

module.exports = {
  stories: [
    '../src/**/*.stories.@(js|jsx|ts|tsx)',
  ],

  addons: [
    // Interactive props controls panel
    '@storybook/addon-ondevice-controls',

    // Event/action logging panel
    '@storybook/addon-ondevice-actions',

    // Accessibility testing with axe-core
    // Shows a11y violations, warnings, and passes
    '@storybook/addon-a11y',
  ],

  // React Native specific configuration
  framework: {
    name: '@storybook/react-native',
    options: {},
  },

  // Optional: Configure TypeScript
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => {
        // Filter out node_modules props
        if (prop.parent) {
          return !prop.parent.fileName.includes('node_modules');
        }
        return true;
      },
    },
  },
};
