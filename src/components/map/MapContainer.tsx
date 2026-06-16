'use client';

import { useRouter } from "next/navigation";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { useState, useCallback, useMemo } from "react";
import { useTournamentStore, getOverallRanking, getActiveTournament } from "@/stores/tournament-store";
import { standingColors } from "@/lib/colors";
import { resolveTopoName } from "@/lib/name-overrides";
import { TeamTooltip } from "./TeamTooltip";
import { MapLegend } from "./MapLegend";

const topoUrl = "/maps/world-110m.json";

export function MapContainer() {
  const router = useRouter();
  const tournaments = useTournamentStore((s) => s.tournaments);
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const tournament = getActiveTournament(tournaments, selectedYear);
  const setHoveredTeamId = useTournamentStore((s) => s.setHoveredTeamId);

  const [tooltip, setTooltip] = useState<{
    team: { id: string; name: string; flagEmoji?: string; position: number; label: string } | null;
    x: number;
    y: number;
  }>({ team: null, x: 0, y: 0 });

  const ranking = useMemo(() => {
    if (!tournament) return new Map<string, { position: number; label: string }>();
    const list = getOverallRanking(tournament);
    const map = new Map<string, { position: number; label: string }>();
    for (const r of list) {
      map.set(r.teamId, { position: r.position, label: r.label });
    }
    return map;
  }, [tournament]);

  // Map TopoJSON country name → team data (name-based matching)
  const teamByName = useMemo(() => {
    if (!tournament) return new Map<string, { id: string; name: string; flagEmoji?: string; position: number; label: string }>();
    const map = new Map<string, { id: string; name: string; flagEmoji?: string; position: number; label: string }>();
    for (const t of tournament.teams) {
      const r = ranking.get(t.id);
      const topoName = resolveTopoName(t.name);
      map.set(topoName, { id: t.id, name: t.name, flagEmoji: t.flagEmoji, position: r?.position ?? 99, label: r?.label ?? 'Group Stage' });
    }
    return map;
  }, [tournament, ranking]);

  const handleMove = useCallback(
    (geo: { properties: Record<string, unknown> }, event: React.MouseEvent) => {
      const countryName: string | undefined = geo.properties.name as string | undefined;
      if (!countryName || !tournament) return;
      const team = teamByName.get(countryName) ?? null;
      if (team) {
        setHoveredTeamId(team.id);
        setTooltip({ team, x: event.clientX + 12, y: event.clientY + 12 });
      } else {
        setHoveredTeamId(null);
        setTooltip({ team: null, x: 0, y: 0 });
      }
    },
    [tournament, teamByName, setHoveredTeamId]
  );

  const handleLeave = useCallback(() => {
    setHoveredTeamId(null);
    setTooltip({ team: null, x: 0, y: 0 });
  }, [setHoveredTeamId]);

  const handleClick = useCallback(
    (geo: { properties: Record<string, unknown> }) => {
      const countryName: string | undefined = geo.properties.name as string | undefined;
      if (!countryName || !tournament) return;
      const team = teamByName.get(countryName);
      if (team) {
        router.push(`/tabla?highlight=${team.id}`);
      }
    },
    [tournament, teamByName, router]
  );

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] bg-midnight overflow-hidden">
      <ComposableMap
        projectionConfig={{ scale: 200, center: [0, 20] }}
        style={{ width: "100%", height: "100%" }}
      >
        <Geographies geography={topoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const g = geo as { properties: Record<string, unknown>; rsmKey: string };
              const countryName: string | undefined = g.properties.name as string | undefined;
              const team = countryName ? teamByName.get(countryName) : undefined;
              let fill = standingColors["non-participant"];
              if (team) {
                if (team.position === 1) fill = standingColors.gold;
                else if (team.position === 2) fill = standingColors.silver;
                else if (team.position === 3) fill = standingColors.bronze;
                else if (team.position === 4) fill = standingColors.fourth;
                else if (team.position <= 8) fill = standingColors.quarter;
                else if (team.position <= 16) fill = standingColors.ro16;
                else fill = standingColors.group;
              }

              return (
                <Geography
                  key={g.rsmKey}
                  geography={geo}
                  fill={fill}
                  stroke="#1A1A2E"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: "none" },
                    hover: { outline: "none", fill: team ? "#FFD700" : fill, opacity: 0.85 },
                    pressed: { outline: "none" },
                  }}
                  onMouseMove={(event) => handleMove(geo as { properties: Record<string, unknown> }, event)}
                  onMouseLeave={handleLeave}
                  onClick={() => handleClick(geo as { properties: Record<string, unknown> })}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      <TeamTooltip tooltip={tooltip} />
      <MapLegend />
    </div>
  );
}
