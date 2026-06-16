export const isoOverrides: Record<string, string> = {
  URY: 'URY',
  PRT: 'PRT',
  CHE: 'CHE',
  CRI: 'CRI',
  GBR: 'GBR',
  HRV: 'HRV',
  SAU: 'SAU',
  DNK: 'DNK',
  DEU: 'DEU',
  KOR: 'KOR',
};

export function resolveIso(teamIso: string): string {
  return isoOverrides[teamIso] ?? teamIso;
}
