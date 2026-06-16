import { Tournament, Match, Round } from '@/types/tournament';

interface RawMatch {
  num: number;
  date: string;
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  score1et?: number;
  score2et?: number;
  score1p?: number;
  score2p?: number;
  group?: string;
}

interface RawGroup {
  name: string;
  teams: string[];
  matches: RawMatch[];
}

interface RawKnockoutRound {
  name: string;
  round: string;
  matches: RawMatch[];
}

interface RawTournament {
  name: string;
  year: number;
  host: string;
  teams: { id: string; name: string; isoAlpha3: string; flagEmoji?: string }[];
  groups: RawGroup[];
  knockout: RawKnockoutRound[];
}

function toMatch(raw: RawMatch, round: Round): Match {
  const score: Match['score'] = {
    ft: [raw.score1, raw.score2],
  };
  if (raw.score1et !== undefined && raw.score2et !== undefined) {
    score.et = [raw.score1et, raw.score2et];
  }
  if (raw.score1p !== undefined && raw.score2p !== undefined) {
    score.p = [raw.score1p, raw.score2p];
  }
  return {
    id: `m-${raw.num}`,
    round,
    date: raw.date,
    team1Id: raw.team1,
    team2Id: raw.team2,
    score,
    group: raw.group,
    num: raw.num,
  };
}

const roundMap: Record<string, Round> = {
  group: 'group',
  ro16: 'ro16',
  quarter: 'quarter',
  semi: 'semi',
  third_place: 'third_place',
  final: 'final',
};

export function normalizeTournament(raw: RawTournament): Tournament {
  return {
    name: raw.name,
    year: raw.year,
    host: raw.host,
    teams: raw.teams.map(t => ({
      id: t.id,
      name: t.name,
      isoAlpha3: t.isoAlpha3,
      flagEmoji: t.flagEmoji,
    })),
    groups: raw.groups.map(g => ({
      name: g.name,
      teams: g.teams,
      matches: g.matches.map(m => toMatch(m, 'group')),
    })),
    knockout: raw.knockout.map(k => ({
      name: k.name,
      round: roundMap[k.round] ?? k.round as Round,
      matches: k.matches.map(m => toMatch(m, roundMap[k.round] ?? k.round as Round)),
    })),
  };
}
