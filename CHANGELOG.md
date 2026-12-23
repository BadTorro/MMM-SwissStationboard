# MMM-SwissStationboard Change Log

## [1.0.0] - Jan 22th 2018

Initial Release

## [1.1.0] - Jan 30th 2018

Added the possibility to hide the not reachable combinations.

## [1.1.1]

Updated documentation and clarified the configuration details. Also fixed the refresh callback to use the module instance correctly.

## [1.2.0] - Unreleased

### Changed

- Switched the data source from the search.ch API to transport.opendata.ch.
- Departures are now requested with `fetch`, and only the fields the module needs are requested.
- Added icons for boats and cable cars.
- Removed unused Grunt dev dependencies.

### Fixed

- Fading now follows the rows that are displayed, also when unreachable departures are hidden.
- The number of requested departures no longer becomes negative or very large when `hideNotReachable` is set. Departures that are clearly out of reach are skipped through the request time.
- Station names are URL-encoded, so names containing `&`, `#` or `+` work.
- Added the missing `retryDelay` option; a failed first load is retried after 30 seconds.
- Unexpected or empty responses no longer crash the module; an unknown station shows "Station not found".
- Platform changes no longer show a raw `!` marker.
- Missing delay values are treated as no delay.
- API text is inserted as text rather than HTML.
- Removed invalid `//` comment from the stylesheet.
