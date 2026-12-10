import { createReadStream, writeFileSync, mkdirSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const geo = process.env.GEONAMES_DIR || "/tmp/geonames";

function rows(path) {
  return createInterface({ input: createReadStream(path), crlfDelay: Infinity });
}

const countries = {};
for await (const line of rows(`${geo}/countryInfo.txt`)) {
  if (!line || line.startsWith("#")) continue;
  const col = line.split("\t");
  if (col[0] && col[4]) countries[col[0]] = col[4];
}

const regions = {};
for await (const line of rows(`${geo}/admin1CodesASCII.txt`)) {
  if (!line) continue;
  const [code, name] = line.split("\t");
  if (code && name) regions[code] = name;
}

const cities = [];
const usedRegions = new Set();
for await (const line of rows(`${geo}/cities15000.txt`)) {
  if (!line) continue;
  const col = line.split("\t");
  const name = col[2] || col[1];
  const lat = Number(col[4]);
  const lon = Number(col[5]);
  const country = col[8];
  const admin = col[10] ? `${country}.${col[10]}` : "";
  const population = Number(col[14]) || 0;
  const timeZone = col[17];
  if (!name || !country || !timeZone || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  if (country !== "IN" && population < 50000) continue;
  cities.push([
    name,
    country,
    admin,
    Math.round(lat * 10000) / 10000,
    Math.round(lon * 10000) / 10000,
    timeZone,
  ]);
  if (admin) usedRegions.add(admin);
}

cities.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));

const regionOut = {};
for (const code of usedRegions) {
  if (regions[code]) regionOut[code] = regions[code];
}

const outDir = resolve(root, "src");
mkdirSync(outDir, { recursive: true });
const payload = { countries, regions: regionOut, cities };
const file = resolve(outDir, "cities.json");
writeFileSync(file, JSON.stringify(payload));
console.log(`Wrote ${cities.length} cities to ${file}`);
