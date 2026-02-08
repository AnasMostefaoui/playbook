/**
 * Storybook Preview Configuration
 *
 * Global decorators, parameters, and configurations
 * applied to all stories.
 */

import { View } from 'react-native';

/**
 * Global decorators wrap all stories.
 * Add providers, theme wrappers, etc. here.
 */
export const decorators = [
  // Container decorator - adds consistent padding
  (Story) => (
    <View style={{ flex: 1, padding: 16 }}>
      <Story />
    </View>
  ),

  // Theme provider decorator (uncomment and configure for your app)
  // (Story) => (
  //   <ThemeProvider theme={defaultTheme}>
  //     <Story />
  //   </ThemeProvider>
  // ),
];

/**
 * Global parameters applied to all stories.
 */
export const parameters = {
  // Controls addon configuration
  controls: {
    // Show full control descriptions
    expanded: true,
    // Sort controls alphabetically
    sort: 'alpha',
  },

  // Actions addon configuration
  actions: {
    // Automatically log props that match these patterns
    argTypesRegex: '^on[A-Z].*',
  },

  // Accessibility addon configuration
  a11y: {
    // Element to run accessibility checks on
    // Defaults to story root element
    element: '#storybook-root',

    // axe-core configuration
    config: {
      rules: [
        // Enable color contrast checks
        { id: 'color-contrast', enabled: true },

        // Ensure touch targets meet minimum size (44x44px)
        { id: 'target-size', enabled: true },
      ],
    },

    // Options for axe.run()
    options: {
      // Run all WCAG 2.1 Level AA rules
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    },

    // Manual review items (won't fail automatically)
    manual: false,
  },

  // Viewport configuration for mobile preview
  viewport: {
    defaultViewport: 'mobile1',
  },

  // Background colors for preview
  backgrounds: {
    default: 'light',
    values: [
      { name: 'light', value: '#ffffff' },
      { name: 'dark', value: '#1a1a1a' },
      { name: 'gray', value: '#f5f5f5' },
    ],
  },
};

/**
 * Global arg types applied to all stories.
 * Define common prop patterns here.
 */
export const argTypes = {
  // Disable automatic controls for children prop
  children: {
    control: false,
  },
};
