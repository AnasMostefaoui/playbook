# Component Catalog Strategy

This document defines our approach to component documentation using Storybook for React Native.

## Purpose and Goals

### Why a Component Catalog?

A component catalog provides:

1. **Browse all UI components in isolation** - No app navigation needed to see a component
2. **Interactive props documentation** - Explore component API with controls
3. **All component states visible** - Loading, error, empty, filled, disabled states in one place
4. **Design/QA review without full app** - Stakeholders can review components independently
5. **Accessibility validation** - a11y addon catches violations early in development

### Who Benefits?

| Role | Benefit |
|------|---------|
| **Developers** | Find existing components, understand APIs, avoid duplication |
| **Designers** | Review implementations match designs |
| **QE** | Verify component states without complex app setup |
| **New team members** | Learn component library quickly |

## Why Storybook over Visual Regression

We use Storybook for component documentation, NOT automated visual regression testing.

### Problems with Pixel-Diffing

| Issue | Impact |
|-------|--------|
| **Flaky comparisons** | Animations, font rendering, dynamic content cause false positives |
| **Baseline management** | Constant baseline updates create toil |
| **CI-blocking diffs** | Minor changes block deployments |
| **Screenshot storage** | Large image files bloat repository |

### Storybook Approach

| Aspect | How Storybook Helps |
|--------|---------------------|
| **Interactive review** | Human reviewers see components in context |
| **On-demand comparison** | Compare when needed, not every build |
| **Living documentation** | Stories are always up-to-date with code |
| **Accessibility focus** | a11y addon provides actionable feedback |

> **Philosophy:** Human review when needed beats automated pixel comparison that cries wolf.

## Tool Selection

### Core Tools

| Package | Purpose |
|---------|---------|
| `@storybook/react-native` | Storybook core for React Native |
| `@storybook/addon-ondevice-controls` | Interactive props editing |
| `@storybook/addon-ondevice-actions` | Event logging for callbacks |

### Accessibility Testing

| Package | Purpose |
|---------|---------|
| `@storybook/addon-a11y` | Accessibility testing with axe-core |

The a11y addon runs axe-core checks on each story:
- Color contrast validation
- Missing labels and roles
- Keyboard navigation issues
- Screen reader compatibility

## What to Document in Storybook

### Required Stories

| Component Type | Storybook Required? | Reason |
|----------------|---------------------|--------|
| **Design system primitives** | Yes | Foundation components need documentation |
| **Shared components** | Yes | Components used across features need visibility |
| **Components with 3+ states** | Yes | Complex state machines need visual documentation |
| **Components with a11y requirements** | Yes | Verify accessibility in isolation |

### Optional Stories

| Component Type | Storybook Recommended? | Reason |
|----------------|------------------------|--------|
| **Feature-specific components** | Recommended | Useful for design review |
| **Simple wrappers** | Optional | Low value, add if helpful |
| **Layout components** | Optional | May be useful for layout debugging |

### Not Needed

| Component Type | Why Skip |
|----------------|----------|
| **HOCs/Render props** | Test through consuming components |
| **Context providers** | Test effects in stories that use them |
| **Pure utilities** | Unit tests are sufficient |

## File Organization

### Directory Structure

```
src/components/Button/
├── Button.tsx              # Component implementation
├── Button.test.tsx         # Behavior tests (RNTL)
└── Button.stories.tsx      # Component catalog (Storybook)

src/features/video/
├── VideoCard.tsx
├── VideoCard.test.tsx      # Behavior tests
└── VideoCard.stories.tsx   # Component catalog
```

### File Naming

| File | Purpose | Tool |
|------|---------|------|
| `*.tsx` | Component implementation | - |
| `*.test.tsx` | Behavior verification | RNTL + Jest |
| `*.stories.tsx` | Visual documentation | Storybook |

## Story Naming Convention

Stories should cover all component variations and states.

### Naming Pattern

| Story Name | What It Shows |
|------------|---------------|
| `Default` | Primary use case, happy path |
| `Loading` | Loading/buffering state |
| `Disabled` | Disabled interaction state |
| `Error` | Error state with message |
| `Empty` | Empty/no-data state |
| `Primary` / `Secondary` | Style variants |
| `LongText` | Text overflow handling |
| `RTL` | Right-to-left layout |

### Example Stories for Button

```typescript
// Button.stories.tsx
export default {
  title: 'Components/Button',
  component: Button,
};

export const Default = {};
export const Primary = { args: { variant: 'primary' } };
export const Secondary = { args: { variant: 'secondary' } };
export const Disabled = { args: { disabled: true } };
export const Loading = { args: { loading: true } };
export const LongText = { args: { children: 'This is a very long button label' } };
```

## Accessibility Testing with a11y Addon

### What It Checks

The a11y addon runs axe-core against each story:

| Check | What It Validates |
|-------|-------------------|
| **Color contrast** | Text meets WCAG AA contrast ratios |
| **Touch targets** | Interactive elements have 44px minimum |
| **Labels** | Form inputs have associated labels |
| **Roles** | Semantic roles are correct |
| **Focus** | Focus indicators are visible |

### Viewing Results

1. Open Storybook
2. Select a story
3. Open "Accessibility" panel
4. View violations, passes, and incomplete checks

### Handling Violations

| Severity | Action |
|----------|--------|
| **Critical** | Fix before merge |
| **Serious** | Fix before merge |
| **Moderate** | Fix or document exception |
| **Minor** | Improve when possible |

### Common Fixes

| Violation | Fix |
|-----------|-----|
| Missing accessible label | Add `accessibilityLabel` prop |
| Low color contrast | Adjust colors to meet 4.5:1 ratio |
| Missing role | Add `accessibilityRole` prop |
| Touch target too small | Increase touchable area to 44x44px |

## When to Write Stories

### Always Write Stories For

- [ ] New design system components (Button, Input, Card, etc.)
- [ ] New shared components used in multiple features
- [ ] Components with complex state machines (3+ distinct states)
- [ ] Components with specific accessibility requirements

### Consider Writing Stories For

- [ ] Feature components with multiple variants
- [ ] Components that appear in design reviews
- [ ] Bug fixes that revealed missing state documentation

### Don't Need Stories For

- [ ] One-off layout containers
- [ ] Simple wrapper components
- [ ] Context providers
- [ ] Utility components with no visual output

## Story Template

```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { ComponentName } from './ComponentName';

const meta: Meta<typeof ComponentName> = {
  title: 'Category/ComponentName',
  component: ComponentName,
  parameters: {
    // Optional: disable controls for specific stories
  },
  argTypes: {
    // Define controls for props
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof ComponentName>;

// Default story (required)
export const Default: Story = {};

// Variant stories
export const Primary: Story = {
  args: {
    variant: 'primary',
  },
};

// State stories
export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

// Edge case stories
export const LongText: Story = {
  args: {
    children: 'This is an extremely long piece of text that tests wrapping',
  },
};
```

## Integration with Development Workflow

### When Creating Components

1. Create component implementation (`Component.tsx`)
2. Create stories for visual documentation (`Component.stories.tsx`)
3. Create tests for behavior verification (`Component.test.tsx`)
4. Review in Storybook before PR

### When Reviewing PRs

1. Check if new/modified components have stories
2. Review component states in Storybook
3. Verify a11y addon shows no violations
4. Confirm design matches implementation

### When Fixing Bugs

1. Add missing story that reproduces the bug state
2. Fix the bug
3. Verify story now shows correct behavior

---

*Last updated: 2026-02-08*
*See also: [Unit Test Guide](./unit-test-guide.md), [Integration Testing](./integration-testing.md)*
