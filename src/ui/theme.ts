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
  /** A recipe that can't be started now. */
  disabledText: '#A59A8E',
  primary: '#B06A45',
  /** Warm sand behind terracotta text (22 Dec: it was a rose tint, Leon didn't like it). */
  primarySoft: '#EFE6D8',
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
  /** The dark "chalkboard" of the recipe being cooked (card on This week, bar above the tabs). */
  board: '#2A2420',
  onBoard: '#FBF7F1',
  boardMuted: '#E3DACD',
  boardTrack: '#51463D',
  /** A chosen part of the board. */
  boardRaised: '#3B332D',
  boardGreen: '#9DBB6A',
  boardGreenText: '#C3D6A0',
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

/** Colours of the recipe letters in the kitchen check, in order; all dark enough for white text. */
export const badgeColors = ['#8A4E2C', '#55702C', '#3F6470', '#7A5A0C', '#6B4560'] as const;

/** The chosen tab or filter: a terracotta ring means "you are here"; full terracotta is only for buttons to tap. */
export const activeRing = { backgroundColor: colors.surface, borderColor: colors.primary } as const;
