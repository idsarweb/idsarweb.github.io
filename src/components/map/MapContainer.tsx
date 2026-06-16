'use client';

import { useRouter } from "next/navigation";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { useState, useCallback, useMemo } from "react";
import { useTournamentStore, getOverallRanking } from "@/stores/tournament-store";
import { standingColors } from "@/lib/colors";
import { resolveIso } from "@/lib/iso-overrides";
import { TeamTooltip } from "./TeamTooltip";
import { MapLegend } from "./MapLegend";

const topoUrl = "/maps/world-110m.json";

export function MapContainer() {
  const router = useRouter();
  const tournament = useTournamentStore((s) => s.tournament);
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

  const teamByIso = useMemo(() => {
    if (!tournament) return new Map<string, { id: string; name: string; isoAlpha3: string; flagEmoji?: string; position: number; label: string }>();
    const map = new Map<string, { id: string; name: string; isoAlpha3: string; flagEmoji?: string; position: number; label: string }>();
    for (const t of tournament.teams) {
      const r = ranking.get(t.id);
      map.set(resolveIso(t.isoAlpha3), { ...t, position: r?.position ?? 99, label: r?.label ?? 'Group Stage' });
    }
    return map;
  }, [tournament, ranking]);

  const handleMove = useCallback(
    (geo: { properties: Record<string, unknown> }, event: React.MouseEvent) => {
      const iso: string | undefined = geo.properties.ISO_A3 as string | undefined;
      if (!iso || !tournament) return;
      const team = teamByIso.get(iso) ?? null;
      if (team) {
        setHoveredTeamId(team.id);
        setTooltip({ team, x: event.clientX + 12, y: event.clientY + 12 });
      } else {
        setHoveredTeamId(null);
        setTooltip({ team: null, x: 0, y: 0 });
      }
    },
    [tournament, teamByIso, setHoveredTeamId]
  );

  const handleLeave = useCallback(() => {
    setHoveredTeamId(null);
    setTooltip({ team: null, x: 0, y: 0 });
  }, [setHoveredTeamId]);

  const handleClick = useCallback(
    (geo: { properties: Record<string, unknown> }) => {
      const iso: string | undefined = geo.properties.ISO_A3 as string | undefined;
      if (!iso || !tournament) return;
      const team = teamByIso.get(iso);
      if (team) {
        router.push(`/tabla?highlight=${team.id}`);
      }
    },
    [tournament, teamByIso, router]
  );

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] bg-midnight overflow-hidden">
      <ComposableMap
        projectionConfig={{ scale: 147, center: [0, 20] }}
        style={{ width: "100%", height: "100%" }}
      >
        <Geographies geography={topoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const g = geo as { properties: Record<string, unknown>; rsmKey: string };
              const iso: string | undefined = g.properties.ISO_A3 as string | undefined;
              const team = iso ? teamByIso.get(iso) : undefined;
              let fill = standingColors["non-participant"];
              if (team) {
                if (team.position === 1) fill = standingColors.gold;
                else if (team.position === 2) fill = standingColors.silver;
                else if (team.position === 3) fill = standingColors.bronze;
                else if (team.position <= 16) fill = standingColors.participant;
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
                    hover: { outline: "none", fill: team ? "#D4AF37" : fill, opacity: 0.85 },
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
