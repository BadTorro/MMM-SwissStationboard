# MMM-SwissStationboard

This is a module for the [MagicMirror²](https://github.com/MichMich/MagicMirror/) that shows upcoming departures from a Swiss station.

It displays the next train, tram, bus, boat and cable car departures for a configured stop, including delay information, platform changes and destination details. The data is fetched from the [Swiss public transport API](https://transport.opendata.ch/) (transport.opendata.ch).

Special thanks to [nixnuex](https://github.com/nixnuex/MMM-SwissCommute) for the original inspiration.

## Example

![Stationboard](Stationboard.PNG)

## Installation

Navigate to your MagicMirror modules folder:

```shell
cd ~/MagicMirror/modules
```

Clone the repository:

```shell
git clone https://github.com/BadTorro/MMM-SwissStationboard
```

The module has no dependencies, so there is no `npm install` step. Add the module to your MagicMirror config and restart MagicMirror².

## Updating

```shell
cd ~/MagicMirror/modules/MMM-SwissStationboard
git pull
```

Version 1.2.0 switched the data source from search.ch to transport.opendata.ch. Existing configurations keep working without changes. If you used a search.ch station ID for `stop`, check it against the [locations endpoint](https://transport.opendata.ch/v1/locations?query=Bern) or use the station name instead. See the [CHANGELOG](CHANGELOG.md) for all changes.

## Configuration

Add the following block to the `modules` array in `config/config.js`:

```js
modules: [
  {
    module: 'MMM-SwissStationboard',
    position: 'bottom_left',
    header: 'Train Connections',
    config: {
      stop: 'Bern',
      maximumEntries: 5,
      minWalkingTime: 10,
      hideTrackInfo: false,
      hideNotReachable: false,
      updateInterval: 2 * 60 * 1000
    }
  }
]
```

## Configuration options

| Option | Description |
|---|---|
| `stop` | Required. Departure station name or station ID. You can look up station names and IDs via the [locations endpoint](https://transport.opendata.ch/v1/locations?query=Einsiedeln). |
| `maximumEntries` | Optional. Maximum number of departures displayed. Type: `int`. Default: `5`. |
| `minWalkingTime` | Optional. Minimum walking time in minutes required to reach the configured stop. Departures you cannot reach in time are shown in a darker style. Delays are taken into account, so a late departure can still count as reachable. Type: `int`. Default: `-1` (off). |
| `hideTrackInfo` | Optional. Hide the platform/track column. Type: `boolean` or `int` (`0`/`1`). Default: `0`. |
| `hideNotReachable` | Optional. Hide departures that are not reachable within `minWalkingTime` instead of dimming them. The module then requests extra departures, so `maximumEntries` rows are still shown. Type: `boolean` or `int` (`0`/`1`). Default: `0`. |
| `updateInterval` | Optional. Time between API refreshes in milliseconds. Default: `120000` (2 minutes). |
| `retryDelay` | Optional. Time before retrying in milliseconds if the first load fails. Default: `30000`. |
| `domRefresh` | Optional. Time between DOM refreshes in milliseconds. Default: `30000`. |
| `fade` | Optional. Fade out the lower rows of the list. Type: `boolean`. Default: `true`. |
| `fadePoint` | Optional. Where the fade starts, as a fraction of the list (`0` = top, `1` = no fade). Default: `0.25`. |
| `animationSpeed` | Optional. Duration of the update animation in milliseconds. Default: `2000`. |
| `initialLoadDelay` | Optional. Delay before the first API request in milliseconds. Default: `0`. |

## Notes

- This module uses the [transport.opendata.ch stationboard API](https://transport.opendata.ch/docs.html#stationboard).
- The API is free and does not require an API key. There is no fixed request limit, but clients that poll every few seconds are throttled, so keep `updateInterval` at a minute or more.
- The module shows delays and highlights changed platforms in red.
- Each row has an icon for the transport type: train, tram, bus, boat or cable car (including funiculars and gondolas).
- Station names with special characters such as `&`, `+` or `#` are supported.
- If the station cannot be found, the module shows "Station not found". If there are no upcoming departures, it shows "No departures found".
- If the first request fails, the module retries after `retryDelay`. If a later request fails, it keeps showing the last departures it loaded and tries again at the next `updateInterval`.
- Icons use Font Awesome 6, which ships with current MagicMirror² versions.

## Troubleshooting

If you run into a problem, please open a detailed [issue](https://github.com/BadTorro/MMM-SwissStationboard/issues) or use the MagicMirror forum thread linked below:

https://forum.magicmirror.builders/topic/6342/mmm-swissstationboard
