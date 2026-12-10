import assert from "node:assert/strict";
import test from "node:test";
import { createKundli, lahiriAyanamsa, norm, tropicalAscendant } from "../src/engine.js";
import { MakeTime, SiderealTime } from "astronomy-engine";

test("Lahiri ayanamsa at J2000 is 23°51′11″", () => {
  const value = lahiriAyanamsa(MakeTime(new Date(Date.UTC(2000, 0, 1, 12, 0, 0))));
  assert.ok(Math.abs(value - (23 + 51 / 60 + 11 / 3600)) < 0.02, `got ${value}`);
});

test("zero latitude and local sidereal time 0h puts the tropical ascendant at 90°", () => {
  const time = MakeTime(new Date(Date.UTC(2000, 0, 1, 12, 0, 0)));
  const longitude = norm(-SiderealTime(time) * 15);
  const east = longitude > 180 ? longitude - 360 : longitude;
  const ascendant = tropicalAscendant(time, 0, east);
  assert.ok(Math.abs(norm(ascendant) - 90) < 0.05, `asc ${ascendant}`);
});

test("15 August 1947 midnight at New Delhi puts the sidereal Sun in Cancer", () => {
  const chart = createKundli({
    name: "Independence midnight",
    year: 1947,
    month: 8,
    day: 15,
    hour: 0,
    minute: 0,
    latitude: 28.6139,
    longitude: 77.209,
    timeZone: "Asia/Kolkata",
    place: "New Delhi",
  });
  const sun = chart.planets.find((planet) => planet.id === "su");
  assert.equal(sun.sign, "Cancer");
  assert.ok(sun.longitude > 115 && sun.longitude < 125, `sun ${sun.longitude}`);
});

test("14 March 1991, 04:18, Chicago matches a published Lahiri chart", () => {
  const chart = createKundli({
    name: "Sample chart",
    year: 1991,
    month: 3,
    day: 14,
    hour: 4,
    minute: 18,
    latitude: 41.8781,
    longitude: -87.6298,
    timeZone: "America/Chicago",
    place: "Chicago",
  });
  const byId = Object.fromEntries(chart.planets.map((planet) => [planet.id, planet]));
  assert.equal(chart.lagna.sign, "Capricorn");
  assert.equal(chart.lagna.degreeText, "15°19′");
  assert.equal(byId.su.degreeText, "29°36′");
  assert.equal(byId.su.sign, "Aquarius");
  assert.equal(byId.mo.sign, "Aquarius");
  assert.equal(byId.mo.degreeText, "6°20′");
  assert.equal(byId.ma.sign, "Taurus");
  assert.equal(byId.me.sign, "Pisces");
  assert.equal(byId.me.degreeText, "11°03′");
  assert.equal(byId.ju.sign, "Cancer");
  assert.equal(byId.ju.retrograde, true);
  assert.equal(byId.ve.sign, "Aries");
  assert.equal(byId.ve.degreeText, "0°50′");
  assert.equal(byId.sa.sign, "Capricorn");
  assert.equal(byId.sa.degreeText, "10°00′");
  assert.equal(byId.ra.sign, "Capricorn");
  assert.equal(byId.ra.degreeText, "1°34′");
  assert.equal(byId.ke.sign, "Cancer");
  assert.equal(norm(byId.ke.longitude - byId.ra.longitude), 180);
  assert.equal(chart.panchang.nakshatra.name, "Dhanishta");
  assert.equal(chart.panchang.nakshatra.pada, 4);
  assert.equal(chart.dasha.lord, "Mars");
  assert.equal(chart.houses[0].sign, "Capricorn");
  assert.equal(chart.houses.length, 12);
});
