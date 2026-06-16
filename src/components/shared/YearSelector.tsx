'use client';

import { useTournamentStore } from "@/stores/tournament-store";

export function YearSelector() {
  const selectedYear = useTournamentStore((s) => s.selectedYear);
  const availableYears = useTournamentStore((s) => s.availableYears);
  const tournaments = useTournamentStore((s) => s.tournaments);
  const setSelectedYear = useTournamentStore((s) => s.setSelectedYear);

  return (
    <div className="relative">
      <select
        value={selectedYear}
        onChange={(e) => setSelectedYear(Number(e.target.value))}
        aria-label="Select World Cup year"
        className="appearance-none bg-pitch border border-gold/40 text-gold font-display text-sm font-semibold
                   rounded-md pl-3 pr-8 py-2 cursor-pointer
                   hover:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/40
                   transition-colors min-w-[180px]"
        style={{ backgroundImage: 'none' }}
      >
        {availableYears.map((year) => {
          const host = tournaments.get(year)?.host ?? '';
          return (
            <option key={year} value={year}>
              {year} — {host}
            </option>
          );
        })}
      </select>
      {/* Custom chevron */}
      <svg
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gold opacity-80"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
