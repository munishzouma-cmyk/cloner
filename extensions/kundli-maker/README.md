# Kundli Maker

A Chrome extension that makes a Vedic birth chart (janam kundli) on the device. Birth details are not uploaded.

It uses Lahiri ayanamsa, whole-sign houses, and the mean lunar node. You get the North Indian chart, the South Indian chart, navamsa, graha table, birth panchang, and Vimshottari dasha.

## Load it in Chrome before it is in the store

```bash
cd extensions/kundli-maker
npm install
npm test
npm run build
```

`src/cities.json` and the icons are already included. `npm run cities` rebuilds the place list only if you have a fresh GeoNames download in `/tmp/geonames`.

In Chrome, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked**, and select `extensions/kundli-maker/release`.

Click the toolbar icon. It opens a full tab. Pin the icon if you do not see it.

The store package is `extensions/kundli-maker/store/kundli-maker-1.0.0.zip`. Publishing steps are in `STORE.md`.

## What the chart is

The positions are astronomical. A check against a published Lahiri chart for 14 March 1991, 04:18, Chicago matches the lagna and grahas to about one arcminute. That is close enough to read signs, nakshatras, and houses. A birth within a minute of a sign change can still fall on either side of the line, so the recorded time matters.

This is a study chart. It is not a prediction, and it is not medical, legal, or financial advice.

City coordinates are from GeoNames (`https://www.geonames.org/`), used under CC-BY 4.0. Planetary positions use Astronomy Engine, MIT licensed.
