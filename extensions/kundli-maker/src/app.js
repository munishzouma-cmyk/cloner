import { createKundli, formatWhen } from "./engine.js";
import cityData from "./cities.json";

const ZONES = [
  "Asia/Kolkata", "Asia/Kathmandu", "Asia/Colombo", "Asia/Karachi", "Asia/Dhaka",
  "Asia/Yangon", "Asia/Bangkok", "Asia/Jakarta", "Asia/Singapore", "Asia/Kuala_Lumpur",
  "Asia/Manila", "Asia/Hong_Kong", "Asia/Shanghai", "Asia/Tokyo", "Asia/Seoul",
  "Asia/Dubai", "Asia/Riyadh", "Asia/Tehran", "Asia/Jerusalem", "Asia/Baghdad",
  "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Moscow", "Europe/Istanbul",
  "Africa/Cairo", "Africa/Johannesburg", "Africa/Nairobi", "America/New_York",
  "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Toronto",
  "America/Sao_Paulo", "Pacific/Auckland", "Australia/Sydney", "Australia/Perth", "UTC",
];

const ALIASES = {
  calcutta: "kolkata", bombay: "mumbai", madras: "chennai", bangalore: "bengaluru",
  poona: "pune", trivandrum: "thiruvananthapuram", benares: "varanasi", banaras: "varanasi",
  cochin: "kochi", gurgaon: "gurugram", baroda: "vadodara", trichy: "tiruchirappalli",
  calicut: "kozhikode", mysore: "mysuru", allahabad: "prayagraj", pondicherry: "puducherry",
  delhi: "delhi",
};

const SIGN_ABBR = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const NORTH = [
  [[50, 0], [25, 25], [50, 50], [75, 25]],
  [[0, 0], [50, 0], [25, 25]],
  [[0, 0], [25, 25], [0, 50]],
  [[0, 50], [25, 25], [50, 50], [25, 75]],
  [[0, 50], [25, 75], [0, 100]],
  [[0, 100], [25, 75], [50, 100]],
  [[50, 100], [25, 75], [50, 50], [75, 75]],
  [[50, 100], [100, 100], [75, 75]],
  [[100, 100], [75, 75], [100, 50]],
  [[100, 50], [75, 25], [50, 50], [75, 75]],
  [[100, 50], [75, 25], [100, 0]],
  [[100, 0], [75, 25], [50, 0]],
].map((shape) => shape.map(([x, y]) => [x * 3, y * 3]));

const SOUTH = [
  [11, 0, 1, 2],
  [10, null, null, 3],
  [9, null, null, 4],
  [8, 7, 6, 5],
];

const form = document.querySelector("#birth-form");
const result = document.querySelector("#result");
const intro = document.querySelector("#intro");
const errorBox = document.querySelector("#form-error");
const placeInput = document.querySelector("#place");
const placeList = document.querySelector("#place-list");
const placeHint = document.querySelector("#place-hint");
const timeInput = document.querySelector("#time");
const timeUnknown = document.querySelector("#time-unknown");
const zoneSelect = document.querySelector("#timezone");
const savedList = document.querySelector("#saved-list");

let selected = null;
let activeOption = -1;
const countries = cityData.countries;
const regions = cityData.regions;
const cities = cityData.cities.map(([name, country, region, latitude, longitude, timeZone]) => ({
  name,
  country,
  region,
  latitude,
  longitude,
  timeZone,
  label: [name, regions[region], countries[country]].filter(Boolean).join(", "),
  key: `${name} ${regions[region] || ""} ${countries[country] || ""}`.toLowerCase(),
}));

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value == null || value === false) return;
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, String(value));
  });
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function svg(tag, attrs, children = []) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  children.forEach((child) => node.append(child));
  return node;
}

function ensureZone(zone) {
  if (![...zoneSelect.options].some((option) => option.value === zone)) {
    zoneSelect.append(el("option", { value: zone }, zone.replaceAll("_", " ")));
  }
  zoneSelect.value = zone;
}

ZONES.forEach((zone) => zoneSelect.append(el("option", { value: zone }, zone.replaceAll("_", " "))));
ensureZone("Asia/Kolkata");

function searchPlaces(raw) {
  const typed = raw.trim().toLowerCase();
  const alias = ALIASES[typed];
  const query = alias && alias !== typed ? alias : typed;
  if (query.length < 2) return [];
  const matches = [];
  for (const city of cities) {
    const name = city.name.toLowerCase();
    let score = 0;
    if (name.startsWith(query)) score = 4;
    else if (city.key.includes(query)) score = 1;
    else continue;
    if (city.country === "IN") score += 2;
    matches.push({ city, score });
  }
  matches.sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name));
  return matches.slice(0, 8).map((match) => match.city);
}

