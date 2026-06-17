'use client';

import { useState, useCallback } from 'react';
import { useTournamentStore } from '@/stores/tournament-store';
import { normalizeHistorical } from '@/lib/normalize-historical';

const LIVE_URL = 'https://raw.githubusercontent.com/openfootball/world-cup.json/master/2026/worldcup.json';

export function RefreshButton() {
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const updateTournament = useTournamentStore((s) => s.updateTournament);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = useCallback(async () => {
    setSpinning(true);
    setError(null);
    try {
      const res = await fetch(LIVE_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      const tournament = normalizeHistorical(raw, 2026);
      updateTournament(2026, tournament);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
    setSpinning(false);
  }, [updateTournament]);

  // Only visible for 2026
  if (selectedYear !== 2026) return null;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleRefresh}
        disabled={spinning}
        aria-label="Refresh 2026 World Cup data from openfootball"
        title="Fetch latest 2026 data from openfootball"
        className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium
                   bg-gold/10 border border-gold/30 text-gold
                   hover:bg-gold/20 hover:border-gold/50
                   disabled:opacity-50 transition-all"
      >
        <svg
          className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm-9.899-3.71a5.5 5.5 0 019.201-2.466l.312.311H12.49a.75.75 0 000 1.5h4.243a.75.75 0 00.75-.75V2.068a.75.75 0 00-1.5 0v2.43l-.31-.31a7 7 0 00-11.712 3.138.75.75 0 001.45.39z"
            clipRule="evenodd"
          />
        </svg>
        {spinning ? 'Updating…' : 'Refresh'}
      </button>
      {error && (
        <span className="text-xs text-card/80 max-w-[160px] truncate" title={error}>
          {error}
        </span>
      )}
    </div>
  );
}
