# world-cup-map Specification

## Purpose

Interactive choropleth world map that colors countries by their final World Cup tournament standing, with hover tooltips and click navigation.

## Requirements

### Requirement: Map Rendering

The system MUST render a full-width SVG world map using `react-simple-maps` with TopoJSON `world-110m`. Each country geography MUST be filled with a color derived from its tournament standing: Gold (`#D4AF37`) for 1st, Silver (`#C0C0C0`) for 2nd, Bronze (`#CD7F32`) for 3rd, neutral gray (`#9CA3AF`) for group-stage eliminated participants, and light gray (`#E5E7EB`) for non-participating nations.

#### Scenario: Participating country colored by standing

- GIVEN a tournament dataset with France as 1st place and `isoAlpha3: "FRA"`
- WHEN the map renders
- THEN the France geography is filled with Gold (`#D4AF37`)
- AND non-participating countries (no matching `isoAlpha3`) are filled with light gray (`#E5E7EB`)

#### Scenario: ISO-A3 override for edge cases

- GIVEN a team with `isoAlpha3` that does not match TopoJSON's `ISO_A3` property (e.g., historical name change)
- WHEN the map resolves country color
- THEN the system MUST consult `isoOverrides.ts` before falling back to neutral gray
- AND if an override exists, the correct geography is colored

### Requirement: Hover Tooltip

The system MUST display a floating tooltip when the user hovers over a participating country. The tooltip MUST show the team name, flag emoji (if available), tournament standing, and group letter. The tooltip MUST follow the mouse cursor and MUST NOT clip outside the viewport.

#### Scenario: Hover reveals team details

- GIVEN the map is rendered with Argentina (`isoAlpha3: "ARG"`, group "D", standing 16th)
- WHEN the user hovers over Argentina's geography
- THEN a tooltip appears showing "Argentina 🇦🇷", "16th Place", "Group D"
- AND the tooltip is positioned near the cursor

#### Scenario: Hover over non-participating country

- GIVEN the map is rendered
- WHEN the user hovers over a country with no tournament entry
- THEN no tooltip is displayed

### Requirement: Click Navigation

The system MUST navigate to `/tabla` with the clicked team highlighted when a user clicks a participating country. The highlighted team ID MUST be passed via URL query parameter (`?highlight={teamId}`) or shared Zustand state.

#### Scenario: Click navigates to standings with highlight

- GIVEN the map is rendered with Brazil (`teamId: "BRA"`)
- WHEN the user clicks Brazil's geography
- THEN the app navigates to `/tabla?highlight=BRA`
- AND the Brazil row in the standings table is visually highlighted

### Requirement: Responsive Layout

The map MUST fill the available viewport width. A floating legend and controls (zoom reset) MUST be positioned at the bottom-left corner and MUST remain accessible on viewports from 320px to 2560px wide.

#### Scenario: Map adapts to narrow viewport

- GIVEN a viewport width of 375px (mobile)
- WHEN the map renders
- THEN the SVG fills the full width
- AND the legend/controls are visible and not clipped

### Requirement: Offline Operation

The map MUST render without network requests after initial page load. The TopoJSON asset MUST be bundled in `/public` and the tournament data MUST be loaded from the Zustand store hydrated at layout mount.

#### Scenario: Map works offline

- GIVEN the app has been loaded once and the browser is now offline
- WHEN the user navigates to `/mapa`
- THEN the map renders with all country colors and interactions functional
- AND no network errors appear in the console
