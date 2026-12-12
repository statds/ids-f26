# Mansfield crash screening data

The Connecticut Crash Data Repository and CTDOT/UConn public crash
layer supplied crash locations, reporting year, road name, location
type and injury outcome. The November 5, 2026 local-time snapshot
covers 2021–2025. Spatial inclusion uses the Mansfield boundary.
The main grid analysis uses the 1,808 road records within that boundary.

https://www.ctcrash.uconn.edu/

The CTI Streetlight_AADT service, layer 4, supplies section IDs,
geometry, functional class, mileposts, miles and annual average daily
traffic (vehicles/day). Expanded December 12, 2026 to 118 Mansfield sections (CTI TownId 77, miles 1.01–11.86). The separate traffic viewer covers all 172 CT 195 sections, including 160 in Tolland County. The
four-year exposure total sums annual traffic times calendar days times
section length. The 2025 crash count contributes to five-year screening.

https://gis.cti.uconn.edu/arcgis/rest/services/CTI/Streetlight_AADT/FeatureServer/4

ct195-segment-audit.csv contains derived section summaries, one row
per complete corridor unit. The comparison uses matched crashes.
A small denominator makes a short section particularly sensitive to
individual events. Exact acquisition time for the traffic extract and
redistribution terms for raw CT records have not been established.

Routing uses local OpenStreetMap network and place data under ODbL.
https://www.openstreetmap.org/copyright

grid-counts.csv gives road crash totals by 500 m square for 2021–2023 and 2024–2025.
Run `python verify_results.py` from the presentation directory to verify grid counts and the 2021–2024 section comparison.
