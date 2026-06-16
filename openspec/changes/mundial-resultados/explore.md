# Exploration Report: Mundial Resultados (World Cup Results)

> **Change**: mundial-resultados
> **Phase**: Explore
> **Artifact Store**: OpenSpec + Engram (hybrid)
> **Date**: 2026-06-16

## Status: success

## Executive Summary

We explored the feasibility of a three-view World Cup results app (interactive map, ranked table, match bracket) within a Next.js 14 + TypeScript + Tailwind CSS stack. The investigation confirms that `react-simple-maps` is well-suited for choropleth-style country coloring by tournament standing, static JSON from openfootball/world-cup.json is a reliable and simple data source, and a custom SVG/d3-shape approach is the most controllable strategy for rendering the knockout bracket. The project is an empty workspace, so there are no legacy constraints — we are free to set conventions. The visual design should lean into football vernacular (pitch green, stadium floodlight white, gold accents) to avoid the common "warm cream + terracotta" AI-generated default. There are no major blockers; the change is ready to move to the `proposal` phase.

---

## 1. Data Model

### 1.1 Recommended Data Structure

A World Cup tournament can be modeled as a flat relational structure, ideal for normalization in a Zustand store:

```typescript
interface Team {
  id: string;
  name: string;
  isoAlpha3: string;      // Maps to TopoJSON properties (e.g., "FRA")
  flagEmoji?: string;
  group: string;          // "A", "B", ..., "H"
}

interface Match {
  id: string;
  round: 'Group' | 'Round of 16' | 'Quarter-finals' | 'Semi-finals' | 'Match for third place' | 'Final';
  date: string;
  team1Id: string;
  team2Id: string;
  score: {
    ht?: [number, number]; // Half-time
    ft: [number, number];  // Full-time
    et?: [number, number]; // Extra time
    p?: [number, number];  // Penalties
  };
  group?: string;         // Only for group stage
  ground?: string;
}

interface Tournament {
  year: number;
  teams: Team[];
  matches: Match[];
}
```

**Derived state** (computed in selectors or memoized hooks):
- **Group standings**: Points, goals for/against, GD, from `Match` where `round === 'Group'`.
- **Knockout progression**: Walk the bracket by round to determine which `Team.id` advanced.
- **Overall ranking**: Merge group stage points + knockout depth to assign a final standing (1st to 32nd).

### 1.2 Data Source Analysis

| Source | Pros | Cons | Verdict |
|--------|------|------|---------|
| **openfootball/world-cup.json** | Clean JSON, historical data back to 1930, public GitHub repo, no API key | Static; must commit JSON or fetch raw GitHub URL | **RECOMMENDED** for initial build |
| **api.football-data.org** | Official-looking, live data | Requires API key, rate limits, 403 encountered during exploration | Risky for a demo/free-tier project |
| **FIFA official API** | Authoritative | Undocumented/unstable endpoints, CORS issues | Not viable for a hobby project |
| **Hand-rolled JSON** | Full control over schema | Time-consuming to maintain | Overkill initially |

**Recommendation**: Bundle a static JSON (e.g., `data/worldcup-2018.json`) as the single source of truth. This removes network fragility, makes the app instantly offline-capable, and avoids API-key management. If live data becomes a future requirement, add a thin adapter layer that fetches from football-data.org and normalizes into the same `Tournament` shape.

---

## 2. Map Approach (react-simple-maps)

### 2.1 Feasibility

`react-simple-maps` is purpose-built for this exact use case: rendering TopoJSON maps in React with declarative SVG. The library is lightweight, wraps `d3-geo` internally, and avoids importing the entire D3 bundle.

### 2.2 Country Coloring Strategy

Country identification in `react-simple-maps` works via the `geo.properties` object inside the TopoJSON file. The standard world map uses ISO 3166-1 alpha-3 codes (e.g., `"FRA"`, `"ARG"`). Our `Team.isoAlpha3` field maps directly to `geo.properties.ISO_A3`.

```jsx
// Dynamic coloring based on tournament standing
<Geographies geography={geoUrl}>
  {({ geographies }) =>
    geographies.map((geo) => {
      const team = getTeamByIso(geo.properties.ISO_A3);
      const standingColor = getStandingColor(team?.standing);
      return (
        <Geography
          key={geo.rsmKey}
          geography={geo}
          fill={standingColor || "#DDD"}
          stroke="#FFF"
          onMouseEnter={() => setHoveredTeam(team)}
          onMouseLeave={() => setHoveredTeam(null)}
          style={{
            default: { outline: "none" },
            hover: { outline: "none", fill: "#666" },
            pressed: { outline: "none" },
          }}
        />
      );
    })
  }
</Geographies>
```

### 2.3 Interaction & Tooltips

- **Hover**: Use standard React event handlers (`onMouseEnter`, `onMouseLeave`) on each `<Geography>`. Update a shared `hoveredTeamId` in Zustand or local state.
- **Tooltip**: Render a fixed-position `<div>` (or a floating portal) outside the SVG. Position it absolutely based on mouse coordinates. This avoids z-index issues with SVG foreignObjects.
- **Click**: Navigate to `/tabla?highlight={teamId}` or show a detail card.

