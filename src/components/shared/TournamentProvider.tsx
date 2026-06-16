'use client';

import { useEffect } from "react";
import rawData from "@/../data/worldcup-2018.json";
import { normalizeTournament } from "@/lib/normalize";
import { useTournamentStore } from "@/stores/tournament-store";

export function TournamentProvider({ children }: { children: React.ReactNode }) {
  const loadTournament = useTournamentStore((s) => s.loadTournament);

  useEffect(() => {
    const tournament = normalizeTournament(rawData as any);
    loadTournament(tournament);
  }, [loadTournament]);

  return <>{children}</>;
}