function closePlaces() {
  placeList.hidden = true;
  placeList.innerHTML = "";
  placeInput.setAttribute("aria-expanded", "false");
  activeOption = -1;
}

function choosePlace(city) {
  selected = city;
  placeInput.value = city.label;
  document.querySelector("#latitude").value = String(city.latitude);
  document.querySelector("#longitude").value = String(city.longitude);
  document.querySelector("#manual-place").value = city.label;
  ensureZone(city.timeZone);
  placeHint.textContent = `${city.latitude.toFixed(2)}°, ${city.longitude.toFixed(2)}° · ${city.timeZone.replaceAll("_", " ")}`;
  closePlaces();
}

function showPlaces(matches) {
  placeList.innerHTML = "";
  if (!matches.length) {
    closePlaces();
    return;
  }
  matches.forEach((city, index) => {
    const button = el("button", { type: "button", role: "option", id: `place-opt-${index}` }, [
      city.name,
      el("small", {}, [city.region ? regions[city.region] : "", countries[city.country]].filter(Boolean).join(", ")),
    ]);
    button.addEventListener("click", () => choosePlace(city));
    placeList.append(el("li", {}, button));
  });
  placeList.hidden = false;
  placeInput.setAttribute("aria-expanded", "true");
  activeOption = -1;
}

placeInput.addEventListener("input", () => {
  selected = null;
  showPlaces(searchPlaces(placeInput.value));
});

placeInput.addEventListener("keydown", (event) => {
  const options = [...placeList.querySelectorAll("button")];
  if (event.key === "Escape") closePlaces();
  if (!options.length || !["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Enter" && activeOption >= 0) {
    options[activeOption].click();
    return;
  }
  activeOption = event.key === "ArrowDown"
    ? Math.min(options.length - 1, activeOption + 1)
    : Math.max(0, activeOption - 1);
  options.forEach((option, index) => option.setAttribute("aria-selected", String(index === activeOption)));
  placeInput.setAttribute("aria-activedescendant", options[activeOption].id);
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".place-field")) closePlaces();
});

timeUnknown.addEventListener("change", () => {
  timeInput.disabled = timeUnknown.checked;
  if (timeUnknown.checked) timeInput.value = "12:00";
});

function showError(message) {
  errorBox.hidden = !message;
  errorBox.textContent = message || "";
}

function readInput() {
  const date = document.querySelector("#date").value;
  const time = timeInput.value || "12:00";
  const manualOpen = document.querySelector("#manual").open || !selected;
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const latitude = Number(document.querySelector("#latitude").value);
  const longitude = Number(document.querySelector("#longitude").value);
  const place = selected?.label || document.querySelector("#manual-place").value.trim() || placeInput.value.trim();
  if (!selected && manualOpen && (!Number.isFinite(latitude) || !Number.isFinite(longitude))) {
    throw new Error("Choose a city from the list, or open “Place is not in the list” and enter latitude and longitude.");
  }
  return {
    name: document.querySelector("#name").value,
    gender: document.querySelector("#gender").value,
    year, month, day, hour, minute,
    timeUnknown: timeUnknown.checked,
    latitude: selected?.latitude ?? latitude,
    longitude: selected?.longitude ?? longitude,
    timeZone: zoneSelect.value,
    place,
  };
}

function planetMark(planet) {
  const retrograde = planet.retrograde && planet.id !== "ra" && planet.id !== "ke";
  return `${planet.short}${retrograde ? "*" : ""}`;
}

function centroid(points) {
  const total = points.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]);
  return [total[0] / points.length, total[1] / points.length];
}

function northChart(chart) {
  const shapes = NORTH.map((points, index) => {
    const house = chart.houses[index];
    const [x, y] = centroid(points);
    const marks = chart.planets.filter((planet) => planet.house === house.house).map(planetMark);
    return svg("g", {}, [
      svg("polygon", { class: "chart-line", points: points.map((point) => point.join(",")).join(" ") }),
      svg("text", { class: "sign-num", x, y: y - 8, "text-anchor": "middle" }, [`${house.signIndex + 1}`]),
      ...marks.map((mark, markIndex) => svg("text", {
        class: "planet-label",
        x,
        y: y + 10 + markIndex * 13,
        "text-anchor": "middle",
      }, [mark])),
    ]);
  });
  return svg("svg", { viewBox: "0 0 300 300", role: "img", "aria-label": "North Indian rashi chart" }, shapes);
}

