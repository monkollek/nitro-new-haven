# Barrier and ramp records

`ramps-to-check.csv` lists each place we have built where a mapped crossing meets the sidewalk and no source records the kerb: 24 on Chapel Street, 24 on Elm Street, and 6 at the crossings halfway along Church and College Streets. The game assumes a ramp there until someone checks. The sheets to print are `docs/ramp-checklist.html` (Chapel) and `docs/ramp-checklist-green.html` (the rest). The pipeline rewrites this file, so do not type into it.

Two rows can share one position. That happens where one corner serves two crossings.

When a ramp is checked, its record goes in a separate hand-kept file with the date and an optional photo, and its status becomes `confirmed`.

`street-osm.csv` (fences and stairs, from OpenStreetMap) and `street-state.csv` (driveways, from state data) are also rewritten by the pipeline. Fence heights, stair widths and lowered driveway kerbs are assumed, and say so.

Positions come from OpenStreetMap crossings (© OpenStreetMap contributors, ODbL). Latitude and longitude are WGS84, so they can be pasted into a phone map.
