# Proposal: Mundial Resultados

> **Change**: mundial-resultados
> **Artifact Store**: OpenSpec (hybrid)
> **Date**: 2026-06-16

## Intent

Build a three-view World Cup results app for football fans: an interactive map showing tournament standings by country, a ranked group-stage table, and a knockout bracket. It solves the problem of scattered, hard-to-parse tournament data by presenting it as a cohesive, visually distinctive narrative — at a glance, you see who won, who competed, and how they got there.

## Scope

### In Scope
- Interactive choropleth world map (`/mapa`) with hover tooltips and country coloring by final standing
- Ranked standings table (`/tabla`) with group-stage details and overall tournament ranking
- Knockout bracket (`/bracket`) rendered as custom SVG with d3-shape connector curves
- Single static tournament dataset (e.g., 2018 Russia) bundled as JSON
- Cross-view highlight state (hover a country → highlight in table)

### Out of Scope
- Live data feeds or API integration (football-data.org, FIFA APIs)
- Multiple tournament years / year selector
- User authentication, persistence, or preferences
- Backend, database, or server-side rendering of data
- Mobile-native app or PWA features

## Capabilities

### New Capabilities
- `world-cup-map`: Choropleth map rendering with react-simple-maps, ISO-A3 team mapping, hover/click interactions
- `standings-table`: Group-stage tables and overall ranking with derived state from match results
- `knockout-bracket`: SVG bracket layout, match nodes, connector paths, responsive horizontal/vertical flip

### Modified Capabilities
- None (greenfield project)

## Approach

Next.js 14 App Router with three parallel routes (`/mapa`, `/tabla`, `/bracket`). A Zustand store holds the normalized `Tournament` data loaded from a static JSON file at layout mount. Derived state (group standings, knockout progression, overall ranking) lives in memoized selectors, not the store. Map uses `react-simple-maps` with TopoJSON world-110m. Bracket uses custom SVG layout math + `d3-shape` link curves, flipped via coordinate transposition on mobile. No external API calls at runtime.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/layout.tsx` | New | Root layout with Zustand provider and persistent nav |
| `app/mapa/page.tsx` | New | World map view |
| `app/tabla/page.tsx` | New | Standings table view |
| `app/bracket/page.tsx` | New | Knockout bracket view |
| `components/map/` | New | Map container, geography renderers, tooltip |
| `components/table/` | New | Group tables, ranking list |
| `components/bracket/` | New | Bracket nodes, connectors, layout engine |
| `stores/tournament-store.ts` | New | Zustand store + derived selectors |
| `data/worldcup-2018.json` | New | Static tournament data |
| `lib/iso-overrides.ts` | New | Manual ISO-A3 mapping fixes |
| `lib/bracket-layout.ts` | New | Pure layout math for bracket coordinates |

## Design Identity

- **Palette**: Pitch Green `#0A4D2E` (primary dark), Stadium White `#F4F6F8` (light surfaces), Gold Trophy `#D4AF37` (accents, winner highlights), Card Red `#C8102E` (eliminated), Midnight Blue `#1A1A2E` (hero sections)
- **Typography**: `Oswald` for display (titles, scores, team names), `Inter` for body (tables, metadata), `IBM Plex Mono` for stats
- **Signature**: The "Golden Thread" — bracket connector lines in Gold Trophy that illuminate from a winner toward the next round. Restrained everywhere else so this single motion feels earned.

## Data Strategy

Static JSON from `openfootball/world-cup.json` committed as `data/worldcup-2018.json`. Normalized into `Tournament` shape at load time. Derived state computed via pure selectors: `getGroupStandings`, `getKnockoutMatches`, `getTeamStanding`. No client-side fetching after hydration.

## Delivery Forecast

| Metric | Estimate |
|--------|----------|
| New files | ~18–22 |
| Components | ~12–15 |
| Lines of code | ~900–1,200 |
| Tests | ~6–10 unit tests for layout math + selectors |

> **400-line budget risk**: Medium. This is a greenfield build with multiple views. Recommendation: deliver as **2 chained PRs** — (1) project scaffold + data layer + map view, (2) table + bracket views.

## Rollback Plan

This is a greenfield change in an empty workspace. Rollback is total: delete `openspec/changes/mundial-resultados/`, revert the branch to `main`, and remove any generated files. No database migrations or external state to reconcile.

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| `react-simple-maps` maintenance drift | Medium | Pin version; simple enough to vendor or migrate to raw `d3-geo` if needed |
| ISO-A3 mapping gaps (historical names, disputed territories) | Low-Medium | Maintain `isoOverrides.ts` with manual mappings; fallback to neutral gray |
| Bracket responsive layout math errors on mobile flip | Medium | Isolate layout in pure functions (`calculateBracketLayout.ts`) and cover with Vitest unit tests |
| Static JSON staleness if user later wants live 2026 data | Low | Architecture isolizes data shape; live-data adapter would be a future change |

## Dependencies

- `react-simple-maps` (map rendering)
- `d3-shape` (bracket connector curves)
- `zustand` (state management)
- TopoJSON world-110m asset (shipped in `/public`)

## Success Criteria

- [ ] Map view renders all 32 participating countries colored by final tournament standing
- [ ] Table view shows accurate group standings and overall ranking derived from match data
- [ ] Bracket view displays the full knockout tree with correct match progression and readable layout on desktop + mobile
- [ ] Hovering a country in the map highlights its row in the table (cross-view state)
- [ ] All unit tests for layout math and derived selectors pass under Vitest
- [ ] No runtime API calls; app works offline after initial load