### 2.4 Performance with 200+ Countries

- `react-simple-maps` renders ~170 country paths (depending on TopoJSON resolution). Modern browsers handle this SVG count easily.
- **Optimization**: Memoize the `<Geographies>` children with `useMemo`. Avoid creating new function definitions on every render.
- **Resolution**: Use a medium-resolution TopoJSON (e.g., `world-110m.json` from `topojson/world-atlas`). It’s ~100KB gzipped and sufficient for a global choropleth. High-res (`world-50m.json`) adds detail but is unnecessary for filling countries with flat colors.

### 2.5 Risks

- **ISO code mismatches**: Some disputed territories or non-participating nations may have no FIFA entry. Fallback to neutral gray.
- **Bundle size**: TopoJSON file is a static asset. Pre-fetch it or ship it in `/public`. Avoid base64-inlining.

---

## 3. Bracket Approach (SVG + d3-shape)

### 3.1 Rendering Strategy

A knockout bracket is a classic single-elimination tree. We will render it as a custom SVG component, not by pulling in a heavy charting library.

**Architecture:**
1. **Data prep**: Filter matches by `round !== 'Group'`. Sort by round and match order.
2. **Layout math**: Calculate `(x, y)` coordinates for each match node.
   - X-axis: Round index (`Round of 16` -> 0, `QF` -> 1, `SF` -> 2, `Final` -> 3).
   - Y-axis: Evenly distribute nodes vertically within their column. The Final sits centered; preceding rounds split into top/bottom halves recursively.
3. **Connections**: Use `d3-shape`'s `linkVertical` or `linkHorizontal` to draw elbow curves between match nodes (parent match -> child match).

```typescript
import { linkVertical } from "d3-shape";

const linkGenerator = linkVertical<LinkDatum, [number, number]>()
  .x(d => d.x)
  .y(d => d.y);

// Draw a path from winner of round N to the slot in round N+1
<path d={linkGenerator({ source: [sourceX, sourceY], target: [targetX, targetY] })} />
```

### 3.2 Layout Strategies

| Strategy | Layout | Best For | Complexity |
|----------|--------|----------|------------|
| **Horizontal Tree** | Left-to-right, rounds as columns | Desktop, wide screens | Low |
| **Vertical Tree** | Top-to-bottom, rounds as rows | Mobile portrait | Low |
| **Hybrid Flip** | Horizontal on desktop, vertical on mobile (<768px) | Universal responsiveness | Medium |

**Recommendation**: Implement a **horizontal tree** with a CSS media-query flip to vertical on narrow viewports. This is achievable by transposing the `(x, y)` coordinate matrix based on a `isPortrait` boolean derived from window width.

### 3.3 Components

- `BracketNode`: A match card showing team names, scores, and winner highlight.
- `BracketConnector`: The `<path>` rendered by `d3-shape`.
- `BracketStage`: A wrapper for each round column.
- `TournamentBracket`: Orchestrator that calculates layout and renders the tree.

### 3.4 Responsive Deep Brackets

- **Deep brackets**: A full World Cup bracket has 4 rounds (RO16 -> QF -> SF -> Final) plus the 3rd-place match. A horizontal layout fits comfortably on a 1080p screen.
- **Zoom/Pan**: Wrap the SVG in a scrollable container (`overflow-x: auto`) rather than implementing a custom zoom engine. This preserves native scrolling and touch gestures.
- **Mobile**: Switch to vertical layout, stacking rounds top-to-bottom. Each match card becomes a full-width row.

---

## 4. Architecture

### 4.1 Route Structure

Using Next.js 14 App Router:

```
app/
├── layout.tsx           # Root layout: Nav, global providers (Zustand)
├── page.tsx             # Landing page -> redirects to /mapa or shows a dashboard
├── mapa/
│   └── page.tsx         # Interactive world map view
├── tabla/
│   └── page.tsx         # Ranked list / group standings
├── bracket/
│   └── page.tsx         # Knockout bracket view
└── globals.css
```

Navigation is handled by a persistent tab bar in `layout.tsx` linking to `/mapa`, `/tabla`, `/bracket`.

### 4.2 Component Tree

```
<TournamentProvider> (Zustand store wrapper)
└── <Layout>
    ├── <NavBar /> (links to /mapa, /tabla, /bracket)
    └── <PageContent>
        ├── /mapa
        │   └── <WorldMapView>
        │       ├── <MapContainer> (react-simple-maps)
        │       └── <TeamTooltip />
        ├── /tabla
        │   └── <StandingsView>
        │       ├── <GroupTable> x8
        │       └── <OverallRanking />
        └── /bracket
            └── <BracketView>
                ├── <BracketStage> x4
                ├── <BracketNode> x15
                └── <BracketConnector> x14
```

### 4.3 Zustand Store Shape

