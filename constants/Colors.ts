/**
 * Color palette inspired by nature
 * https://colorhunt.co/palette/f6f0d7c5d89d9cab8489986d
 */

const tintColorLight = '#89986D'; // Dark sage green
const tintColorDark = '#C5D89D'; // Light sage green

export const Colors = {
  light: {
    // Base colors from palette
    cream: '#F6F0D7',
    lightSage: '#C5D89D',
    sage: '#9CAB88',
    darkSage: '#89986D',
    
    // Theme mappings
    text: '#1C1C1E',
    secondaryText: '#6C6C70',
    background: '#F6F0D7',
    cardBackground: '#FFFFFF',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    
    // Button colors
    primary: '#89986D',
    primaryText: '#FFFFFF',
    secondary: '#9CAB88',
    secondaryText: '#FFFFFF',
    ghost: 'transparent',
    ghostText: '#89986D',
    disabled: '#C5D89D',
    disabledText: '#A8B39A',
    
    // Borders and dividers
    border: '#E5E5EA',
    divider: '#C5D89D',
    
    // Status colors
    success: '#89986D',
    error: '#D14B4B',
    warning: '#E4A853',
    info: '#9CAB88',
  },
  dark: {
    // Base colors from palette (adjusted for dark mode)
    cream: '#2C2C2E',
    lightSage: '#C5D89D',
    sage: '#9CAB88',
    darkSage: '#89986D',
    
    // Theme mappings
    text: '#F6F0D7',
    secondaryText: '#AEAEB2',
    background: '#1C1C1E',
    cardBackground: '#2C2C2E',
    tint: tintColorDark,
    icon: '#9D9D9D',
    tabIconDefault: '#9D9D9D',
    tabIconSelected: tintColorDark,
    
    // Button colors
    primary: '#89986D',
    primaryText: '#FFFFFF',
    secondary: '#9CAB88',
    secondaryText: '#FFFFFF',
    ghost: 'transparent',
    ghostText: '#C5D89D',
    disabled: '#4A4A4C',
    disabledText: '#6C6C70',
    
    // Borders and dividers
    border: '#38383A',
    divider: '#89986D',
    
    // Status colors
    success: '#9CAB88',
    error: '#FF6B6B',
    warning: '#FFB84D',
    info: '#C5D89D',
  },
};

export type ColorScheme = keyof typeof Colors;

