'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import { linkHorizontal, linkVertical } from 'd3-shape';
import { useTournamentStore, getKnockoutMatches, getActiveTournament } from '@/stores/tournament-store';
import {
  calculateBracketLayout,
  transposeLayout,
  BracketNode as BracketNodeData,
  BracketConnector as BracketConnectorData,
  Orientation,
} from '@/lib/bracket-layout';
import { Match, Team } from '@/types/tournament';

/* ------------------------------------------------------------------ */
/*  BracketNode — ticket-stub match card                               */
/* ------------------------------------------------------------------ */

interface BracketNodeProps {
  node: BracketNodeData;
  match: Match;
  team1: Team | undefined;
  team2: Team | undefined;
}

function BracketNode({ node, match, team1, team2 }: BracketNodeProps) {
  const isFuture = match.score === null;
  const [s1, s2] = isFuture
    ? [null, null]
    : (match.score!.p ?? match.score!.et ?? match.score!.ft);
  const isWinner = (teamId: string) => !isFuture && node.winnerId === teamId;

  return (
    <foreignObject
      x={node.x}
      y={node.y}
      width={180}
      height={72}
      className="overflow-visible"
    >
      <div
        className="bg-stadium border border-neutral-gray/20 rounded-l-lg rounded-r-sm
                   shadow-sm px-3 py-2 h-full flex flex-col justify-center
                   font-body text-xs"
      >
        {/* Team 1 */}
        <div className="flex items-center justify-between">
          <span className={`truncate max-w-[100px] font-display ${isWinner(match.team1Id) ? 'font-bold text-gold' : ''}`}>
            {team1?.flagEmoji} {team1?.name ?? match.team1Id}
          </span>
          <span className={`font-mono tabular-nums ${isWinner(match.team1Id) ? 'text-gold font-bold' : 'text-midnight/70'}`}>
            {isFuture ? '—' : s1}
          </span>
        </div>

        {/* Team 2 */}
        <div className="flex items-center justify-between mt-1">
          <span className={`truncate max-w-[100px] font-display ${isWinner(match.team2Id) ? 'font-bold text-gold' : ''}`}>
            {team2?.flagEmoji} {team2?.name ?? match.team2Id}
          </span>
          <span className={`font-mono tabular-nums ${isWinner(match.team2Id) ? 'text-gold font-bold' : 'text-midnight/70'}`}>
            {isFuture ? '—' : s2}
          </span>
        </div>

        {/* Extra time / penalties indicator */}
        {!isFuture && (match.score!.et || match.score!.p) && (
          <div className="text-[10px] text-neutral-gray mt-0.5">
            {match.score!.p ? `(${match.score!.p[0]}-${match.score!.p[1]} pen)` :
             match.score!.et ? `(aet)` : null}
          </div>
        )}
      </div>
    </foreignObject>
  );
}

/* ------------------------------------------------------------------ */
/*  BracketConnector — d3-shape link curve in Gold Trophy              */
/* ------------------------------------------------------------------ */

interface BracketConnectorProps {
  connector: BracketConnectorData;
  orientation: Orientation;
}

