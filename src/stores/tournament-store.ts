import { create } from 'zustand';
import {
  Tournament,
  TeamStanding,
  OverallRankingEntry,
  StandingColor,
  Match,
} from '@/types/tournament';

interface TournamentState {
  tournaments: Map<number, Tournament>;
  selectedYear: number;
  availableYears: number[];
  hoveredTeamId: string | null;
  selectedTeamId: string | null;
  loadAllTournaments: (data: Map<number, Tournament>) => void;
  updateTournament: (year: number, tournament: Tournament) => void;
  setSelectedYear: (year: number) => void;
  setHoveredTeamId: (id: string | null) => void;
  setSelectedTeamId: (id: string | null) => void;
}

export const useTournamentStore = create<TournamentState>((set) => ({
  tournaments: new Map(),
  selectedYear: 2022,
  availableYears: [],
  hoveredTeamId: null,
  selectedTeamId: null,
  loadAllTournaments: (data) => {
    const years = Array.from(data.keys()).sort((a, b) => b - a);
    set({ tournaments: data, availableYears: years });
  },
  setSelectedYear: (year) => set({ selectedYear: year }),
  updateTournament: (year, tournament) =>
    set((state) => {
      const next = new Map(state.tournaments);
      next.set(year, tournament);
      return { tournaments: next };
    }),
  setHoveredTeamId: (id) => set({ hoveredTeamId: id }),
  setSelectedTeamId: (id) => set({ selectedTeamId: id }),
}));

/** Active tournament derived from selectedYear. */
export function getActiveTournament(
  tournaments: Map<number, Tournament>,
  selectedYear: number,
): Tournament | null {
  return tournaments.get(selectedYear) ?? null;
}

/* ---------- selectors ---------- */

export function getGroupStandings(tournament: Tournament | null, groupName: string): TeamStanding[] {
  if (!tournament) return [];
  const group = tournament.groups.find((g) => g.name === groupName);
  if (!group) return [];

  const stats = new Map<
    string,
    { played: number; won: number; drawn: number; lost: number; gf: number; ga: number }
  >();

  for (const teamId of group.teams) {
    stats.set(teamId, { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0 });
  }

  for (const m of group.matches) {
    if (m.score === null) continue;
    const [s1, s2] = m.score.ft;
    const t1 = stats.get(m.team1Id)!;
    const t2 = stats.get(m.team2Id)!;
    t1.played++;
    t2.played++;
    t1.gf += s1;
    t1.ga += s2;
    t2.gf += s2;
    t2.ga += s1;

    if (s1 > s2) {
      t1.won++;
      t2.lost++;
    } else if (s2 > s1) {
      t2.won++;
      t1.lost++;
    } else {
      t1.drawn++;
      t2.drawn++;
    }
  }

  const standings: TeamStanding[] = group.teams.map((teamId) => {
    const s = stats.get(teamId)!;
    const gd = s.gf - s.ga;
    const pts = s.won * 3 + s.drawn;
    return {
      teamId,
      position: 0,
      played: s.played,
      won: s.won,
      drawn: s.drawn,
      lost: s.lost,
      goalsFor: s.gf,
      goalsAgainst: s.ga,
      goalDifference: gd,
      points: pts,
    };
  });

  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });

  standings.forEach((s, i) => {
    s.position = i + 1;
  });

  return standings;
}

