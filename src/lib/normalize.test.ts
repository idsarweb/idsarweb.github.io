import { describe, it, expect } from 'vitest';
import { normalizeTournament } from './normalize';

const raw = {
  name: 'Test Cup',
  year: 2022,
  host: 'Testland',
  teams: [
    { id: 'T1', name: 'Team 1', isoAlpha3: 'AAA' },
    { id: 'T2', name: 'Team 2', isoAlpha3: 'BBB' },
  ],
  groups: [
    {
      name: 'A',
      teams: ['T1', 'T2'],
      matches: [
        { num: 1, date: '2022-01-01', team1: 'T1', team2: 'T2', score1: 2, score2: 1 },
      ],
    },
  ],
  knockout: [
    {
      name: 'Final',
      round: 'final',
      matches: [
        { num: 2, date: '2022-01-15', team1: 'T1', team2: 'T2', score1: 1, score2: 1, score1et: 2, score2et: 1 },
      ],
    },
  ],
};

describe('normalizeTournament', () => {
  it('normalizes basic fields', () => {
    const t = normalizeTournament(raw);
    expect(t.name).toBe('Test Cup');
    expect(t.year).toBe(2022);
    expect(t.host).toBe('Testland');
    expect(t.teams).toHaveLength(2);
  });

  it('normalizes group match score', () => {
    const t = normalizeTournament(raw);
    const match = t.groups[0].matches[0];
    expect(match.id).toBe('m-1');
    expect(match.round).toBe('group');
    expect(match.score.ft).toEqual([2, 1]);
    expect(match.score.et).toBeUndefined();
    expect(match.score.p).toBeUndefined();
  });

  it('normalizes knockout match with extra time', () => {
    const t = normalizeTournament(raw);
    const match = t.knockout[0].matches[0];
    expect(match.id).toBe('m-2');
    expect(match.round).toBe('final');
    expect(match.score.ft).toEqual([1, 1]);
    expect(match.score.et).toEqual([2, 1]);
    expect(match.score.p).toBeUndefined();
  });
});
