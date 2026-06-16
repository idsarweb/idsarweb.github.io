/**
 * Name-based overrides for TopoJSON country matching.
 * The world-110m.json we use only has a `name` property (no ISO_A3).
 * These map tournament team names to the exact TopoJSON country name.
 */
export const nameOverrides: Record<string, string> = {
  England: 'United Kingdom',
  Nigeria: 'Nigeria',
  'South Korea': 'South Korea',
  'United States': 'United States of America',
};

export function resolveTopoName(teamName: string): string {
  return nameOverrides[teamName] ?? teamName;
}