```typescript
// stores/tournament-store.ts
interface TournamentState {
  tournament: Tournament | null;
  hoveredTeamId: string | null;
  selectedTeamId: string | null;

  // Actions
  loadTournament: (data: Tournament) => void;
  setHoveredTeamId: (id: string | null) => void;
  setSelectedTeamId: (id: string | null) => void;
}
```

**Selectors** (derived state, using Zustand's `subscribeWithSelector` or computed getters):
- `getGroupStandings(group: string)`
- `getKnockoutMatches()`
- `getTeamStanding(teamId: string)`

### 4.4 Data Flow

1. **Initialization**: `layout.tsx` fetches (or imports) the static JSON and calls `loadTournament(data)`.
2. **Views read** from the store via selectors. No prop drilling.
3. **Interactions** (hovering a country on the map) set `hoveredTeamId`, which highlights the corresponding row in `/tabla` simultaneously if we add a cross-view highlight component later.

---

## 5. Design Direction (Frontend Design Skill Applied)

### 5.1 Subject & Audience

- **Subject**: A historic World Cup tournament (e.g., 2018 Russia) — a global, high-stakes, emotionally charged sports event.
- **Audience**: Football fans of all ages, browsing casually on mobile and desktop.
- **Page's job**: Show, at a glance, who won, who competed, and how they got there.

### 5.2 Color Palette

Inspired by the pitch, the trophy, and the stadium lights at night — avoiding the common AI-generated "warm cream + terracotta" look.

| Token | Hex | Usage |
|-------|-----|-------|
| **Pitch Green** | `#0A4D2E` | Primary background for nav, dark sections. Evokes the grass of the pitch. |
| **Stadium White** | `#F4F6F8` | Light background for tables, cards. Like floodlights on a night match. |
| **Gold Trophy** | `#D4AF37` | Accents, winner highlights, active states. The prize everyone fights for. |
| **Card Red** | `#C8102E` | Errors, eliminated states, or dramatic moments (a red card). |
| **Linesman Yellow** | `#FFD700` | Warnings, secondary highlights. |
| **Midnight Blue** | `#1A1A2E` | Deepest background for hero/bracket sections to contrast with Gold. |

### 5.3 Typography

- **Display Face**: `Oswald` (Google Fonts) — bold, condensed, athletic. Used for page titles, team names in bracket cards, and score numbers.
- **Body Face**: `Inter` — neutral, highly legible at small sizes for table cells and match metadata.
- **Utility Face**: `IBM Plex Mono` — for small stats (GD, Pts, date strings).

### 5.4 Signature Element

**The "Golden Thread" Bracket**: The connector lines between matches in the bracket view are drawn in the **Gold Trophy** color (`#D4AF37`). As a match progresses, the line "illuminates" from the winner's node towards the next round. This single animated element ties the bracket to the emotional arc of victory. It is restrained everywhere else — tables and map use flat, static colors — so this one moment of motion feels earned.

### 5.5 Layout Concept

- **Map View**: Full-width SVG, minimal chrome. Floating control bar (bottom-left) for zoom reset and legend.
- **Table View**: Two-column on desktop: left sidebar shows overall ranking, right panel shows detailed group-stage tables with match mini-cards.
- **Bracket View**: Horizontal scrollable canvas (desktop) or vertical stack (mobile). Each match card is a "ticket" shape — slightly rounded corners on the left, sharp on the right, mimicking a torn ticket stub.

---

## 6. Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| **react-simple-maps maintenance** | Medium. The repo has few recent commits. If it breaks in a future React version, we'd have to fork or migrate to raw `d3-geo`. | Pin the version. Monitor GitHub issues. The library is simple enough to vendor if needed. |
| **ISO code mapping gaps** | Low-Medium. Some World Cup participants may not map cleanly to the TopoJSON `ISO_A3` property (e.g., historical name changes like Zaire -> DR Congo). | Maintain a manual override map (`isoOverrides.ts`) for edge cases. |
| **Bracket responsive complexity** | Medium. Calculating dynamic SVG layouts for both horizontal and vertical orientations requires careful coordinate math. | Isolate layout logic in pure functions (`calculateBracketLayout.ts`) and unit-test with Vitest. |
| **Static JSON staleness** | Low. If the user wants live 2026 data, the static 2018 JSON will be outdated. | The architecture assumes static historical data for the MVP. Live data would be a new `sdd-propose` change. |
| **d3-shape tree curve ambiguity** | Low. `linkVertical`/`linkHorizontal` works, but bracket edges often look better as orthogonal "elbow" connectors. | Use `d3-shape` + custom path generator for stepped elbows if curves look too loose. |

---

## 7. Next Recommended Phase

**Ready for `sdd-propose`**.

No critical blockers identified. The data source is accessible, the libraries are verified, and the architectural boundaries are clear. The next phase should formalize the change proposal with scope, rollback plan, and a refined delivery strategy.

---

## Appendix: External References

- **react-simple-maps**: https://github.com/zcreativelabs/react-simple-maps
- **d3-shape**: https://github.com/d3/d3-shape
- **openfootball/world-cup.json**: https://github.com/openfootball/world-cup.json
- **TopoJSON world atlas**: https://github.com/topojson/world-atlas
