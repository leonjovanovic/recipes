/** Colors used across the app. Neutral placeholders until Leon picks the palette (Mela-based samples). */
export const colors = {
  background: '#FAFAF8',
  surface: '#FFFFFF',
  border: '#E8E6E1',
  text: '#1F1F1F',
  textMuted: '#6B6B6B',
  primary: '#3A3A3A',
  red: '#C8352A',
} as const;

/** Spacing steps in pixels. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

/** Corner radius in pixels. */
export const radius = { sm: 8, md: 14, lg: 22 } as const;

/** Font sizes in pixels. */
export const fontSize = { sm: 13, md: 15, lg: 18, xl: 24, xxl: 30 } as const;
