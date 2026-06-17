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
  ro32Cyan: '#06B6D4',
  groupGray: '#6B7280',
} as const;

/** Color per round reached — works for completed and active tournaments. */
export const roundColors: Record<string, string> = {
  'Champion': palette.goldTrophy,
  'Runner-up': palette.silver,
  '3rd Place': palette.bronze,
  '4th Place': palette.cardRed,
  'Quarter-finals': palette.quarterAmber,
  'Round of 16': palette.ro16Blue,
  'Round of 32': palette.ro32Cyan,
  'Group Stage': palette.groupGray,
  'TBD': palette.lightGray,
};

/** Legacy alias — kept for backward compat with tournament-store selectors. */
export const standingColors: Record<string, string> = {
  gold: palette.goldTrophy,
  silver: palette.silver,
  bronze: palette.bronze,
  participant: palette.neutralGray,
  'non-participant': palette.lightGray,
};
