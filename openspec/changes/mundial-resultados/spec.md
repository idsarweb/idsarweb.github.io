# Delta Specs for mundial-resultados

> **Change**: mundial-resultados
> **Phase**: Spec
> **Date**: 2026-06-16
> **Type**: New capabilities (greenfield — no existing specs)

## world-cup-map

### ADDED Requirements

#### Requirement: Map Rendering
The system MUST render a full-width SVG world map using `react-simple-maps` with TopoJSON `world-110m`. Each country geography MUST be filled with a color derived from its tournament standing: Gold (`#D4AF37`) for 1st, Silver (`#C0C0C0`) for 2nd, Bronze (`#CD7F32`) for 3rd, neutral gray (`#9CA3AF`) for group-stage eliminated participants, and light gray (`#E5E7EB`) for non-participating nations.

**Scenario: Participating country colored by standing**
- GIVEN a tournament dataset with France as 1st place and `isoAlpha3: "FRA"`
- WHEN the map renders
- THEN the France geography is filled with Gold (`#D4AF37`)
- AND non-participating countries (no matching `isoAlpha3`) are filled with light gray (`#E5E7EB`)

**Scenario: ISO-A3 override for edge cases**
- GIVEN a team with `isoAlpha3` that does not match TopoJSON's `ISO_A3` property
- WHEN the map resolves country color
- THEN the system MUST consult `isoOverrides.ts` before falling back to neutral gray
- AND if an override exists, the correct geography is colored

#### Requirement: Hover Tooltip
The system MUST display a floating tooltip when the user hovers over a participating country. The tooltip MUST show the team name, flag emoji (if available), tournament standing, and group letter. The tooltip MUST follow the mouse cursor and MUST NOT clip outside the viewport.

**Scenario: Hover reveals team details**
- GIVEN the map is rendered with Argentina (`isoAlpha3: "ARG"`, group "D", standing 16th)
- WHEN the user hovers over Argentina's geography
- THEN a tooltip appears showing "Argentina 🇦🇷", "16th Place", "Group D"
- AND the tooltip is positioned near the cursor

**Scenario: Hover over non-participating country**
- GIVEN the map is rendered
- WHEN the user hovers over a country with no tournament entry
- THEN no tooltip is displayed

#### Requirement: Click Navigation
The system MUST navigate to `/tabla` with the clicked team highlighted when a user clicks a participating country. The highlighted team ID MUST be passed via URL query parameter (`?highlight={teamId}`) or shared Zustand state.

**Scenario: Click navigates to standings with highlight**
- GIVEN the map is rendered with Brazil (`teamId: "BRA"`)
- WHEN the user clicks Brazil's geography
- THEN the app navigates to `/tabla?highlight=BRA`
- AND the Brazil row in the standings table is visually highlighted

#### Requirement: Responsive Layout
The map MUST fill the available viewport width. A floating legend and controls (zoom reset) MUST be positioned at the bottom-left corner and MUST remain accessible on viewports from 320px to 2560px wide.

**Scenario: Map adapts to narrow viewport**
- GIVEN a viewport width of 375px (mobile)
- WHEN the map renders
- THEN the SVG fills the full width
- AND the legend/controls are visible and not clipped

#### Requirement: Offline Operation
The map MUST render without network requests after initial page load. The TopoJSON asset MUST be bundled in `/public` and the tournament data MUST be loaded from the Zustand store hydrated at layout mount.

**Scenario: Map works offline**
- GIVEN the app has been loaded once and the browser is now offline
- WHEN the user navigates to `/mapa`
- THEN the map renders with all country colors and interactions functional
- AND no network errors appear in the console

---

## standings-table

### ADDED Requirements

#### Requirement: Group Standings Tables
The system MUST render eight group tables (A–H), each showing: position, team name, matches played (P), wins (W), draws (D), losses (L), goals for (GF), goals against (GA), goal difference (GD), and points (Pts). Standings MUST be computed from group-stage matches via pure selectors. Tiebreakers MUST follow FIFA rules: points → goal difference → goals scored.

**Scenario: Group table with correct standings**
- GIVEN group A matches: Uruguay 1–0 Egypt, Russia 5–0 Saudi Arabia, Uruguay 1–0 Saudi Arabia, Russia 3–1 Egypt, Uruguay 3–0 Russia, Saudi Arabia 2–1 Egypt
- WHEN the standings selector computes group A
- THEN Uruguay is 1st (9 pts, GD +5), Russia 2nd (6 pts, GD +4), Saudi Arabia 3rd (3 pts, GD −5), Egypt 4th (0 pts, GD −4)

**Scenario: Tiebreaker by goal difference**
- GIVEN two teams with equal points in the same group
- WHEN the standings selector ranks them
- THEN the team with higher GD is placed above
- AND if GD is also equal, the team with higher GF is placed above

#### Requirement: Overall Tournament Ranking
The system MUST compute and display an overall ranking (1st–32nd) derived from knockout depth combined with group-stage points. The ranking MUST be computed via a pure selector. The ranking list MUST show position, team name, flag emoji, and final standing label (e.g., "Champion", "Runner-up", "Group Stage").

**Scenario: Champion ranked 1st**
- GIVEN France won the final match
- WHEN the overall ranking selector computes standings
- THEN France is ranked 1st with label "Champion"

**Scenario: Group-stage eliminated teams ranked by points**
- GIVEN teams eliminated in group stage with different point totals
- WHEN the overall ranking selector computes standings
- THEN teams with more group points are ranked higher
- AND all group-stage teams are ranked below knockout participants

