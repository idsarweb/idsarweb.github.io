interface TooltipState {
  team: { id: string; name: string; flagEmoji?: string; position: number; label: string; group?: string } | null;
  x: number;
  y: number;
}

function placeLabel(pos: number): string {
  if (pos === 1) return "1st Place";
  if (pos === 2) return "2nd Place";
  if (pos === 3) return "3rd Place";
  return `${pos}th Place`;
}

export function TeamTooltip({ tooltip }: { tooltip: TooltipState }) {
  if (!tooltip.team) return null;
  const { team, x, y } = tooltip;

  return (
    <div
      className="fixed z-50 pointer-events-none bg-midnight/95 border border-gold/40 rounded-lg px-3 py-2 shadow-xl text-sm max-w-xs"
      style={{ left: x, top: y }}
    >
      <div className="flex items-center gap-2">
        <span className="font-display text-base text-stadium">{team.flagEmoji} {team.name}</span>
      </div>
      <div className="text-stadium/80 mt-1">
        {team.position === 1 && (
          <span className="text-gold font-medium">🏆 {placeLabel(team.position)}</span>
        )}
        {team.position === 2 && (
          <span className="text-silver font-medium">🥈 {placeLabel(team.position)}</span>
        )}
        {team.position === 3 && (
          <span className="text-bronze font-medium">🥉 {placeLabel(team.position)}</span>
        )}
        {team.position > 3 && <span>{placeLabel(team.position)}</span>}
        {team.group && (
          <span className="ml-2 text-stadium/60">• Group {team.group}</span>
        )}
      </div>
    </div>
  );
}