function southChart(chart, mode) {
  const cell = 75;
  const groups = [];
  const placed = new Map();
  chart.planets.forEach((planet) => {
    const sign = mode === "navamsa" ? planet.navamsaSignIndex : planet.signIndex;
    const list = placed.get(sign) || [];
    list.push(planetMark(planet));
    placed.set(sign, list);
  });
  const lagnaSign = mode === "navamsa" ? chart.lagna.navamsaSignIndex : chart.lagna.signIndex;
  SOUTH.forEach((row, rowIndex) => {
    row.forEach((sign, column) => {
      const x = column * cell;
      const y = rowIndex * cell;
      if (sign == null) return;
      const marks = [...(placed.get(sign) || [])];
      if (sign === lagnaSign) marks.unshift("Lg");
      groups.push(svg("g", {}, [
        svg("rect", { class: "chart-line", x, y, width: cell, height: cell }),
        svg("text", { class: "faint", x: x + 8, y: y + 16 }, [SIGN_ABBR[sign]]),
        ...marks.map((mark, index) => svg("text", {
          class: "planet-label",
          x: x + cell / 2,
          y: y + 34 + index * 13,
          "text-anchor": "middle",
        }, [mark])),
      ]));
    });
  });
  groups.push(svg("text", {
    class: "center-label",
    x: 150,
    y: 154,
    "text-anchor": "middle",
  }, [mode === "navamsa" ? "D9" : "D1"]));
  return svg("svg", { viewBox: "0 0 300 300", role: "img", "aria-label": mode === "navamsa" ? "Navamsa chart" : "South Indian rashi chart" }, groups);
}

function stat(label, value) {
  return el("div", { class: "stat" }, [el("span", {}, label), el("strong", {}, value)]);
}

function table(headers, rows) {
  return el("table", {}, [
    el("thead", {}, el("tr", {}, headers.map((header) => el("th", {}, header)))),
    el("tbody", {}, rows.map((row) => el("tr", {}, row.map((cell) => el("td", {}, cell))))),
  ]);
}