#### Requirement: Cross-View Highlight
The system MUST highlight a team's row in the standings table when that team is hovered on the map. The highlight state MUST be shared via Zustand (`hoveredTeamId`). The highlighted row MUST use a distinct visual treatment (background color or border accent in Gold Trophy `#D4AF37`).

**Scenario: Map hover highlights table row**
- GIVEN the map view and table view are both open (or the user navigates from map to table)
- WHEN the user hovers over Germany on the map, setting `hoveredTeamId: "GER"`
- THEN the Germany row in the standings table is highlighted with Gold Trophy accent
- AND the highlight clears when the user moves the cursor away

#### Requirement: Responsive Layout
The system MUST render group tables in a two-column grid on viewports ≥768px and in a single stacked column on viewports <768px. The overall ranking MUST appear as a sidebar on desktop and as a top section on mobile.

**Scenario: Desktop two-column layout**
- GIVEN a viewport width of 1024px
- WHEN the standings view renders
- THEN groups A–D appear in the left column and E–H in the right column
- AND the overall ranking appears in a sidebar

**Scenario: Mobile stacked layout**
- GIVEN a viewport width of 375px
- WHEN the standings view renders
- THEN all eight group tables stack vertically
- AND the overall ranking appears above the group tables

#### Requirement: Offline Operation
The standings MUST be computed client-side from the Zustand store without any runtime API calls. All match data MUST be available after initial hydration.

**Scenario: Standings render offline**
- GIVEN the app has been loaded once and the browser is now offline
- WHEN the user navigates to `/tabla`
- THEN all group tables and the overall ranking render with correct computed values

---

## knockout-bracket

### ADDED Requirements

#### Requirement: Bracket Tree Rendering
The system MUST render the full knockout tree (Round of 16 → Quarter-finals → Semi-finals → Final + Third Place match) as a custom SVG component. Each match node MUST display both team names, the full-time score, and extra-time/penalty scores if applicable. The winning team MUST be visually distinguished (bold name, Gold Trophy `#D4AF37` accent). Connector lines between rounds MUST use `d3-shape` link curves in Gold Trophy color.

**Scenario: Full bracket with correct progression**
- GIVEN a tournament dataset with 16 knockout matches
- WHEN the bracket renders
- THEN 8 RO16 nodes, 4 QF nodes, 2 SF nodes, 1 Final node, and 1 Third Place node are displayed
- AND connector lines link winners to their next-round match slot

**Scenario: Match with extra time and penalties**
- GIVEN a knockout match with `score.ft: [1, 1]`, `score.et: [1, 1]`, `score.p: [4, 3]`
- WHEN the match node renders
- THEN the score displays "1–1 (FT)", "1–1 (ET)", "4–3 (PK)"
- AND the penalty-winning team is highlighted as the match winner

#### Requirement: Responsive Layout Flip
The system MUST render the bracket horizontally (rounds as columns, left-to-right) on viewports ≥768px and vertically (rounds as rows, top-to-bottom) on viewports <768px. The layout flip MUST be achieved by transposing the coordinate matrix in a pure layout function. The SVG MUST be wrapped in a scrollable container for overflow.

**Scenario: Desktop horizontal layout**
- GIVEN a viewport width of 1024px
- WHEN the bracket renders
- THEN RO16 nodes appear in the leftmost column, QF in the next, SF next, Final and Third Place in the rightmost column
- AND connector lines curve left-to-right between columns

**Scenario: Mobile vertical layout**
- GIVEN a viewport width of 375px
- WHEN the bracket renders
- THEN RO16 nodes appear in the top row, QF below, SF below, Final and Third Place in the bottom row
- AND connector lines curve top-to-bottom between rows
- AND the container is horizontally scrollable if content overflows

#### Requirement: Match Node Design
Each match node MUST use the "ticket stub" shape: rounded corners on the entry side, sharp on the exit side. Team names MUST use Oswald font. Scores MUST use IBM Plex Mono. The node MUST have a subtle border in Stadium White (`#F4F6F8`) on Midnight Blue (`#1A1A2E`) background.

**Scenario: Match node visual identity**
- GIVEN a match node for France vs Argentina (4–3)
- WHEN the node renders
- THEN "France" and "Argentina" are displayed in Oswald
- THEN "4–3" is displayed in IBM Plex Mono
- THEN the node has rounded-left, sharp-right corners on desktop (reversed on mobile)

#### Requirement: Golden Thread Connectors
Connector lines between match nodes MUST use Gold Trophy (`#D4AF37`) color with `stroke-width: 2`. The connector path MUST be generated by `d3-shape` link curves. On hover of a match node, its outgoing connector line SHOULD animate (stroke brightens or pulses) to indicate the "Golden Thread" signature element.

**Scenario: Connector links winner to next round**
- GIVEN France wins RO16 match and advances to QF
- WHEN the bracket renders
- THEN a Gold Trophy-colored curve connects France's RO16 node to the QF match slot
- AND the curve uses `d3-shape` link generator

#### Requirement: Offline Operation
The bracket MUST render without network requests after initial page load. All match data MUST come from the Zustand store. The `d3-shape` library MUST be bundled as a dependency, not loaded from CDN.

**Scenario: Bracket renders offline**
- GIVEN the app has been loaded once and the browser is now offline
- WHEN the user navigates to `/bracket`
- THEN the full knockout tree renders with all nodes, scores, and connectors
