import { describe, it, expect } from 'vitest';
import {
  calculateBracketLayout,
  transposeLayout,
} from '@/lib/bracket-layout';
import { KnockoutRound, Match, Round } from '@/types/tournament';

function makeMatch(
  id: string,
  round: Round,
  team1: string,
  team2: string,
  s1: number,
  s2: number,
  extra?: { et?: [number, number]; p?: [number, number] },
): Match {
  return {
    id,
    round,
    date: '2018-01-01',
    team1Id: team1,
    team2Id: team2,
    score: { ft: [s1, s2], ...extra },
    num: parseInt(id.replace('m-', ''), 10),
  };
}

// Simplified 8-team knockout: 4 QF → 2 SF → 1 Final + 1 3rd
const mockKnockout: KnockoutRound[] = [
  {
    name: 'Quarter-finals',
    round: 'quarter',
    matches: [
      makeMatch('m-1', 'quarter', 'A', 'B', 2, 1),
      makeMatch('m-2', 'quarter', 'C', 'D', 0, 3),
      makeMatch('m-3', 'quarter', 'E', 'F', 1, 1, { p: [4, 3] }),
      makeMatch('m-4', 'quarter', 'G', 'H', 2, 0),
    ],
  },
  {
    name: 'Semi-finals',
    round: 'semi',
    matches: [
      makeMatch('m-5', 'semi', 'A', 'D', 1, 2),
      makeMatch('m-6', 'semi', 'E', 'G', 3, 1),
    ],
  },
  {
    name: 'Third Place',
    round: 'third_place',
    matches: [
      makeMatch('m-7', 'third_place', 'A', 'G', 0, 2),
    ],
  },
  {
    name: 'Final',
    round: 'final',
    matches: [
      makeMatch('m-8', 'final', 'D', 'E', 1, 0),
    ],
  },
];

describe('calculateBracketLayout', () => {
  it('produces one node per match', () => {
    const { nodes } = calculateBracketLayout(mockKnockout);
    expect(nodes).toHaveLength(8); // 4 QF + 2 SF + 1 3rd + 1 Final
  });

  it('assigns correct rounds to nodes', () => {
    const { nodes } = calculateBracketLayout(mockKnockout);
    const rounds = nodes.map((n) => n.round);
    expect(rounds.filter((r) => r === 'quarter')).toHaveLength(4);
    expect(rounds.filter((r) => r === 'semi')).toHaveLength(2);
    expect(rounds.filter((r) => r === 'third_place')).toHaveLength(1);
    expect(rounds.filter((r) => r === 'final')).toHaveLength(1);
  });

  it('detects winners correctly', () => {
    const { nodes } = calculateBracketLayout(mockKnockout);
    const byId = new Map(nodes.map((n) => [n.matchId, n]));

    expect(byId.get('m-1')!.winnerId).toBe('A');  // 2-1
    expect(byId.get('m-2')!.winnerId).toBe('D');  // 0-3
    expect(byId.get('m-3')!.winnerId).toBe('E');  // pens 4-3
    expect(byId.get('m-4')!.winnerId).toBe('G');  // 2-0
    expect(byId.get('m-5')!.winnerId).toBe('D');  // 1-2
    expect(byId.get('m-6')!.winnerId).toBe('E');  // 3-1
    expect(byId.get('m-7')!.winnerId).toBe('G');  // 0-2
    expect(byId.get('m-8')!.winnerId).toBe('D');  // 1-0
  });

  it('generates connectors between consecutive rounds', () => {
    const { connectors } = calculateBracketLayout(mockKnockout);

    // QF → SF: 4 QF nodes paired into 2 SF nodes = 4 connectors
    // SF → Final: 2 SF nodes → 1 Final = 2 connectors
    // SF → 3rd: 2 SF nodes → 1 3rd = 2 connectors
    // Total: 8 connectors
    expect(connectors).toHaveLength(8);
  });

  it('positions nodes in increasing x for horizontal layout', () => {
    const { nodes } = calculateBracketLayout(mockKnockout);

    const quarterNodes = nodes.filter((n) => n.round === 'quarter');
    const semiNodes = nodes.filter((n) => n.round === 'semi');
    const finalNode = nodes.find((n) => n.round === 'final')!;

    // Quarter x < Semi x < Final x
    const maxQX = Math.max(...quarterNodes.map((n) => n.x));
    const minSX = Math.min(...semiNodes.map((n) => n.x));
    expect(maxQX).toBeLessThan(minSX);
    expect(minSX).toBeLessThan(finalNode.x);
  });
});

describe('transposeLayout', () => {
  it('swaps x and y for all nodes', () => {
    const layout = calculateBracketLayout(mockKnockout);
    const transposed = transposeLayout(layout);

    for (let i = 0; i < layout.nodes.length; i++) {
      expect(transposed.nodes[i].x).toBe(layout.nodes[i].y);
      expect(transposed.nodes[i].y).toBe(layout.nodes[i].x);
    }
  });

  it('swaps x and y for all connectors', () => {
    const layout = calculateBracketLayout(mockKnockout);
    const transposed = transposeLayout(layout);

    for (let i = 0; i < layout.connectors.length; i++) {
      expect(transposed.connectors[i].from.x).toBe(layout.connectors[i].from.y);
      expect(transposed.connectors[i].from.y).toBe(layout.connectors[i].from.x);
      expect(transposed.connectors[i].to.x).toBe(layout.connectors[i].to.y);
      expect(transposed.connectors[i].to.y).toBe(layout.connectors[i].to.x);
    }
  });

  it('preserves node count and match IDs', () => {
    const layout = calculateBracketLayout(mockKnockout);
    const transposed = transposeLayout(layout);

    expect(transposed.nodes).toHaveLength(layout.nodes.length);
    expect(transposed.connectors).toHaveLength(layout.connectors.length);

    const originalIds = layout.nodes.map((n) => n.matchId).sort();
    const transposedIds = transposed.nodes.map((n) => n.matchId).sort();
    expect(transposedIds).toEqual(originalIds);
  });
});
