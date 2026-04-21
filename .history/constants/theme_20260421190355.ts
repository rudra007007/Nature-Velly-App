export const colors = {

  // Brand
  primary: '#F97316',        // orange-500
  primaryDark: '#EA580C',    // orange-600 (pressed state)
  primaryLight: '#FFF7ED',   // orange-50 (subtle backgrounds)

  // Backgrounds
  background: '#0F0F0F',     // main screen background
  surface: '#1A1A1A',        // cards, bottom sheets
  surface2: '#242424',       // nested elements, inputs

  // Text
  textPrimary: '#F5F5F5',    // headings, main text
  textSecondary: '#A3A3A3',  // subtitles, descriptions
  textMuted: '#525252',      // placeholders, hints
  textInverse: '#0F0F0F',    // text on orange buttons

  // Status
  success: '#22C55E',        // green
  warning: '#EAB308',        // yellow
  error: '#EF4444',          // red

  // Borders
  border: '#2A2A2A',         // input & card borders
  divider: '#1F1F1F',        // list separators

} as const

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const