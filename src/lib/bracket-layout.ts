import { KnockoutRound, Match, Round } from '@/types/tournament';

export interface BracketNode {
  matchId: string;
  round: Round;
  x: number;
  y: number;
  team1Id: string;
  team2Id: string;
  winnerId: string | null;
}

export interface BracketConnector {
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export type Orientation = 'horizontal' | 'vertical';

const NODE_W = 180;
const NODE_H = 72;
const H_GAP = 120;
const V_GAP = 40;

const roundOrder: Round[] = ['ro32', 'ro16', 'quarter', 'semi', 'third_place', 'final'];

function getWinner(match: Match): string | null {
  if (match.score === null) return null;
  const [s1, s2] = match.score.p ?? match.score.et ?? match.score.ft;
  if (s1 > s2) return match.team1Id;
  if (s2 > s1) return match.team2Id;
  return null; // draw (shouldn't happen in knockout, but handle gracefully)
}

/**
 * Calculate bracket node positions and connector paths.
 *
 * Horizontal: rounds flow left-to-right. Nodes are columns.
 * Vertical:   rounds flow top-to-bottom. Nodes are rows.
 *
 * Connectors pair consecutive matches: (0,1)→0, (2,3)→1, etc.
 * Third-place match takes losers of both semi-finals.
 */
export function calculateBracketLayout(
  knockout: KnockoutRound[],
): { nodes: BracketNode[]; connectors: BracketConnector[] } {
  // Sort rounds by the standard order, excluding 'group'
  const sorted = roundOrder
    .map((r) => knockout.find((k) => k.round === r))
    .filter(Boolean) as KnockoutRound[];

  const nodes: BracketNode[] = [];
  const connectors: BracketConnector[] = [];

  // Build nodes with positions
  for (let ri = 0; ri < sorted.length; ri++) {
    const round = sorted[ri];
    const matches = round.matches;
    const count = matches.length;

    // Total column height
    const totalH = count * NODE_H + (count - 1) * V_GAP;

    for (let mi = 0; mi < count; mi++) {
      const match = matches[mi];
      const x = ri * (NODE_W + H_GAP);
      const y = mi * (NODE_H + V_GAP) - totalH / 2 + NODE_H / 2;

      nodes.push({
        matchId: match.id,
        round: round.round,
        x,
        y,
        team1Id: match.team1Id,
        team2Id: match.team2Id,
        winnerId: getWinner(match),
      });
    }
  }

  // Build connectors: pair consecutive matches in round N → match in round N+1
  // Standard World Cup bracket: (0,1)→0, (2,3)→1, (4,5)→2, (6,7)→3
  for (let ri = 0; ri < sorted.length - 1; ri++) {
    const fromRound = sorted[ri];
    const toRound = sorted[ri + 1];

    // Skip third_place → final (third_place is a leaf, not a feeder)
    if (fromRound.round === 'third_place') continue;

    const fromNodes = nodes.filter((n) => n.round === fromRound.round);
    const toNodes = nodes.filter((n) => n.round === toRound.round);

    // Pair fromNodes in groups of 2 → one toNode
    for (let pi = 0; pi < fromNodes.length; pi += 2) {
      const toIdx = pi / 2;
      if (toIdx >= toNodes.length) break;

      const toNode = toNodes[toIdx];

      // Connector from each feeder to the target
      for (let fi = pi; fi < pi + 2 && fi < fromNodes.length; fi++) {
        const fromNode = fromNodes[fi];
        connectors.push({
          from: { x: fromNode.x + NODE_W, y: fromNode.y + NODE_H / 2 },
          to: { x: toNode.x, y: toNode.y + NODE_H / 2 },
        });
      }
    }
  }

  // Semi-final losers → third_place
  const semiNodes = nodes.filter((n) => n.round === 'semi');
  const thirdNode = nodes.find((n) => n.round === 'third_place');

  if (semiNodes.length === 2 && thirdNode) {
    for (const semi of semiNodes) {
      connectors.push({
        from: { x: semi.x + NODE_W, y: semi.y + NODE_H / 2 },
        to: { x: thirdNode.x, y: thirdNode.y + NODE_H / 2 },
      });
    }
  }

  return { nodes, connectors };
}

/**
 * Transpose a horizontal layout to vertical by swapping (x, y).
 * Used for mobile responsive flip.
 */
export function transposeLayout(
  layout: { nodes: BracketNode[]; connectors: BracketConnector[] },
): { nodes: BracketNode[]; connectors: BracketConnector[] } {
  return {
    nodes: layout.nodes.map((n) => ({ ...n, x: n.y, y: n.x })),
    connectors: layout.connectors.map((c) => ({
      from: { x: c.from.y, y: c.from.x },
      to: { x: c.to.y, y: c.to.x },
    })),
  };
}
