export const Colors = {
  primary: '#007AFF',
  secondary: '#5856D6',
  success: '#34C759',
  warning: '#FF9500',
  danger: '#FF3B30',
  
  background: '#FFFFFF',
  backgroundSecondary: '#F5F5F5',
  
  text: {
    primary: '#000000',
    secondary: '#666666',
    tertiary: '#999999',
    inverse: '#FFFFFF',
  },
  
  border: {
    light: '#E0E0E0',
    medium: '#CCCCCC',
    dark: '#999999',
  },
  
  tab: {
    active: '#007AFF',
    inactive: '#999999',
  },
  
  shadow: {
    color: '#000000',
    opacity: 0.1,
  },
} as const;

export type ColorType = typeof Colors;
