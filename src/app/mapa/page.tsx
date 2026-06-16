'use client';

import { MapContainer } from "@/components/map/MapContainer";
import { useTournamentStore, getActiveTournament } from "@/stores/tournament-store";

export default function MapaPage() {
  const tournaments = useTournamentStore((s) => s.tournaments);
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const tournament = getActiveTournament(tournaments, selectedYear);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {tournament && (
        <div className="px-4 pt-4 pb-0 bg-midnight">
          <h1 className="font-display text-xl text-stadium">
            Mapa Mundial — {tournament.name}
          </h1>
        </div>
      )}
      <div className="flex-1 min-h-0">
        <MapContainer />
      </div>
    </div>
  );
}
