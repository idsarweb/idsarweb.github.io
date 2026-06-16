# Design: Mundial Resultados

> **Change**: mundial-resultados | **Phase**: Design | **Date**: 2026-06-16

## Technical Approach

Next.js 14 App Router greenfield. Three routes (`/mapa`, `/tabla`, `/bracket`) share a Zustand store hydrated at layout mount from `data/worldcup-2018.json`. Derived state in memoized selectors. Map: `react-simple-maps` + TopoJSON `world-110m`. Bracket: custom SVG + `d3-shape` link curves, flipped via coordinate transposition on mobile. Zero runtime API calls.

## Architecture Decision Records

| ADR | Decision | Rejected | Rationale |
|-----|----------|----------|-----------|
| 001: Data source | Static JSON (openfootball, 2018 Russia) | football-data.org API, FIFA API | Offline-capable, no auth, no rate limits. Future: thin adapter layer normalizes API data into same `Tournament` shape |
| 002: Map library | `react-simple-maps` 3.x | Raw `d3-geo` | Declarative React API, ~15KB, built-in hover/click. Isolated behind `MapContainer` for single-file migration if maintenance stalls |
| 003: Bracket rendering | Custom SVG + `d3-shape` | Recharts/Nivo/visx | Ticket-stub nodes and Golden Thread connectors need pixel control charting libs abstract away |
| 004: State management | Zustand (selector subscriptions) | React Context + useReducer | Three views share `hoveredTeamId`; Context re-renders all on every hover. Zustand selectors isolate re-renders |
| 005: Responsive bracket | Single layout + `transposeLayout()` | Two separate layout functions | One layout, one test suite. Transposition is a 5-line `(x,y)` swap. Two layouts duplicate ~60 lines |

## Component Contracts

| Component | Props | Key Behavior |
|-----------|-------|-------------|
| `WorldMapView` | none (reads store) | Orchestrates map, tooltip, legend |
| `MapContainer` | `topoUrl: string` | Renders `<Geographies>`, colors by `getStandingColor`, sets `hoveredTeamId` |
| `TeamTooltip` | `team: Team \| null`, `pos: {x,y}` | Floating div, follows cursor, shows name/flag/standing/group |
| `MapLegend` | `standings: StandingColor[]` | Bottom-left floating control bar |
| `StandingsView` | none (reads store) | Two-column grid (≥768px), stacked (<768px) |
| `GroupTable` | `group: string`, `standings: GroupStanding[]` | P/W/D/L/GF/GA/GD/Pts columns, FIFA tiebreakers |
| `OverallRanking` | `rankings: OverallRanking[]` | 1–32 list, sidebar desktop / top mobile |
| `TeamRow` | `team: TeamStanding`, `isHighlighted: boolean` | Gold Trophy accent when highlighted |
| `BracketView` | none (reads store) | Reads `orientation` from media query, calls `calculateBracketLayout` |
| `BracketStage` | `round: string`, `nodes[]`, `x: number` | Column (horizontal) or row (vertical) wrapper |
| `BracketNode` | `match: Match`, `team1/2: Team`, `winnerId` | Ticket-stub shape, Oswald names, IBM Plex Mono scores |
| `BracketConnector` | `source/target: Point`, `orientation` | `d3-shape` `linkHorizontal`/`linkVertical`, Gold Trophy `#D4AF37` |
| `NavBar` | none | Persistent tabs: Mapa / Tabla / Bracket |
| `TournamentProvider` | `children` | Calls `loadTournament()` on mount |

## Data Flow

```
layout.tsx mount → import JSON → normalizeDates() → applyIsoOverrides() → loadTournament()
    ↓
Views read via selectors: getGroupStandings, getKnockoutMatches, getOverallRanking, getStandingColor
    ↓
Interactions: Map hover → setHoveredTeamId → TeamRow reads via useStore(s => s.hoveredTeamId === team.id)
              Map click → navigate(/tabla?highlight=teamId) → setSelectedTeamId → TeamRow highlighted
```

**Cross-view highlight**: URL `?highlight=teamId` is the durable mechanism (survives navigation). Zustand `hoveredTeamId` is ephemeral (same-page hover). `selectedTeamId` takes visual precedence.

## Zustand Store Shape

```typescript
interface TournamentState {
  tournament: Tournament | null;
  hoveredTeamId: string | null;
  selectedTeamId: string | null;
  loadTournament(data: Tournament): void;
  setHoveredTeamId(id: string | null): void;
  setSelectedTeamId(id: string | null): void;
}
```

## File Structure

```
app/          layout, page, mapa/, tabla/, bracket/, globals.css
components/   map/ (4), table/ (4), bracket/ (4), shared/ (2)
stores/       tournament-store.ts
lib/          bracket-layout.ts, iso-overrides.ts, normalize.ts, standings.ts, colors.ts
data/         worldcup-2018.json
public/maps/  world-110m.json
```

## Bracket Layout Math

**Constants**: `NODE_W=180`, `NODE_H=72`, `H_GAP=120`, `V_GAP=40`. Rounds: RO16→QF→SF→Final+3rd.

**Algorithm**: `x = roundIndex * (NODE_W + H_GAP)`. `y` distributed centered around `canvasH/2`. Third Place at same `x` as Final, `y+200`. Returns `Map<matchId, {x,y,round,team1Id,team2Id,winnerId}>`.

**Transposition**: `transposeLayout(nodes, 'vertical')` swaps `(x,y)` → `(y,x)`. Connectors use `linkHorizontal()` or `linkVertical()` based on orientation.

## Design Tokens

**Palette**: Pitch Green `#0A4D2E`, Stadium White `#F4F6F8`, Gold Trophy `#D4AF37`, Card Red `#C8102E`, Midnight Blue `#1A1A2E`, Silver `#C0C0C0`, Bronze `#CD7F32`.

**Typography**: Oswald (display: titles, team names, scores), Inter (body: table cells, metadata), IBM Plex Mono (utility: GD, Pts, dates). Tailwind `extend.colors` and `extend.fontFamily`.

## Testing Strategy

| Layer | What | Tool |
|-------|------|------|
| Unit | `calculateBracketLayout`, `transposeLayout`, `getGroupStandings` (tiebreakers), `getOverallRanking`, `isoOverrides` | Vitest |
| Component | `MapContainer` (mock TopoJSON), `GroupTable` (mock standings), `BracketNode` (scores, winner highlight) | Vitest + Testing Library |
| Integration | Cross-view highlight: map hover → store → table row | Vitest + Testing Library |

## Tournament Dataset

**2018 Russia**. JSON from `openfootball/world-cup.json`: `{ name, rounds: [{ name, matches: [{ num, date, team1, team2, score1, score2, group }] }] }`. Normalized via `lib/normalize.ts` into flat `Match[]` with `round` enums and `score: { ft, et, p }`.

## Open Questions

- [ ] Third Place match: standalone node or linked from both Semi-final losers?
- [ ] `world-110m.json` source: npm `topojson/world-atlas` or GitHub raw URL?
