# Mansfield crash screening data

## Crash records

The [Connecticut Crash Data Repository][crash] and [crash layer][layer]
provided the reported location, time, severity and weather. The November 5,
2026 snapshot covers 2021–2025 in local time within Mansfield. Of 2,260
reports, 1,808 were on roads, 355 in parking lots and 97 at other locations.
One row in the source represents one reported crash. The fatal crash map
includes all eight fatal crashes, including one parking lot case.

`grid-counts.csv` gives road crash totals per 500 m square in 2021–2023
and 2024–2025. The top ten rule includes ties. The 11 original cells
contained 273 of the 785 later road crashes. Nine made both lists.
This is a retrospective check. The full five-year map was already known.

## Traffic and crash matching

The [CTI State Segments layer][traffic] provides CTDOT annual average
daily traffic (vehicles per day), section lengths and mileposts (miles).
The December 12, 2026 expansion covers 118 sections in Mansfield
(TownId 77, miles 1.01–11.86). The traffic viewer also shows Tolland
County (160 sections) and the full CT 195 route (172 sections).

`ct195-segment-audit.csv` has one row per Mansfield section. Matching
uses the reported road name and location type, a distance of up to 20 m
and a lead of at least 5 m over the next closest section. Each annual
exposure equals vehicles per day times days in the year times section
length. The rate uses the sum of 2021–2024 crashes and miles. The 2025
reports enter the five-year counts only. See the [public methods][site]
for display rules, limitations and examples.

## Other comparisons

The [basketball schedules][games] cover four men's regular seasons from
2021–22 to 2024–25. Both venue rows count **Mansfield** road crashes
within six hours starting two hours before scheduled tipoff. Comparison
dates use the same weekday and time in a nearby week, skipping other
men's home dates and already used dates. Attendance and hourly traffic
are unknown. Regional campus comparisons start within one kilometer of
each campus address. Interstate percentages use matched state-road
crashes as the denominator.

## Reproduction and permissions

Run `python verify_results.py` from the presentation
directory. It checks the two aggregate tables against the route display
and hourly totals. It does not recreate every plot or reassign individual
crashes. Source services may change after the snapshots above.

The raw crash records are omitted. Check the source providers' current
terms before reusing or redistributing their data. The road and place
database in `atlas/atlas.js` is © OpenStreetMap contributors under the
[Open Database License][osm]. Leaflet uses the BSD 2-Clause license
included in `atlas/leaflet-license.txt`. The project claims no additional
rights to third-party material. Codex assisted with research, code,
visualizations, the site, slide editing and documentation.

[crash]: https://www.ctcrash.uconn.edu/
[layer]: https://gis.cti.uconn.edu/arcgis/rest/services/Crash_Dashboards/ConnecticutCrash/FeatureServer/0
[traffic]: https://gis.cti.uconn.edu/arcgis/rest/services/CTI/Streetlight_AADT/FeatureServer/4
[games]: https://uconnhuskies.com/sports/mens-basketball/schedule
[site]: https://github.com/user94764/before-you-drive
[osm]: https://www.openstreetmap.org/copyright
