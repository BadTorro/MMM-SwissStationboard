# MMM-SwissStationboard

This is a module for the [MagicMirror²](https://github.com/MichMich/MagicMirror/) that shows upcoming departures from a Swiss station.

It displays the next train, tram, bus and other departures for a configured stop, including delay information, platform changes and destination details. The data is fetched from the [search.ch Fahrplan API](https://fahrplan.search.ch/api/help).

Special thanks to [nixnuex](https://github.com/nixnuex/MMM-SwissCommute) for the original inspiration.

## Example

![Stationboard](https://github.com/vanhoekd/MMM-SwissStationboard/blob/master/Stationboard.PNG)

## Installation

Navigate to your MagicMirror modules folder:

```shell
cd ~/MagicMirror/modules
```

Clone the repository:

```shell
git clone https://github.com/vanhoekd/MMM-SwissStationboard
```

Then add the module to your MagicMirror config.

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
| `stop` | Required. Departure station name or station ID. You can look up station names and IDs via the [search.ch API](https://fahrplan.search.ch/api/stationboard.json?limit=1&stop=Einsiedeln). |
| `maximumEntries` | Optional. Maximum number of departures displayed. Type: `int`. Default: `5`. |
| `minWalkingTime` | Optional. Minimum walking time in minutes required to reach the configured stop. If the connection is not reachable in time, it is displayed in a darker style. Type: `int`. Default: `-1`. |
| `hideTrackInfo` | Optional. Hide the platform/track column. Type: `boolean` or `int` (`0`/`1`). Default: `0`. |
| `hideNotReachable` | Optional. Hide departures that are not reachable within the configured walking time. Type: `boolean` or `int` (`0`/`1`). Default: `0`. |
| `updateInterval` | Optional. Time between API refreshes in milliseconds. Default: `120000` (2 minutes). |
| `domRefresh` | Optional. Time between DOM refreshes in milliseconds. Default: `30000`. |

## Notes

- This module uses the [search.ch stationboard API](https://fahrplan.search.ch/api/help).
- The API is free for regular usage and does not require an API key for the typical limits.
- The module supports delayed departures and displays whether the track/platform has changed.

## Troubleshooting

If you run into a problem, please open a detailed issue in the project repository or use the MagicMirror forum thread linked below:

https://forum.magicmirror.builders/topic/6342/mmm-swissstationboard
