'use client';

import { useEffect } from "react";
import { normalizeHistorical } from "@/lib/normalize-historical";
import { useTournamentStore } from "@/stores/tournament-store";

import raw1930 from "../../../data/historical/1930.json";
import raw1934 from "../../../data/historical/1934.json";
import raw1938 from "../../../data/historical/1938.json";
import raw1950 from "../../../data/historical/1950.json";
import raw1954 from "../../../data/historical/1954.json";
import raw1958 from "../../../data/historical/1958.json";
import raw1962 from "../../../data/historical/1962.json";
import raw1966 from "../../../data/historical/1966.json";
import raw1970 from "../../../data/historical/1970.json";
import raw1974 from "../../../data/historical/1974.json";
import raw1978 from "../../../data/historical/1978.json";
import raw1982 from "../../../data/historical/1982.json";
import raw1986 from "../../../data/historical/1986.json";
import raw1990 from "../../../data/historical/1990.json";
import raw1994 from "../../../data/historical/1994.json";
import raw1998 from "../../../data/historical/1998.json";
import raw2002 from "../../../data/historical/2002.json";
import raw2006 from "../../../data/historical/2006.json";
import raw2010 from "../../../data/historical/2010.json";
import raw2014 from "../../../data/historical/2014.json";
import raw2018 from "../../../data/historical/2018.json";
import raw2022 from "../../../data/historical/2022.json";
import raw2026 from "../../../data/historical/2026.json";

const allRaw: [number, unknown][] = [
  [1930, raw1930],
  [1934, raw1934],
  [1938, raw1938],
  [1950, raw1950],
  [1954, raw1954],
  [1958, raw1958],
  [1962, raw1962],
  [1966, raw1966],
  [1970, raw1970],
  [1974, raw1974],
  [1978, raw1978],
  [1982, raw1982],
  [1986, raw1986],
  [1990, raw1990],
  [1994, raw1994],
  [1998, raw1998],
  [2002, raw2002],
  [2006, raw2006],
  [2010, raw2010],
  [2014, raw2014],
  [2018, raw2018],
  [2022, raw2022],
  [2026, raw2026],
];

export function TournamentProvider({ children }: { children: React.ReactNode }) {
  const loadAllTournaments = useTournamentStore((s) => s.loadAllTournaments);
  const setSelectedYear = useTournamentStore((s) => s.setSelectedYear);

  useEffect(() => {
    const map = new Map();
    for (const [year, raw] of allRaw) {
      try {
        const tournament = normalizeHistorical(raw as unknown as Parameters<typeof normalizeHistorical>[0], year);
        map.set(year, tournament);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`Failed to normalize ${year}:`, err);
      }
    }
    loadAllTournaments(map);
    setSelectedYear(2026);
  }, [loadAllTournaments, setSelectedYear]);

  return <>{children}</>;
}
