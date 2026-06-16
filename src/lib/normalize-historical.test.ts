import { describe, it, expect } from 'vitest';
import { normalizeHistorical } from './normalize-historical';

function makeRaw(matches: unknown[]) {
  return { name: 'Test Cup', matches };
}

describe('normalizeHistorical', () => {
  it('derives groups from group field', () => {
    const raw = makeRaw([
      { round: 'Matchday 1', date: '2022-01-01', team1: 'A', team2: 'B', score: { ft: [1, 0] }, group: 'Group A' },
      { round: 'Matchday 1', date: '2022-01-01', team1: 'C', team2: 'D', score: { ft: [2, 1] }, group: 'Group A' },
      { round: 'Matchday 1', date: '2022-01-01', team1: 'E', team2: 'F', score: { ft: [0, 0] }, group: 'Group B' },
    ]);
    const t = normalizeHistorical(raw, 2022);
    expect(t.groups).toHaveLength(2);
    expect(t.groups[0].name).toBe('A');
    expect(t.groups[0].teams).toContain('A');
    expect(t.groups[0].teams).toContain('B');
    expect(t.groups[1].name).toBe('B');
  });

  it('identifies knockout rounds correctly', () => {
    const raw = makeRaw([
      { round: 'Matchday 1', date: '2022-01-01', team1: 'A', team2: 'B', score: { ft: [1, 0] }, group: 'Group A' },
      { round: 'Round of 16', date: '2022-01-15', team1: 'A', team2: 'B', score: { ft: [2, 1] } },
      { round: 'Quarter-finals', date: '2022-01-18', team1: 'A', team2: 'C', score: { ft: [3, 0] } },
      { round: 'Semi-finals', date: '2022-01-21', team1: 'A', team2: 'D', score: { ft: [1, 0] } },
      { round: 'Final', date: '2022-01-25', team1: 'A', team2: 'E', score: { ft: [2, 2], et: [3, 2] } },
    ]);
    const t = normalizeHistorical(raw, 2022);
    expect(t.knockout.map((r) => r.round)).toEqual(['ro16', 'quarter', 'semi', 'final']);
    const final = t.knockout.find((r) => r.round === 'final')!;
    expect(final.matches[0].score.et).toEqual([3, 2]);
  });

  it('resolves third place match variants', () => {
    const raw = makeRaw([
      { round: 'Match for third place', date: '2022-01-24', team1: 'A', team2: 'B', score: { ft: [1, 0] } },
      { round: 'Third place match', date: '2022-01-24', team1: 'C', team2: 'D', score: { ft: [2, 0] } },
      { round: 'Third-place match', date: '2022-01-24', team1: 'E', team2: 'F', score: { ft: [0, 1] } },
    ]);
    const t = normalizeHistorical(raw, 2022);
    expect(t.knockout).toHaveLength(1);
    expect(t.knockout[0].round).toBe('third_place');
    expect(t.knockout[0].matches).toHaveLength(3);
  });

  it('skips canceled matches without a score', () => {
    const raw = makeRaw([
      { round: 'First round', date: '1938-01-01', team1: 'Sweden', team2: 'Austria', status: 'canceled' },
      { round: 'First round', date: '1938-01-02', team1: 'France', team2: 'Belgium', score: { ft: [3, 1] } },
    ]);
    const t = normalizeHistorical(raw, 1938);
    expect(t.teams.map((tm) => tm.name)).not.toContain('Austria');
    expect(t.teams.map((tm) => tm.name)).toContain('France');
    expect(t.knockout[0].matches).toHaveLength(1);
  });

  it('handles early WC with no group stage as pure knockout', () => {
    const raw = makeRaw([
      { round: 'Preliminary round', date: '1934-01-01', team1: 'Italy', team2: 'USA', score: { ft: [7, 1] } },
      { round: 'Quarter-finals', date: '1934-01-05', team1: 'Italy', team2: 'Spain', score: { ft: [1, 0] } },
      { round: 'Semi-finals', date: '1934-01-10', team1: 'Italy', team2: 'Austria', score: { ft: [1, 0] } },
      { round: 'Final', date: '1934-01-15', team1: 'Italy', team2: 'Czechoslovakia', score: { ft: [2, 1], et: [2, 1] } },
    ]);
    const t = normalizeHistorical(raw, 1934);
    expect(t.groups).toHaveLength(0);
    const rounds = t.knockout.map((r) => r.round);
    expect(rounds).toContain('ro16');
    expect(rounds).toContain('quarter');
    expect(rounds).toContain('semi');
    expect(rounds).toContain('final');
  });

  it('maps team names to ISO codes and flags', () => {
    const raw = makeRaw([
      { round: 'Final', date: '2022-01-01', team1: 'France', team2: 'Argentina', score: { ft: [3, 3], p: [2, 4] } },
    ]);
    const t = normalizeHistorical(raw, 2022);
    const france = t.teams.find((tm) => tm.name === 'France')!;
    expect(france.isoAlpha3).toBe('FRA');
    expect(france.flagEmoji).toBe('🇫🇷');
    expect(france.id).toBe('FRA');

    const argentina = t.teams.find((tm) => tm.name === 'Argentina')!;
    expect(argentina.isoAlpha3).toBe('ARG');
  });

  it('maps historical names to successor ISOs', () => {
    const raw = makeRaw([
      { round: 'Final', date: '1974-01-01', team1: 'West Germany', team2: 'Netherlands', score: { ft: [2, 1] } },
    ]);
    const t = normalizeHistorical(raw, 1974);
    const wg = t.teams.find((tm) => tm.name === 'West Germany')!;
    expect(wg.isoAlpha3).toBe('DEU');
    expect(wg.id).toBe('DEU');
  });
});
