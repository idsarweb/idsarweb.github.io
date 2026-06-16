import { describe, it, expect } from 'vitest';
import {
  getGroupStandings,
  getOverallRanking,
  getTeamStandingColor,
  getActiveTournament,
} from './tournament-store';
import { normalizeTournament } from '@/lib/normalize';
import rawData from '@/../data/worldcup-2018.json';

const tournament = normalizeTournament(rawData);

describe('getGroupStandings', () => {
  it('computes group A correctly', () => {
    const standings = getGroupStandings(tournament, 'A');
    expect(standings[0].teamId).toBe('URU');
    expect(standings[0].points).toBe(9);
    expect(standings[0].goalDifference).toBe(5);

    expect(standings[1].teamId).toBe('RUS');
    expect(standings[1].points).toBe(6);
    expect(standings[1].goalDifference).toBe(4);

    expect(standings[2].teamId).toBe('KSA');
    expect(standings[2].points).toBe(3);
    expect(standings[2].goalDifference).toBe(-5);

    expect(standings[3].teamId).toBe('EGY');
    expect(standings[3].points).toBe(0);
    expect(standings[3].goalDifference).toBe(-4);
  });

  it('breaks ties by goal difference then goals for', () => {
    // Group B: Spain and Portugal both 5 pts; Spain has better GD
    const standings = getGroupStandings(tournament, 'B');
    const spain = standings.find((s) => s.teamId === 'ESP')!;
    const portugal = standings.find((s) => s.teamId === 'POR')!;
    expect(spain.position).toBeLessThan(portugal.position);
    expect(spain.goalDifference).toBeGreaterThanOrEqual(portugal.goalDifference);
  });
});

describe('getOverallRanking', () => {
  it('ranks France as champion (1st)', () => {
    const ranking = getOverallRanking(tournament);
    const france = ranking.find((r) => r.teamId === 'FRA')!;
    expect(france.position).toBe(1);
    expect(france.label).toBe('Champion');
  });

  it('ranks Croatia as runner-up (2nd)', () => {
    const ranking = getOverallRanking(tournament);
    const croatia = ranking.find((r) => r.teamId === 'CRO')!;
    expect(croatia.position).toBe(2);
    expect(croatia.label).toBe('Runner-up');
  });

  it('ranks Belgium as 3rd place', () => {
    const ranking = getOverallRanking(tournament);
    const belgium = ranking.find((r) => r.teamId === 'BEL')!;
    expect(belgium.position).toBe(3);
    expect(belgium.label).toBe('3rd Place');
  });

  it('puts knockout teams above group-stage eliminated teams', () => {
    const ranking = getOverallRanking(tournament);
    const knockoutTeam = ranking.find((r) => r.label === 'Round of 16');
    const groupTeam = ranking.find((r) => r.label === 'Group Stage');
    if (knockoutTeam && groupTeam) {
      expect(knockoutTeam.position).toBeLessThan(groupTeam.position);
    }
  });
});

describe('getTeamStandingColor', () => {
  it('returns gold for champion', () => {
    expect(getTeamStandingColor(tournament, 'FRA')).toBe('gold');
  });
  it('returns silver for runner-up', () => {
    expect(getTeamStandingColor(tournament, 'CRO')).toBe('silver');
  });
  it('returns bronze for 3rd place', () => {
    expect(getTeamStandingColor(tournament, 'BEL')).toBe('bronze');
  });
  it('returns participant for a round-of-16 team', () => {
    expect(getTeamStandingColor(tournament, 'ARG')).toBe('participant');
  });
  it('returns non-participant for a team not in the tournament', () => {
    expect(getTeamStandingColor(tournament, 'USA')).toBe('non-participant');
  });
  it('returns non-participant when tournament is null', () => {
    expect(getTeamStandingColor(null, 'FRA')).toBe('non-participant');
  });
});

describe('getActiveTournament', () => {
  it('selects tournament for the current year', () => {
    const state = {
      tournaments: new Map([[2018, tournament]]),
      selectedYear: 2018,
    };
    expect(getActiveTournament(state)).toBe(tournament);
  });

  it('returns null when year not loaded', () => {
    const state = {
      tournaments: new Map([[2018, tournament]]),
      selectedYear: 2022,
    };
    expect(getActiveTournament(state)).toBeNull();
  });
});
