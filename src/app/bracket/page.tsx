'use client';

import TournamentBracket from '@/components/bracket/TournamentBracket';
import { useTournamentStore, getActiveTournament } from '@/stores/tournament-store';

export default function BracketPage() {
  const tournaments = useTournamentStore((s) => s.tournaments);
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const tournament = getActiveTournament(tournaments, selectedYear);

  return (
    <div className="p-4 md:p-6 max-w-full mx-auto">
      <h1 className="font-display text-2xl md:text-3xl mb-6 text-midnight">
        Bracket {tournament ? `— ${tournament.name}` : ''}
      </h1>
      <TournamentBracket />
    </div>
  );
}