function render(chart) {
  const birth = `${chart.localDate.day} ${monthName(chart.localDate.month)} ${chart.localDate.year}`;
  const clock = chart.timeUnknown
    ? "time unknown, noon used"
    : `${String(chart.localDate.hour).padStart(2, "0")}:${String(chart.localDate.minute).padStart(2, "0")}`;
  intro.hidden = true;
  result.hidden = false;
  result.classList.remove("is-fresh");
  void result.offsetWidth;
  result.classList.add("is-fresh");
  result.innerHTML = "";
  const dashaNow = chart.dasha.mahadashas.find((item) => item.current);
  const antarNow = dashaNow?.antardashas.find((item) => item.current);

  result.append(
    el("div", { class: "result-head" }, [
      el("p", { class: "eyebrow" }, "Janam kundli"),
      el("h2", {}, chart.name),
      el("p", { class: "meta" }, `${birth} · ${clock} · ${chart.place}${chart.gender ? ` · ${chart.gender}` : ""}`),
      el("p", { class: "meta" }, `${chart.timeZone.replaceAll("_", " ")} (${chart.offsetText}) · Lahiri ${chart.ayanamsaText} · whole sign · mean node`),
    ]),
  );
  if (chart.timeUnknown) {
    result.append(el("p", { class: "banner" }, "Birth time was not provided. The lagna and houses use 12:00 noon and should not be read as the birth lagna."));
  }
  result.append(
    el("div", { class: "result-toolbar no-print" }, [
      el("button", { class: "secondary", type: "button", onClick: () => window.print() }, "Print"),
      el("button", {
        class: "secondary",
        type: "button",
        onClick: async (event) => {
          const button = event.currentTarget;
          try {
            await navigator.clipboard.writeText(summaryText(chart));
            button.textContent = "Copied";
          } catch {
            button.textContent = "Copy failed";
          }
        },
      }, "Copy summary"),
      el("button", { class: "secondary", type: "button", onClick: () => saveChart(chart) }, "Save on this device"),
    ]),
    el("div", { class: "stats" }, [
      stat("Lagna", `${chart.lagna.signSanskrit} ${chart.lagna.degreeText}`),
      stat("Moon", `${chart.avakhada.rashi.split(" ")[0]} ${chart.planets.find((planet) => planet.id === "mo").degreeText}`),
      stat("Nakshatra", `${chart.panchang.nakshatra.name} ${chart.panchang.nakshatra.pada}`),
      stat("Mahadasha", dashaNow ? `${dashaNow.lord}${antarNow ? ` / ${antarNow.lord}` : ""}` : chart.dasha.lord),
    ]),
    el("div", { class: "charts" }, [
      el("article", { class: "chart-card" }, [el("h3", {}, "North Indian"), northChart(chart)]),
      el("article", { class: "chart-card" }, [el("h3", {}, "South Indian"), southChart(chart, "rashi")]),
    ]),
    el("article", { class: "chart-card" }, [el("h3", {}, "Navamsa"), southChart(chart, "navamsa")]),
    el("div", { class: "blocks" }, [
      el("section", { class: "block" }, [
        el("h3", {}, "Avakhada"),
        el("div", { class: "stats" }, [
          stat("Rashi", chart.avakhada.rashi),
          stat("Nakshatra", chart.avakhada.nakshatra),
          stat("Name syllable", chart.avakhada.syllable),
          stat("Gana", chart.avakhada.gana),
          stat("Nadi", chart.avakhada.nadi),
          stat("Yoni", chart.avakhada.yoni),
          stat("Varna (matching)", chart.avakhada.varna),
          stat("Vashya", chart.avakhada.vashya),
          stat("Tatva", chart.avakhada.tatva),
          stat("Sign lord", chart.avakhada.signLord),
          stat("Nakshatra lord", chart.avakhada.nakshatraLord),
          stat("Lagna", chart.avakhada.lagna),
        ]),
        el("p", { class: "fine" }, "Varna, vashya, yoni, gana, and nadi are classical matching labels from the Moon. Varna here is not a caste."),
        chart.avakhada.syllableNote ? el("p", { class: "fine" }, chart.avakhada.syllableNote) : null,
      ]),
      el("section", { class: "block" }, [
        el("h3", {}, "Panchang at birth"),
        el("div", { class: "stats" }, [
          stat("Vara", `${chart.panchang.vara.sanskrit} · ${chart.panchang.vara.english}`),
          stat("Tithi", `${chart.panchang.tithi.paksha} ${chart.panchang.tithi.name}`),
          stat("Yoga", chart.panchang.yoga),
          stat("Karana", chart.panchang.karana),
        ]),
        el("p", { class: "fine" }, chart.panchang.sunrise
          ? `Sunrise ${formatWhen(new Date(chart.panchang.sunrise), chart.timeZone)} ${clockInZone(chart.panchang.sunrise, chart.timeZone)}. Vara changes at sunrise.`
          : "Sunrise could not be found for this date, so the weekday uses the civil date."),
      ]),
      el("section", { class: "block" }, [
        el("h3", {}, "Grahas"),
        table(
          ["Graha", "Sign", "Degree", "Nakshatra", "Pada", "House"],
          chart.planets.map((planet) => [
            `${planet.name}${planet.retrograde && planet.id !== "ra" && planet.id !== "ke" ? " (R)" : ""}`,
            `${planet.signSanskrit} · ${planet.sign}`,
            planet.degreeText,
            planet.nakshatra,
            String(planet.pada),
            String(planet.house),
          ]),
        ),
      ]),
      el("section", { class: "block" }, [
        el("h3", {}, "Houses"),
        table(
          ["House", "Sign", "Lord", "Grahas"],
          chart.houses.map((house) => [
            `${house.house}. ${house.sanskrit}`,
            `${house.signSanskrit} · ${house.sign}`,
            house.lord,
            house.occupants.join(", ") || "—",
          ]),
        ),
      ]),
      el("section", { class: "block" }, [
        el("h3", {}, "Vimshottari dasha"),
        el("p", { class: "fine" }, `Balance of ${chart.dasha.lord} at birth: ${chart.dasha.balanceText}. A Vimshottari year is 365.25 days.`),
        ...chart.dasha.mahadashas.map((item) => el("details", { class: `dasha${item.current ? " current" : ""}`, open: item.current ? "" : null }, [
          el("summary", {}, `${item.lord} · ${formatWhen(new Date(item.start), chart.timeZone)} – ${formatWhen(new Date(item.end), chart.timeZone)}${item.current ? " · now" : ""}`),
          ...item.antardashas.map((antar) => el("div", { class: `antar${antar.current ? " current" : ""}` }, [
            antar.lord,
            `${formatWhen(new Date(antar.start), chart.timeZone)} – ${formatWhen(new Date(antar.end), chart.timeZone)}`,
          ])),
        ])),
      ]),
    ]),
  );
  result.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function monthName(month) {
  return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][month - 1];
}

