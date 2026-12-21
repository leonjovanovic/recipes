/**
 * Colors used across the app: "Warm kitchen" (Leon's pick, 20 Dec). The accent is a muted
 * terracotta (21 Dec; coral read as red, a bright orange was too flashy). Red is only for stop,
 * cancel and errors. White on `primary` is 4.2:1.
 */
export const colors = {
  background: '#FBF7F1',
  surface: '#FFFFFF',
  border: '#EDE5D8',
  neutralSoft: '#F1EADF',
  neutralText: '#625850',
  sand: '#EFE6D8',
  doneBlock: '#CFC6BA',
  text: '#2A2420',
  textMuted: '#7A6E64',
  primary: '#B06A45',
  primarySoft: '#F3E3D8',
  primaryText: '#8A4E2C',
  /** Small labels like "BIG POT · HEAT 9". */
  label: '#9A4A12',
  onPrimary: '#FFFFFF',
  green: '#6B8A3A',
  greenSoft: '#E7EEDD',
  greenText: '#4E6328',
  amberSoft: '#FAEEDA',
  amberText: '#854F0B',
  amberLight: '#E9C48F',
  red: '#B3261E',
  redLine: '#E5B2AC',
} as const;

/** Font families (loaded in the root layout): Fraunces for titles, DM Sans for everything else. */
export const fonts = {
  title: 'Fraunces_500Medium',
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
} as const;

/** Spacing steps in pixels. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

/** Corner radius in pixels. */
export const radius = { sm: 8, md: 14, lg: 22 } as const;

/** Font sizes in pixels. */
export const fontSize = { sm: 13, md: 15, lg: 18, xl: 24, xxl: 30 } as const;
