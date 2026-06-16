import { Tournament, Match, Round, Group, KnockoutRound, Team } from '@/types/tournament';
import { getCountryInfo } from './country-map';

interface RawHistoricalMatch {
  round: string;
  date: string;
  team1: string;
  team2: string;
  score: {
    ft: [number, number];
    ht?: [number, number];
    et?: [number, number];
    p?: [number, number];
  };
  group?: string;
  ground?: string;
}

interface RawHistoricalData {
  name: string;
  matches: RawHistoricalMatch[];
}

function resolveRound(roundName: string): Round | null {
  const lower = roundName.toLowerCase();

  if (lower.startsWith('group') && lower.includes('play-off')) {
    // Group play-offs are intra-group tiebreakers
    return 'group';
  }

  // Knockout rounds
  if (lower === 'round of 16') return 'ro16';

  if (lower.includes('quarter') || lower.includes('quarterfinals')) return 'quarter';

  if (lower.includes('semi') || lower.includes('semifinals')) return 'semi';

  if (
    lower.includes('third') ||
    lower.includes('3rd') ||
    lower === 'match for third place'
  ) {
    return 'third_place';
  }

  if (lower === 'final') return 'final';

  // Special historical rounds
  if (lower === 'final round') return 'final'; // 1950 round-robin final

  // Early World Cups had knockout formats with no group stage.
  // Treat "Preliminary round" and plain "First round" as ro16.
  if (lower === 'preliminary round' || lower === 'first round') return 'ro16';

  return null;
}

function toMatch(raw: RawHistoricalMatch, round: Round, idx: number): Match {
  const score: Match['score'] = {
    ft: raw.score.ft,
  };
  if (raw.score.et) {
    score.et = raw.score.et;
  }
  if (raw.score.p) {
    score.p = raw.score.p;
  }
  return {
    id: `m-${round}-${idx}`,
    round,
    date: raw.date,
    team1Id: raw.team1,
    team2Id: raw.team2,
    score,
    group: raw.group,
    num: idx,
  };
}

/**
 * Normalize a flat openfootball historical JSON into a structured Tournament.
 *
 * @param raw — raw data from `data/historical/{year}.json`
 * @param year — World Cup year (used to extract host when absent)
 */
export function normalizeHistorical(raw: RawHistoricalData, year: number): Tournament {
  const allMatches = raw.matches;

  // 1. Build team list from unique participants
  const teamNames = new Set<string>();
  for (const m of allMatches) {
    teamNames.add(m.team1);
    teamNames.add(m.team2);
  }

  const teams: Team[] = Array.from(teamNames).map((name) => {
    const info = getCountryInfo(name);
    return {
      id: info.isoAlpha3,
      name,
      isoAlpha3: info.isoAlpha3,
      flagEmoji: info.flagEmoji,
    };
  });

  // Pre-1974 there was no Round-of-16; early years had different knockout names.
  // Some editions (1934, 1938) had NO group stage at all.
  const hasGroupField = allMatches.some((m) => m.group);

  // 2. Separate group-stage and knockout matches
  const groupMatches: Match[] = [];
  const knockoutMatches: Map<Round, Match[]> = new Map();

  for (let i = 0; i < allMatches.length; i++) {
    const rawMatch = allMatches[i];

    // Skip canceled/abandoned matches with no score
    if (!rawMatch.score || !Array.isArray(rawMatch.score.ft)) {
      continue;
    }

    const explicitGroup = rawMatch.group;

    if (explicitGroup) {
      groupMatches.push(toMatch(rawMatch, 'group', i));
      continue;
    }

    const resolved = resolveRound(rawMatch.round);
    if (resolved) {
      const round = resolved;
      const list = knockoutMatches.get(round) ?? [];
      list.push(toMatch(rawMatch, round, i));
      knockoutMatches.set(round, list);
    } else {
      // If we can't resolve the round, treat it as group match for safety
      groupMatches.push(toMatch(rawMatch, 'group', i));
    }
  }

  // 3. Build Group[] — cluster groupMatches by `group` field (e.g. "Group A")
  const groupBuckets = new Map<string, Match[]>();
  for (const m of groupMatches) {
    // Some very old tournaments (1934, 1938) don't have group field at all.
    // In that case they are effectively all knockout — leave groups empty.
    const bucketKey = m.group ?? '__nogroup__';
    const list = groupBuckets.get(bucketKey) ?? [];
    list.push(m);
    groupBuckets.set(bucketKey, list);
  }

  const groups: Group[] = [];
  for (const [bucketKey, matches] of groupBuckets) {
    if (bucketKey === '__nogroup__') continue;

    const teamIds = new Set<string>();
    for (const m of matches) {
      teamIds.add(m.team1Id);
      teamIds.add(m.team2Id);
    }

    groups.push({
      name: bucketKey.replace(/^Group\s+/i, ''),
      teams: Array.from(teamIds),
      matches,
    });
  }

  // Ensure groups are sorted A, B, C...
  groups.sort((a, b) => {
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  // 4. Build KnockoutRound[]
  const roundOrder: Round[] = ['ro16', 'quarter', 'semi', 'third_place', 'final'];
  const knockout: KnockoutRound[] = [];

  for (const round of roundOrder) {
    const matches = knockoutMatches.get(round);
    if (!matches || matches.length === 0) continue;

    // Sort by date ascending for bracket order consistency
    matches.sort((a, b) => a.date.localeCompare(b.date));

    const labelMap: Record<string, string> = {
      ro16: 'Round of 16',
      quarter: 'Quarter-finals',
      semi: 'Semi-finals',
      third_place: 'Match for third place',
      final: 'Final',
    };

    knockout.push({
      name: labelMap[round],
      round,
      matches,
    });
  }

  // Derive host from tournament name if possible, otherwise fallback to country map heuristic
  const host = deriveHost(raw.name, year);

  return {
    name: raw.name,
    year,
    host,
    teams,
    groups,
    knockout,
  };
}

const hostMap: Record<number, string> = {
  1930: 'Uruguay', 1934: 'Italy', 1938: 'France', 1950: 'Brazil',
  1954: 'Switzerland', 1958: 'Sweden', 1962: 'Chile', 1966: 'England',
  1970: 'Mexico', 1974: 'West Germany', 1978: 'Argentina', 1982: 'Spain',
  1986: 'Mexico', 1990: 'Italy', 1994: 'USA', 1998: 'France',
  2002: 'South Korea / Japan', 2006: 'Germany', 2010: 'South Africa',
  2014: 'Brazil', 2018: 'Russia', 2022: 'Qatar',
};

function deriveHost(_name: string, year: number): string {
  return hostMap[year] ?? 'Unknown';
}
