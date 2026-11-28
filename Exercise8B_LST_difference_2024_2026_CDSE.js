//VERSION=3
// Exercise 8 - Band 10 difference between two dates, Landsat 8-9 L1 (CDSE)
// Map: second date minus first date, brightness temperature of band 10.
// A difference in Kelvin is the same as a difference in degrees C.
//
// Copernicus Browser set-up (the Browser allows at most about 6 months
// in one time range, so the two dates are loaded as two datasets):
// 1. Collection Landsat 8-9 L1, cloud cover 100%.
// 2. Date: the SECOND date (e.g. 2026-08-08).
// 3. Custom > Custom script > tick "Use additional datasets (advanced)".
// 4. Additional datasets: choose Landsat-8/9 L1, click +.
//    Tick "Customize timespan" and set the FIRST date (e.g. 2024-08-10),
//    from 00:00 to 23:59.
// 5. Paste this script, Apply.

// ---- SETTINGS -----------------------------------------------------
var SECOND = "LANDSAT-OT-L1";     // primary dataset alias: second date
var FIRST = "LANDSAT-OT-L1-1";    // additional dataset alias: first date
var RANGE = 10;                   // colour scale: -RANGE (blue) to +RANGE (red), degrees
// -------------------------------------------------------------------

function setup() {
  return {
    input: [
      { datasource: SECOND, bands: ["B10", "dataMask"] },
      { datasource: FIRST, bands: ["B10", "dataMask"] }
    ],
    output: [
      { id: "default", bands: 4 },
      { id: "index", bands: 1, sampleType: "FLOAT32" },          // value shown by the pin
      { id: "eobrowserStats", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ],
    mosaicking: "ORBIT"
  };
}

// First valid band 10 value of a dataset, or null
function b10(list) {
  if (!list) return null;
  if (!Array.isArray(list)) list = [list];
  for (var i = 0; i < list.length; i++) {
    if (list[i].dataMask && list[i].B10 > 0) return list[i].B10;
  }
  return null;
}

// Blue = cooler on the second date, white = no change, red = hotter
var viz = new ColorRampVisualizer([
  [-RANGE, 0x2166ac], [-RANGE / 2, 0x92c5de], [0, 0xf7f7f7],
  [RANGE / 2, 0xf4a582], [RANGE, 0xb2182b]
]);

function evaluatePixel(samples) {
  var a = b10(samples[FIRST]);
  var b = b10(samples[SECOND]);
  if (a === null && b === null) {           // nothing found: transparent
    return { default: [0, 0, 0, 0], index: [NaN], eobrowserStats: [NaN], dataMask: [0] };
  }
  if (a === null || b === null) {           // only one date: grey
    var g = (a === null) ? 0.35 : 0.75;     // dark = only second date, light = only first
    return { default: [g, g, g, 1], index: [NaN], eobrowserStats: [NaN], dataMask: [1] };
  }
  var diff = b - a;
  var rgb = viz.process(diff);
  return { default: [rgb[0], rgb[1], rgb[2], 1], index: [diff], eobrowserStats: [diff], dataMask: [1] };
}
