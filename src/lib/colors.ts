export const palette = {
  pitchGreen: '#0A4D2E',
  stadiumWhite: '#F4F6F8',
  goldTrophy: '#FFD700',
  cardRed: '#C8102E',
  midnightBlue: '#1A1A2E',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  neutralGray: '#9CA3AF',
  lightGray: '#E5E7EB',
  quarterAmber: '#F59E0B',
  ro16Blue: '#3B82F6',
  groupGray: '#6B7280',
} as const;

export const standingColors: Record<string, string> = {
  gold: palette.goldTrophy,
  silver: palette.silver,
  bronze: palette.bronze,
  fourth: palette.cardRed,
  quarter: palette.quarterAmber,
  ro16: palette.ro16Blue,
  group: palette.groupGray,
  'non-participant': palette.lightGray,
};
