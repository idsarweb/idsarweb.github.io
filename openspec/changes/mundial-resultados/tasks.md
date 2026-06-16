# Tasks: Mundial Resultados

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 900–1,200 |
| 400-line budget risk | Medium |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 (scaffold + data + map) → PR 2 (table + bracket + polish) |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Next.js scaffold, data layer, map view, nav shell | PR 1 | Base branch `main`; includes tests for selectors |
| 2 | Standings table, bracket view, cross-view highlight, tests | PR 2 | Targets PR 1 branch; depends on PR 1 |

## Phase 1: Foundation

- [ ] 1.1 Init Next.js 14 project with TypeScript, Tailwind CSS, Biome config, and App Router (`app/`, `components/`, `lib/`, `stores/`, `data/`, `public/maps/`)
- [ ] 1.2 Install dependencies: `zustand`, `react-simple-maps`, `d3-shape`; dev: `vitest`, `@testing-library/react`
- [ ] 1.3 Define domain types (`types/tournament.ts`) and normalize 2018 Russia JSON (`data/worldcup-2018.json`) via `lib/normalize.ts`
- [ ] 1.4 Create Zustand store (`stores/tournament-store.ts`) with `loadTournament`, `hoveredTeamId`, `selectedTeamId`; add selectors `getGroupStandings`, `getOverallRanking`, `getKnockoutMatches`
- [ ] 1.5 Configure design tokens in `tailwind.config.ts`: palette (Pitch Green, Gold Trophy, etc.) and font families (Oswald, Inter, IBM Plex Mono); load fonts in `layout.tsx`

## Phase 2: Core Views

- [ ] 2.1 Build Map view (`app/mapa/page.tsx`): `MapContainer` with `react-simple-maps` + `world-110m.json`, country coloring by standing, `TeamTooltip`, `MapLegend`, click navigates to `/tabla?highlight={teamId}`
- [ ] 2.2 Build navigation shell: `layout.tsx` with persistent `NavBar` (Mapa / Tabla / Bracket tabs) and `TournamentProvider` hydrating store from JSON at mount
- [ ] 2.3 Build Standings view (`app/tabla/page.tsx`): `GroupTable` with FIFA tiebreakers (Pts → GD → GF), `OverallRanking` (sidebar on desktop, top on mobile), responsive two-column grid
- [ ] 2.4 Build Bracket view (`app/bracket/page.tsx`): `BracketNode` (ticket-stub shape), `BracketConnector` (`d3-shape` link curves in Gold Trophy), `BracketStage`, `TournamentBracket` with `calculateBracketLayout` and `transposeLayout`

## Phase 3: Integration & Verification

- [ ] 3.1 Wire cross-view highlight: URL `?highlight={teamId}` sets `selectedTeamId`; map hover sets `hoveredTeamId`; `TeamRow` applies Gold Trophy accent; clear on mouse leave
- [ ] 3.2 Write unit tests (`*.test.ts`) for `calculateBracketLayout`, `transposeLayout`, `getGroupStandings` tiebreakers, `getOverallRanking`; run `vitest` and verify all 19 spec scenarios manually
- [ ] 3.3 Responsive polish: map legend visibility ≥320px, bracket scroll container, table grid collapse <768px; verify with manual resize checks
