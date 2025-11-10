/**
 * UI Constants
 * Centralized constants for colors, shadows, and other UI values
 */

// Modal styling
export const MODAL_STYLES = {
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  },
} as const;

// Text colors for light backgrounds (like modals)
export const MODAL_TEXT_COLORS = {
  primary: '#1a1a1a',
  secondary: '#666666',
  white: '#ffffff',
  whiteTranslucent: 'rgba(255, 255, 255, 0.8)',
} as const;

// Border colors
export const BORDER_COLORS = {
  dark: 'rgba(0, 0, 0, 0.3)',
  light: 'rgba(255, 255, 255, 0.2)',
} as const;

// Shadow definitions
export const SHADOWS = {
  modal: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
  dropdown: '0 4px 20px rgba(0, 0, 0, 0.15)',
  debug: '0 8px 32px 0 rgba(0, 0, 0, 0.15)',
} as const;

// Grid guidelines colors
export const GRID_COLORS = {
  line: 'rgba(0, 150, 255, 0.15)',
} as const;

// Accent colors for selected states
export const ACCENT_COLORS = {
  primary: '#3b82f6',
  white: '#fff',
} as const;

// Icon size constraints
export const ICON_SIZE_CONSTRAINTS = {
  min: 16,
  max: 64,
  step: 8,
  default: 32,
} as const;