function BracketConnector({ connector, orientation }: BracketConnectorProps) {
  const linkGen = orientation === 'horizontal' ? linkHorizontal : linkVertical;

  const path = linkGen<{ source: [number, number]; target: [number, number] }, [number, number]>()
    .source((d) => d.source)
    .target((d) => d.target)
    .x((d) => d[0])
    .y((d) => d[1])({
    source: [connector.from.x, connector.from.y],
    target: [connector.to.x, connector.to.y],
  });

  return (
    <path
      d={path ?? ''}
      fill="none"
      stroke="#D4AF37"
      strokeWidth={2}
      strokeOpacity={0.6}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  BracketStage — round label + column/row wrapper                    */
/* ------------------------------------------------------------------ */

const roundLabels: Record<string, string> = {
  ro32: 'Round of 32',
  ro16: 'Round of 16',
  quarter: 'Quarter-finals',
  semi: 'Semi-finals',
  third_place: '3rd Place',
  final: 'Final',
};

interface BracketStageProps {
  round: string;
  label: string;
  x: number;
  y: number;
  orientation: Orientation;
}

function BracketStage({ label, x, y, orientation }: BracketStageProps) {
  const isHorizontal = orientation === 'horizontal';
  return (
    <g>
      <text
        x={isHorizontal ? x : y}
        y={isHorizontal ? y - 20 : x - 20}
        textAnchor="middle"
        className="font-display text-xs fill-midnight/60 uppercase tracking-wider"
      >
        {label}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  TournamentBracket — orchestrator                                   */
/* ------------------------------------------------------------------ */

function TournamentBracket() {
  const tournaments = useTournamentStore((s) => s.tournaments);
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const tournament = getActiveTournament(tournaments, selectedYear);
  const containerRef = useRef<HTMLDivElement>(null);
  const [orientation, setOrientation] = useState<Orientation>('horizontal');

  useEffect(() => {
    const check = () => {
      setOrientation(window.innerWidth < 768 ? 'vertical' : 'horizontal');
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const teamMap = useMemo(() => {
    if (!tournament) return new Map<string, Team>();
    return new Map(tournament.teams.map((t) => [t.id, t]));
  }, [tournament]);

  const matchMap = useMemo(() => {
    if (!tournament) return new Map<string, Match>();
    const all = getKnockoutMatches(tournament);
    return new Map(all.map((m) => [m.id, m]));
  }, [tournament]);

  const layout = useMemo(() => {
    if (!tournament) return null;
    const raw = calculateBracketLayout(tournament.knockout);
    return orientation === 'vertical' ? transposeLayout(raw) : raw;
  }, [tournament, orientation]);

  // Round positions for stage labels — computed unconditionally
  const roundPositions = useMemo(() => {
    if (!layout) return new Map<string, { x: number; y: number }>();
    const map = new Map<string, { x: number; y: number }>();
    for (const n of layout.nodes) {
      if (!map.has(n.round)) {
        map.set(n.round, { x: n.x, y: n.y });
      }
    }
    return map;
  }, [layout]);

  if (!tournament || !layout) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stadium rounded w-1/3" />
          <div className="h-64 bg-stadium rounded" />
        </div>
      </div>
    );
  }

  // Compute SVG viewport
  const isHorizontal = orientation === 'horizontal';
  const allX = layout.nodes.map((n) => n.x);
  const allY = layout.nodes.map((n) => n.y);
  const minX = Math.min(...allX) - 20;
  const minY = Math.min(...allY) - 40;
  const maxX = Math.max(...allX) + 200;
  const maxY = Math.max(...allY) + 40;
  const svgW = maxX - minX;
  const svgH = maxY - minY;

  return (
    <div
      ref={containerRef}
      className={isHorizontal ? 'overflow-x-auto' : 'overflow-y-auto'}
    >
      <svg
        viewBox={`${minX} ${minY} ${svgW} ${svgH}`}
        className="w-full"
        style={{ minHeight: isHorizontal ? 500 : svgH }}
      >
        {/* Stage labels */}
        {Array.from(roundPositions.entries()).map(([round, pos]) => (
          <BracketStage
            key={round}
            round={round}
            label={roundLabels[round] ?? round}
            x={pos.x}
            y={pos.y}
            orientation={orientation}
          />
        ))}

        {/* Connectors (behind nodes) */}
        {layout.connectors.map((c, i) => (
          <BracketConnector key={i} connector={c} orientation={orientation} />
        ))}

        {/* Match nodes */}
        {layout.nodes.map((node) => {
          const match = matchMap.get(node.matchId);
          if (!match) return null;
          return (
            <BracketNode
              key={node.matchId}
              node={node}
              match={match}
              team1={teamMap.get(match.team1Id)}
              team2={teamMap.get(match.team2Id)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export default TournamentBracket;
