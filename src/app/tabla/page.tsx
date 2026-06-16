'use client';

import { useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { useTournamentStore, getActiveTournament } from "@/stores/tournament-store";
import { GroupTable, OverallRanking } from "@/components/table/StandingsComponents";

function TablaContent() {
  const searchParams = useSearchParams();
  const tournaments = useTournamentStore((s) => s.tournaments);
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const tournament = getActiveTournament(tournaments, selectedYear);
  const hoveredTeamId = useTournamentStore((s) => s.hoveredTeamId);
  const selectedTeamId = useTournamentStore((s) => s.selectedTeamId);
  const setSelectedTeamId = useTournamentStore((s) => s.setSelectedTeamId);

  useEffect(() => {
    const highlight = searchParams.get("highlight");
    if (highlight) {
      setSelectedTeamId(highlight);
    } else {
      setSelectedTeamId(null);
    }
  }, [searchParams, setSelectedTeamId]);

  const highlightedTeamId = hoveredTeamId ?? selectedTeamId;

  const teamNames = tournament
    ? new Map(
        tournament.teams.map((t) => [
          t.id,
          { name: t.name, flagEmoji: t.flagEmoji },
        ])
      )
    : new Map<string, { name: string; flagEmoji?: string }>();

  if (!tournament) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stadium rounded w-1/3" />
          <div className="h-64 bg-stadium rounded" />
        </div>
      </div>
    );
  }

  const groups = tournament.groups.map((g) => g.name);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="font-display text-2xl md:text-3xl mb-6 text-midnight">
        Tabla de Posiciones — {tournament.name}
      </h1>

      {/* Mobile: ranking on top */}
      <div className="md:hidden mb-6">
        <OverallRanking
          tournament={tournament}
          highlightedTeamId={highlightedTeamId}
          teamNames={teamNames}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6">
        {/* Left: group tables */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groups.map((group) => (
            <GroupTable
              key={group}
              group={group}
              tournament={tournament}
              highlightedTeamId={highlightedTeamId}
              teamNames={teamNames}
            />
          ))}
        </div>

        {/* Right sidebar: ranking */}
        <div className="hidden md:block">
          <OverallRanking
            tournament={tournament}
            highlightedTeamId={highlightedTeamId}
            teamNames={teamNames}
          />
        </div>
      </div>
    </div>
  );
}

export default function TablaPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-stadium rounded w-1/3" />
            <div className="h-64 bg-stadium rounded" />
          </div>
        </div>
      }
    >
      <TablaContent />
    </Suspense>
  );
}
