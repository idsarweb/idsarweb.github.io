export interface Team {
  id: string;
  name: string;
  isoAlpha3: string;
  flagEmoji?: string;
}

export interface Score {
  ft: [number, number];
  et?: [number, number];
  p?: [number, number];
}

export interface Match {
  id: string;
  round: Round;
  date: string;
  team1Id: string;
  team2Id: string;
  score: Score | null;
  group?: string;
  num: number;
}

export type Round = 'group' | 'ro32' | 'ro16' | 'quarter' | 'semi' | 'third_place' | 'final';

export interface Group {
  name: string;
  teams: string[];
  matches: Match[];
}

export interface KnockoutRound {
  name: string;
  round: Round;
  matches: Match[];
}

export interface Tournament {
  name: string;
  year: number;
  host: string;
  teams: Team[];
  groups: Group[];
  knockout: KnockoutRound[];
}

export interface TeamStanding {
  teamId: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface OverallRankingEntry {
  position: number;
  teamId: string;
  label: string;
}

export type StandingColor = 'gold' | 'silver' | 'bronze' | 'participant' | 'non-participant';
