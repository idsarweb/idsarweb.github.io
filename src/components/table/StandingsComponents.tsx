import { useMemo } from "react";
import {
  Tournament,
  TeamStanding,
} from "@/types/tournament";
import {
  getGroupStandings,
  getOverallRanking,
} from "@/stores/tournament-store";

interface TeamRowProps {
  standing: TeamStanding;
  isHighlighted: boolean;
  teamName: string;
  flagEmoji?: string;
}

export function TeamRow({
  standing,
  isHighlighted,
  teamName,
  flagEmoji,
}: TeamRowProps) {
  const hasPlayed = standing.played > 0;
  return (
    <tr
      className={`transition-colors ${
        isHighlighted
          ? "bg-gold/10 border-l-2 border-gold"
          : "hover:bg-stadium/50"
      }`}
    >
      <td className="py-2 px-2 text-center font-mono text-sm">
        {standing.position}
      </td>
      <td className="py-2 px-2">
        <span className="font-display text-sm">
          {flagEmoji} {teamName}
        </span>
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.played : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.won : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.drawn : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.lost : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.goalsFor : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono text-sm">
        {hasPlayed ? standing.goalsAgainst : "—"}
      </td>
      <td
        className={`py-2 px-2 text-center font-mono text-sm ${
          standing.goalDifference > 0
            ? "text-green-600"
            : standing.goalDifference < 0
              ? "text-red-600"
              : ""
        }`}
      >
        {hasPlayed
          ? standing.goalDifference > 0
            ? `+${standing.goalDifference}`
            : standing.goalDifference
          : "—"}
      </td>
      <td className="py-2 px-2 text-center font-mono font-semibold text-sm">
        {hasPlayed ? standing.points : "—"}
      </td>
    </tr>
  );
}

interface GroupTableProps {
  group: string;
  tournament: Tournament;
  highlightedTeamId: string | null;
  teamNames: Map<string, { name: string; flagEmoji?: string }>;
}

export function GroupTable({
  group,
  tournament,
  highlightedTeamId,
  teamNames,
}: GroupTableProps) {
  const standings = useMemo(
    () => getGroupStandings(tournament, group),
    [tournament, group]
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-stadium/60 overflow-hidden">
      <div className="bg-pitch text-stadium px-3 py-2">
        <h3 className="font-display text-sm font-semibold tracking-wide">
          Group {group}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-stadium/50 text-midnight/70 border-b border-stadium/60">
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">Pos</th>
              <th className="py-1.5 px-2 text-left font-body text-xs">Team</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">P</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">W</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">D</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">L</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">GF</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-8">GA</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-10">GD</th>
              <th className="py-1.5 px-2 text-center font-mono text-xs w-10">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stadium/40">
            {standings.map((s) => {
              const team = teamNames.get(s.teamId);
              return (
                <TeamRow
                  key={s.teamId}
                  standing={s}
                  isHighlighted={highlightedTeamId === s.teamId}
                  teamName={team?.name ?? s.teamId}
                  flagEmoji={team?.flagEmoji}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface OverallRankingProps {
  tournament: Tournament;
  highlightedTeamId: string | null;
  teamNames: Map<string, { name: string; flagEmoji?: string }>;
}

export function OverallRanking({
  tournament,
  highlightedTeamId,
  teamNames,
}: OverallRankingProps) {
  const rankings = useMemo(
    () => getOverallRanking(tournament),
    [tournament]
  );

  const medals = ["text-gold", "text-silver", "text-bronze"];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-stadium/60 overflow-hidden">
      <div className="bg-pitch text-stadium px-3 py-2">
        <h3 className="font-display text-sm font-semibold tracking-wide">
          Overall Ranking
        </h3>
      </div>
      <div className="overflow-y-auto max-h-[600px]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-stadium/50 text-midnight/70 border-b border-stadium/60">
              <th className="py-1.5 px-2 text-center font-mono text-xs w-10">#</th>
              <th className="py-1.5 px-2 text-left font-body text-xs">Team</th>
              <th className="py-1.5 px-2 text-left font-body text-xs">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stadium/40">
            {rankings.map((r) => {
              const team = teamNames.get(r.teamId);
              const isMedal = r.position <= 3;
              const isHighlighted = highlightedTeamId === r.teamId;

              return (
                <tr
                  key={r.teamId}
                  className={`transition-colors ${
                    isHighlighted
                      ? "bg-gold/10 border-l-2 border-gold"
                      : "hover:bg-stadium/30"
                  }`}
                >
                  <td
                    className={`py-2 px-2 text-center font-mono text-sm font-semibold ${
                      isMedal ? medals[r.position - 1] : "text-midnight/70"
                    }`}
                  >
                    {r.position}
                  </td>
                  <td className="py-2 px-2">
                    <span className="font-display text-sm">
                      {team?.flagEmoji} {team?.name ?? r.teamId}
                    </span>
                  </td>
                  <td className="py-2 px-2">
                    <span
                      className={`text-xs font-body ${
                        isMedal ? "font-medium" : "text-midnight/60"
                      }`}
                    >
                      {r.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
