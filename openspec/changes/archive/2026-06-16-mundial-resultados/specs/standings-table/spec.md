# standings-table Specification

## Purpose

Group-stage standings tables and overall tournament ranking derived from match results, with cross-view highlight state from the map.

## Requirements

### Requirement: Group Standings Tables

The system MUST render eight group tables (A–H), each showing: position, team name, matches played (P), wins (W), draws (D), losses (L), goals for (GF), goals against (GA), goal difference (GD), and points (Pts). Standings MUST be computed from group-stage matches via pure selectors. Tiebreakers MUST follow FIFA rules: points → goal difference → goals scored.

#### Scenario: Group table with correct standings

- GIVEN group A matches: Uruguay 1–0 Egypt, Russia 5–0 Saudi Arabia, Uruguay 1–0 Saudi Arabia, Russia 3–1 Egypt, Uruguay 3–0 Russia, Saudi Arabia 2–1 Egypt
- WHEN the standings selector computes group A
- THEN Uruguay is 1st (9 pts, GD +5), Russia 2nd (6 pts, GD +4), Saudi Arabia 3rd (3 pts, GD −5), Egypt 4th (0 pts, GD −4)

#### Scenario: Tiebreaker by goal difference

- GIVEN two teams with equal points in the same group
- WHEN the standings selector ranks them
- THEN the team with higher GD is placed above
- AND if GD is also equal, the team with higher GF is placed above

### Requirement: Overall Tournament Ranking

The system MUST compute and display an overall ranking (1st–32nd) derived from knockout depth combined with group-stage points. The ranking MUST be computed via a pure selector. The ranking list MUST show position, team name, flag emoji, and final standing label (e.g., "Champion", "Runner-up", "Group Stage").

#### Scenario: Champion ranked 1st

- GIVEN France won the final match
- WHEN the overall ranking selector computes standings
- THEN France is ranked 1st with label "Champion"

#### Scenario: Group-stage eliminated teams ranked by points

- GIVEN teams eliminated in group stage with different point totals
- WHEN the overall ranking selector computes standings
- THEN teams with more group points are ranked higher
- AND all group-stage teams are ranked below knockout participants

### Requirement: Cross-View Highlight

The system MUST highlight a team's row in the standings table when that team is hovered on the map. The highlight state MUST be shared via Zustand (`hoveredTeamId`). The highlighted row MUST use a distinct visual treatment (background color or border accent in Gold Trophy `#D4AF37`).

#### Scenario: Map hover highlights table row

- GIVEN the map view and table view are both open (or the user navigates from map to table)
- WHEN the user hovers over Germany on the map, setting `hoveredTeamId: "GER"`
- THEN the Germany row in the standings table is highlighted with Gold Trophy accent
- AND the highlight clears when the user moves the cursor away

### Requirement: Responsive Layout

The system MUST render group tables in a two-column grid on viewports ≥768px and in a single stacked column on viewports <768px. The overall ranking MUST appear as a sidebar on desktop and as a top section on mobile.

#### Scenario: Desktop two-column layout

- GIVEN a viewport width of 1024px
- WHEN the standings view renders
- THEN groups A–D appear in the left column and E–H in the right column
- AND the overall ranking appears in a sidebar

#### Scenario: Mobile stacked layout

- GIVEN a viewport width of 375px
- WHEN the standings view renders
- THEN all eight group tables stack vertically
- AND the overall ranking appears above the group tables

### Requirement: Offline Operation

The standings MUST be computed client-side from the Zustand store without any runtime API calls. All match data MUST be available after initial hydration.

#### Scenario: Standings render offline

- GIVEN the app has been loaded once and the browser is now offline
- WHEN the user navigates to `/tabla`
- THEN all group tables and the overall ranking render with correct computed values
