/* global Module, Log, moment, config */

/* Magic Mirror
 * Module: MMM-SwissStationboard
 *
 * By vanhoekd
 * based on MMM-SwissCommute by nixnuex
 *
 * MIT Licensed.
 */

Module.register("MMM-SwissStationboard", {
	// Define module defaults
	defaults: {
		updateInterval: 2 * 60 * 1000, // Update every 2 minutes. transport.opendata.ch has no fixed limit but throttles clients that poll every few seconds.
		retryDelay: 30 * 1000, // Retry after 30 seconds if the first load fails.
		animationSpeed: 2000,
		fade: true,
		fadePoint: 0.25, // Start on 1/4th of the list.
		initialLoadDelay: 0, // Start delay in milliseconds.

		domRefresh: 30 * 1000, // Refresh the DOM every 30 s.

		apiBase: "https://transport.opendata.ch/v1/stationboard",
		stop: "",
		maximumEntries: 5, // Total maximum entries
		minWalkingTime: -1,
		hideTrackInfo: 0,
		hideNotReachable: 0
	},

	// Departures fetched in addition to maximumEntries, so that enough remain after
	// hiding departures that cannot be reached.
	extraEntries: 30,

	// When hiding unreachable departures, start the request this many minutes before
	// the walking time, so that delayed departures are still included.
	delayMargin: 10,

	requiresVersion: "2.1.0", // Required version of MagicMirror

	// Define start sequence.
	start: function () {
		Log.info("Starting module: " + this.name);

		// Set locale.
		moment.locale(config.language);

		this.trains = [];
		this.loaded = false;
		this.message = "";
		this.updateTimer = null;
		this.scheduleUpdate(this.config.initialLoadDelay);

		// Update the DOM separately, not only when new data arrives.
		var self = this;
		setInterval(function () {
			self.updateDom(self.config.animationSpeed);
		}, this.config.domRefresh);
	},

	// Define required styles.
	getStyles: function () {
		return ["MMM-SwissStationboard.css", "font-awesome.css"];
	},

	// Define required scripts.
	getScripts: function () {
		return ["moment.js"];
	},

	// Returns true if the departure can no longer be reached within the walking time.
	isNotReachable: function (train, now) {
		var minutesLeft = moment(train.departureTimestampRaw).diff(now, "minutes");
		if (train.delay > 0) {
			minutesLeft += train.delay;
		}
		return minutesLeft < this.config.minWalkingTime;
	},

	// Returns the Font Awesome icon class for a departure type.
	getIcon: function (type) {
		switch (type) {
			case "bus":
				return "fa-bus";
			case "tram":
				return "fa-subway";
			case "ship":
				return "fa-ship";
			case "cableway":
				return "fa-cable-car";
			case "train":
				return "fa-train";
			default:
				return "fa-route";
		}
	},

	// Override dom generator.
	getDom: function () {
		var wrapper = document.createElement("div");

		if (!this.config.stop) {
			wrapper.innerHTML = "Invalid starting point";
			wrapper.className = "dimmed light small";
			return wrapper;
		}

		if (!this.loaded) {
			wrapper.innerHTML = "Loading trains ...";
			wrapper.className = "dimmed light small";
			return wrapper;
		}

		if (this.message) {
			wrapper.textContent = this.message;
			wrapper.className = "dimmed light small";
			return wrapper;
		}

		var now = moment();
		var visible = [];
		for (var i = 0; i < this.trains.length && visible.length < this.config.maximumEntries; i++) {
			var candidate = this.trains[i];
			var notReachable = this.isNotReachable(candidate, now);
			if (notReachable && this.config.hideNotReachable) {
				continue;
			}
			visible.push({ train: candidate, notReachable: notReachable });
		}

		var table = document.createElement("table");
		table.className = "small";

		var fadePoint = Math.max(0, this.config.fadePoint);
		var startingPoint = visible.length * fadePoint;
		var steps = visible.length - startingPoint;

		for (var r = 0; r < visible.length; r++) {
			var train = visible[r].train;
			var row = document.createElement("tr");
			if (visible[r].notReachable) {
				row.className = "darkgrey";
			}

			// Time
			var depCell = document.createElement("td");
			depCell.className = "align-left departuretime";
			depCell.textContent = train.departureTimestamp;
			row.appendChild(depCell);

			// Delay
			var delayCell = document.createElement("td");
			delayCell.className = "delay";
			if (train.delay > 0) {
				delayCell.className = "delay red";
				delayCell.textContent = "+" + train.delay + " min";
			}
			row.appendChild(delayCell);

			// Line
			var trainNumberCell = document.createElement("td");
			trainNumberCell.className = "align-left";
			var icon = document.createElement("i");
			icon.className = "fa " + this.getIcon(train.type);
			trainNumberCell.appendChild(icon);
			trainNumberCell.appendChild(document.createTextNode(" " + train.number));
			row.appendChild(trainNumberCell);

			// Track
			if (!this.config.hideTrackInfo) {
				var trackCell = document.createElement("td");
				trackCell.textContent = train.track;
				trackCell.className = train.trackChange ? "align-right track red" : "align-right track";
				row.appendChild(trackCell);
			}

			// Direction
			var trainToCell = document.createElement("td");
			trainToCell.textContent = train.to;
			trainToCell.className = "align-right trainto";
			row.appendChild(trainToCell);

			if (this.config.fade && fadePoint < 1 && r >= startingPoint) {
				var currentStep = r - startingPoint;
				row.style.opacity = 1 - (1 / steps) * currentStep;
			}

			table.appendChild(row);
		}

		return table;
	},

	/* getData()
	 * Requests the stationboard and calls processData on a successful response.
	 */
	getData: function () {
		var self = this;
		var url = this.config.apiBase + this.getParams();

		fetch(url)
			.then(function (response) {
				if (!response.ok) {
					throw new Error("HTTP " + response.status);
				}
				return response.json();
			})
			.then(function (data) {
				self.processData(data);
			})
			.catch(function (error) {
				Log.error(self.name + ": Could not load departures: " + error.message);
			})
			.then(function () {
				self.scheduleUpdate(self.loaded ? undefined : self.config.retryDelay);
			});
	},

	/* getParams()
	 * Generates the url parameters based on the config.
	 *
	 * return String - URL params.
	 */
	getParams: function () {
		var params = [
			"station=" + encodeURIComponent(this.config.stop),
			"fields[]=station/name",
			"fields[]=stationboard/stop/departureTimestamp",
			"fields[]=stationboard/stop/delay",
			"fields[]=stationboard/stop/platform",
			"fields[]=stationboard/stop/prognosis/platform",
			"fields[]=stationboard/category",
			"fields[]=stationboard/categoryCode",
			"fields[]=stationboard/number",
			"fields[]=stationboard/to"
		];

		var limit = this.config.maximumEntries;
		if (this.config.hideNotReachable && this.config.minWalkingTime > 0) {
			// Skip departures that are clearly out of reach, but keep a margin for delays.
			var offset = this.config.minWalkingTime - this.delayMargin;
			if (offset > 0) {
				params.push("datetime=" + encodeURIComponent(moment().add(offset, "minutes").format("YYYY-MM-DD HH:mm")));
			}
			limit += this.extraEntries;
		}
		params.push("limit=" + limit);

		return "?" + params.join("&");
	},

	/* getType(connection)
	 * Maps the API category to one of: train, tram, bus, ship, cableway, other.
	 */
	getType: function (connection) {
		var category = (connection.category || "").toUpperCase();
		if (["T", "TRAM", "NFT"].indexOf(category) >= 0) {
			return "tram";
		}
		if (["B", "BUS", "NFB", "KB", "EXB", "BN", "BP", "TX"].indexOf(category) >= 0) {
			return "bus";
		}
		if (["BAT", "BAV", "FAE", "SCH"].indexOf(category) >= 0) {
			return "ship";
		}
		if (["FUN", "GB", "PB", "SL", "LB", "ASC"].indexOf(category) >= 0) {
			return "cableway";
		}

		switch (connection.categoryCode) {
			case 0:
			case 1:
			case 2:
			case 3:
			case 5:
			case 8:
				return "train";
			case 4:
				return "ship";
			case 6:
				return "bus";
			case 7:
				return "cableway";
			case 9:
				return "tram";
			default:
				return "other";
		}
	},

	/* getLineName(connection, type)
	 * Returns the line label, e.g. "S14", "IC 3" for trains and "912" for buses and trams.
	 */
	getLineName: function (connection, type) {
		var category = connection.category || "";
		var number = (connection.number || "").replace(/^0+(?=\d)/, "");
		if (type === "bus" || type === "tram" || !category) {
			return number;
		}
		if (number.indexOf(category) === 0) {
			return number;
		}
		var separator = category === "S" || category === "SN" ? "" : " ";
		return (category + separator + number).trim();
	},

	/* processData(data)
	 * Uses the received data to set the various values.
	 */
	processData: function (data) {
		this.trains = [];
		this.message = "";

		if (!data || !data.station) {
			this.message = "Station not found: " + this.config.stop;
		} else if (!Array.isArray(data.stationboard) || data.stationboard.length === 0) {
			this.message = "No departures found";
		} else {
			for (var i = 0; i < data.stationboard.length; i++) {
				var connection = data.stationboard[i];
				var stop = connection.stop;
				if (!stop || !stop.departureTimestamp) {
					continue;
				}

				var departure = moment.unix(stop.departureTimestamp);
				var plannedTrack = stop.platform || "";
				var actualTrack = (stop.prognosis && stop.prognosis.platform) || "";
				var type = this.getType(connection);

				this.trains.push({
					departureTimestampRaw: departure.valueOf(),
					departureTimestamp: departure.format("HH:mm"),
					delay: parseInt(stop.delay, 10) || 0,
					to: connection.to || "",
					number: this.getLineName(connection, type),
					track: actualTrack || plannedTrack,
					trackChange: actualTrack !== "" && actualTrack !== plannedTrack,
					type: type
				});
			}
		}

		this.loaded = true;
		this.updateDom(this.config.animationSpeed);
	},

	/* scheduleUpdate(delay)
	 * Schedule next update.
	 *
	 * argument delay number - Milliseconds before next update. If empty, this.config.updateInterval is used.
	 */
	scheduleUpdate: function (delay) {
		var nextLoad = this.config.updateInterval;
		if (typeof delay !== "undefined" && delay >= 0) {
			nextLoad = delay;
		}

		var self = this;
		clearTimeout(this.updateTimer);
		this.updateTimer = setTimeout(function () {
			self.getData();
		}, nextLoad);
	}
});