export function getOverallRanking(tournament: Tournament | null): OverallRankingEntry[] {
  if (!tournament) return [];

  // Determine final placement per team
  const placement = new Map<
    string,
    { roundDepth: number; knockoutOrder: number; groupPoints: number }
  >();

  for (const team of tournament.teams) {
    placement.set(team.id, { roundDepth: 0, knockoutOrder: 0, groupPoints: 0 });
  }

  // Calculate group points
  for (const g of tournament.groups) {
    const standings = getGroupStandings(tournament, g.name);
    for (const s of standings) {
      const p = placement.get(s.teamId)!;
      p.groupPoints = s.points;
    }
  }

  // Knockout depth
  const roundDepth: Record<string, number> = {
    ro32: 0,
    ro16: 1,
    quarter: 2,
    semi: 3,
    third_place: 4,
    final: 5,
  };

  for (const round of tournament.knockout) {
    const depth = roundDepth[round.round] ?? 0;
    for (const m of round.matches) {
      const winner = getWinner(m);
      if (!winner) continue;
      const [s1, s2] = winner;
      if (s1 > s2) {
        // team1 advances
        const p = placement.get(m.team2Id)!;
        if (p.knockoutOrder < depth) p.knockoutOrder = depth;
      } else if (s2 > s1) {
        const p = placement.get(m.team1Id)!;
        if (p.knockoutOrder < depth) p.knockoutOrder = depth;
      }
    }
  }

  // Final winner
  const final = tournament.knockout.find((r) => r.round === 'final');
  if (final?.matches.length) {
    const m = final.matches[0];
    const winner = getWinner(m);
    if (winner) {
      const [s1, s2] = winner;
      const winnerId = s1 > s2 ? m.team1Id : m.team2Id;
      const runnerId = s1 > s2 ? m.team2Id : m.team1Id;
      placement.get(winnerId)!.knockoutOrder = 10;
      placement.get(runnerId)!.knockoutOrder = 9;
    }
  }

  const third = tournament.knockout.find((r) => r.round === 'third_place');
  if (third?.matches.length) {
    const m = third.matches[0];
    const winner = getWinner(m);
    if (winner) {
      const [s1, s2] = winner;
      const winnerId = s1 > s2 ? m.team1Id : m.team2Id;
      placement.get(winnerId)!.knockoutOrder = 8;
      const loserId = s1 > s2 ? m.team2Id : m.team1Id;
      placement.get(loserId)!.knockoutOrder = 7;
    }
  }

  const entries = tournament.teams.map((t) => {
    const p = placement.get(t.id)!;
    return { teamId: t.id, ...p };
  });

  entries.sort((a, b) => {
    if (b.knockoutOrder !== a.knockoutOrder) return b.knockoutOrder - a.knockoutOrder;
    return b.groupPoints - a.groupPoints;
  });

  // Assign label based on actual knockoutOrder depth, not array position.
  // This works for completed tournaments AND active ones (all 0 → all TBD/Group Stage).
  const orderToLabel: Record<number, string> = {
    10: 'Champion',
    9: 'Runner-up',
    8: '3rd Place',
    7: '4th Place',
    5: 'Quarter-finals',
    4: 'Quarter-finals',
    3: 'Semi-finals',
    2: 'Quarter-finals',
    1: 'Round of 16',
    0: 'Group Stage',
  };

  return entries.map((e, i) => {
    const label = orderToLabel[e.knockoutOrder] ?? (e.groupPoints > 0 ? 'Group Stage' : 'TBD');
    return {
      position: i + 1,
      teamId: e.teamId,
      label,
    };
  });
}

export function getKnockoutMatches(tournament: Tournament | null): Match[] {
  if (!tournament) return [];
  return tournament.knockout.flatMap((r) => r.matches);
}

export function getTeamStandingColor(
  tournament: Tournament | null,
  teamId: string
): StandingColor {
  if (!tournament) return 'non-participant';
  const team = tournament.teams.find((t) => t.id === teamId);
  if (!team) return 'non-participant';

  const ranking = getOverallRanking(tournament);
  const entry = ranking.find((r) => r.teamId === teamId);
  if (!entry) return 'participant';

  if (entry.label === 'TBD') return 'non-participant';
  if (entry.position === 1) return 'gold';
  if (entry.position === 2) return 'silver';
  if (entry.position === 3) return 'bronze';
  if (entry.position <= 16) return 'participant';
  return 'non-participant';
}

function getWinner(match: Match): [number, number] | null {
  if (match.score === null) return null;
  if (match.score.p) return match.score.p;
  if (match.score.et) return match.score.et;
  return match.score.ft;
}
