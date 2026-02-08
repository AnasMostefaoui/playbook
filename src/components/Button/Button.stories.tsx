/**
 * Button Component Stories
 *
 * Example design system component showing:
 * - Variant stories (Primary, Secondary, Outline)
 * - State stories (Disabled, Loading)
 * - Edge case stories (LongText)
 *
 * These stories serve as both documentation and a11y verification.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';

/**
 * Example Button component for demonstration.
 * In production, import your actual Button component.
 */
interface ButtonProps {
  /** Button text content */
  children: string;
  /** Visual style variant */
  variant?: 'primary' | 'secondary' | 'outline';
  /** Disables the button */
  disabled?: boolean;
  /** Shows loading spinner */
  loading?: boolean;
  /** Press handler */
  onPress?: () => void;
}

function Button({
  children,
  variant = 'primary',
  disabled = false,
  loading = false,
  onPress,
}: ButtonProps) {
  const buttonStyles = [
    styles.button,
    variant === 'primary' && styles.primary,
    variant === 'secondary' && styles.secondary,
    variant === 'outline' && styles.outline,
    disabled && styles.disabled,
  ];

  const textStyles = [
    styles.text,
    variant === 'outline' && styles.outlineText,
    disabled && styles.disabledText,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={children}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? '#007AFF' : '#ffffff'}
          accessibilityLabel="Loading"
        />
      ) : (
        <Text style={textStyles}>{children}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44, // Accessibility: minimum touch target
    minWidth: 44,
  },
  primary: {
    backgroundColor: '#007AFF',
  },
  secondary: {
    backgroundColor: '#5856D6',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  disabled: {
    backgroundColor: '#C7C7CC',
    borderColor: '#C7C7CC',
  },
  text: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  outlineText: {
    color: '#007AFF',
  },
  disabledText: {
    color: '#8E8E93',
  },
});

/**
 * Story metadata
 */
const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    // Centered layout for button stories
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline'],
      description: 'Visual style variant',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables button interaction',
    },
    loading: {
      control: 'boolean',
      description: 'Shows loading spinner',
    },
    onPress: {
      action: 'pressed',
      description: 'Called when button is pressed',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

/**
 * Default button appearance.
 * Primary variant with standard text.
 */
export const Default: Story = {
  args: {
    children: 'Button',
  },
};

/**
 * Primary variant - main call to action.
 * Use for the most important action on a screen.
 */
export const Primary: Story = {
  args: {
    children: 'Primary Button',
    variant: 'primary',
  },
};

/**
 * Secondary variant - alternative actions.
 * Use for secondary actions alongside primary.
 */
export const Secondary: Story = {
  args: {
    children: 'Secondary Button',
    variant: 'secondary',
  },
};

/**
 * Outline variant - low emphasis actions.
 * Use for tertiary actions or cancel buttons.
 */
export const Outline: Story = {
  args: {
    children: 'Outline Button',
    variant: 'outline',
  },
};

/**
 * Disabled state - interaction blocked.
 * Shows reduced visual emphasis.
 */
export const Disabled: Story = {
  args: {
    children: 'Disabled Button',
    disabled: true,
  },
};

/**
 * Loading state - async action in progress.
 * Shows spinner, blocks interaction.
 */
export const Loading: Story = {
  args: {
    children: 'Loading Button',
    loading: true,
  },
};

/**
 * Long text - tests text wrapping/truncation.
 * Verifies button handles edge case content.
 */
export const LongText: Story = {
  args: {
    children: 'This is an extremely long button label that tests wrapping behavior',
  },
};

/**
 * All variants - comparison view.
 * Shows all button variants side by side.
 */
export const AllVariants: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      <Button onPress={() => {}}>Primary</Button>
      <Button variant="secondary" onPress={() => {}}>Secondary</Button>
      <Button variant="outline" onPress={() => {}}>Outline</Button>
      <Button disabled onPress={() => {}}>Disabled</Button>
      <Button loading onPress={() => {}}>Loading</Button>
    </View>
  ),
};