function clockInZone(iso, timeZone) {
  return new Intl.DateTimeFormat("en-IN", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

function summaryText(chart) {
  const lines = [
    `${chart.name} — Janam kundli`,
    `${chart.localDate.day} ${monthName(chart.localDate.month)} ${chart.localDate.year} ${chart.timeUnknown ? "time unknown" : `${chart.localDate.hour}:${String(chart.localDate.minute).padStart(2, "0")}`}`,
    chart.place,
    `Lagna ${chart.lagna.signSanskrit} ${chart.lagna.degreeText}`,
    `Moon ${chart.avakhada.nakshatra}, syllable ${chart.avakhada.syllable}`,
    ...chart.planets.map((planet) => `${planet.short} ${planet.sign} ${planet.degreeText} house ${planet.house}`),
  ];
  return lines.join("\n");
}

async function copySummary(chart) {
  await navigator.clipboard.writeText(summaryText(chart));
}

async function storageGet() {
  if (globalThis.chrome?.storage?.local) {
    const data = await chrome.storage.local.get("charts");
    return data.charts || [];
  }
  return JSON.parse(localStorage.getItem("kundli-charts") || "[]");
}

async function storageSet(charts) {
  if (globalThis.chrome?.storage?.local) {
    await chrome.storage.local.set({ charts });
    return;
  }
  localStorage.setItem("kundli-charts", JSON.stringify(charts));
}

async function saveChart(chart) {
  const charts = await storageGet();
  const entry = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    input: {
      name: chart.name,
      gender: chart.gender,
      ...chart.localDate,
      timeUnknown: chart.timeUnknown,
      latitude: chart.latitude,
      longitude: chart.longitude,
      timeZone: chart.timeZone,
      place: chart.place,
    },
  };
  await storageSet([entry, ...charts].slice(0, 30));
  await renderSaved();
}

function applyInput(input) {
  document.querySelector("#name").value = input.name || "";
  document.querySelector("#gender").value = input.gender || "";
  document.querySelector("#date").value = `${input.year}-${String(input.month).padStart(2, "0")}-${String(input.day).padStart(2, "0")}`;
  timeUnknown.checked = Boolean(input.timeUnknown);
  timeInput.disabled = timeUnknown.checked;
  timeInput.value = `${String(input.hour).padStart(2, "0")}:${String(input.minute).padStart(2, "0")}`;
  document.querySelector("#latitude").value = String(input.latitude);
  document.querySelector("#longitude").value = String(input.longitude);
  document.querySelector("#manual-place").value = input.place || "";
  placeInput.value = input.place || "";
  ensureZone(input.timeZone);
  selected = {
    label: input.place,
    latitude: input.latitude,
    longitude: input.longitude,
    timeZone: input.timeZone,
  };
  document.querySelector("#manual").open = true;
}

async function renderSaved() {
  const charts = await storageGet();
  savedList.innerHTML = "";
  if (!charts.length) {
    savedList.append(el("li", {}, el("span", {}, "Nothing saved yet.")));
    return;
  }
  charts.forEach((entry) => {
    const open = el("button", { type: "button" }, [
      el("strong", {}, entry.input.name),
      el("span", {}, entry.input.place || "Saved chart"),
    ]);
    open.addEventListener("click", () => {
      applyInput(entry.input);
      showError("");
      render(createKundli(entry.input));
    });
    const remove = el("button", { class: "danger-text", type: "button" }, "Delete");
    remove.addEventListener("click", async () => {
      const next = (await storageGet()).filter((item) => item.id !== entry.id);
      await storageSet(next);
      await renderSaved();
    });
    savedList.append(el("li", {}, [open, remove]));
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    showError("");
    render(createKundli(readInput()));
  } catch (error) {
    showError(error.message || "The chart could not be calculated.");
  }
});

document.querySelector("#sample-button").addEventListener("click", () => {
  applyInput({
    name: "Sample chart",
    gender: "Other",
    year: 1991,
    month: 3,
    day: 14,
    hour: 4,
    minute: 18,
    timeUnknown: false,
    latitude: 41.8781,
    longitude: -87.6298,
    timeZone: "America/Chicago",
    place: "Chicago, Illinois, United States",
  });
  placeHint.textContent = "Fictional sample. 14 March 1991, 04:18, Chicago.";
  showError("");
  render(createKundli(readInput()));
});

renderSaved();
