import * as Astronomy from "astronomy-engine";

const SIGNS = [
  ["Aries", "Mesha"],
  ["Taurus", "Vrishabha"],
  ["Gemini", "Mithuna"],
  ["Cancer", "Karka"],
  ["Leo", "Simha"],
  ["Virgo", "Kanya"],
  ["Libra", "Tula"],
  ["Scorpio", "Vrishchika"],
  ["Sagittarius", "Dhanu"],
  ["Capricorn", "Makara"],
  ["Aquarius", "Kumbha"],
  ["Pisces", "Meena"],
];

const SIGN_LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];

const PLANETS = [
  ["su", "Sun", "Surya", "Su", Astronomy.Body.Sun],
  ["mo", "Moon", "Chandra", "Mo", Astronomy.Body.Moon],
  ["ma", "Mars", "Mangal", "Ma", Astronomy.Body.Mars],
  ["me", "Mercury", "Budha", "Me", Astronomy.Body.Mercury],
  ["ju", "Jupiter", "Guru", "Ju", Astronomy.Body.Jupiter],
  ["ve", "Venus", "Shukra", "Ve", Astronomy.Body.Venus],
  ["sa", "Saturn", "Shani", "Sa", Astronomy.Body.Saturn],
];

const DASHA_LORDS = [
  ["ke", "Ketu", 7],
  ["ve", "Venus", 20],
  ["su", "Sun", 6],
  ["mo", "Moon", 10],
  ["ma", "Mars", 7],
  ["ra", "Rahu", 18],
  ["ju", "Jupiter", 16],
  ["sa", "Saturn", 19],
  ["me", "Mercury", 17],
];

const NAKSHATRAS = [
  ["Ashwini", ["Chu", "Che", "Cho", "La"], "Deva", "Adi", "Horse"],
  ["Bharani", ["Li", "Lu", "Le", "Lo"], "Manushya", "Madhya", "Elephant"],
  ["Krittika", ["A", "I", "U", "E"], "Rakshasa", "Antya", "Sheep"],
  ["Rohini", ["O", "Va", "Vi", "Vu"], "Manushya", "Antya", "Serpent"],
  ["Mrigashira", ["Ve", "Vo", "Ka", "Ki"], "Deva", "Madhya", "Serpent"],
  ["Ardra", ["Ku", "Gha", "Ng", "Chha"], "Manushya", "Adi", "Dog"],
  ["Punarvasu", ["Ke", "Ko", "Ha", "Hi"], "Deva", "Adi", "Cat"],
  ["Pushya", ["Hu", "He", "Ho", "Da"], "Deva", "Madhya", "Sheep"],
  ["Ashlesha", ["Di", "Du", "De", "Do"], "Rakshasa", "Antya", "Cat"],
  ["Magha", ["Ma", "Mi", "Mu", "Me"], "Rakshasa", "Adi", "Rat"],
  ["Purva Phalguni", ["Mo", "Ta", "Ti", "Tu"], "Manushya", "Madhya", "Rat"],
  ["Uttara Phalguni", ["Te", "To", "Pa", "Pi"], "Manushya", "Adi", "Cow"],
  ["Hasta", ["Pu", "Sha", "Na", "Tha"], "Deva", "Adi", "Buffalo"],
  ["Chitra", ["Pe", "Po", "Ra", "Ri"], "Rakshasa", "Madhya", "Tiger"],
  ["Swati", ["Ru", "Re", "Ro", "Ta"], "Deva", "Antya", "Buffalo"],
  ["Vishakha", ["Ti", "Tu", "Te", "To"], "Rakshasa", "Antya", "Tiger"],
  ["Anuradha", ["Na", "Ni", "Nu", "Ne"], "Deva", "Madhya", "Deer"],
  ["Jyeshtha", ["No", "Ya", "Yi", "Yu"], "Rakshasa", "Adi", "Deer"],
  ["Mula", ["Ye", "Yo", "Bha", "Bhi"], "Rakshasa", "Adi", "Dog"],
  ["Purva Ashadha", ["Bhu", "Dha", "Pha", "Dha"], "Manushya", "Madhya", "Monkey"],
  ["Uttara Ashadha", ["Bhe", "Bho", "Ja", "Ji"], "Manushya", "Antya", "Mongoose"],
  ["Shravana", ["Ju", "Je", "Jo", "Gha"], "Deva", "Antya", "Monkey"],
  ["Dhanishta", ["Ga", "Gi", "Gu", "Ge"], "Rakshasa", "Madhya", "Lion"],
  ["Shatabhisha", ["Go", "Sa", "Si", "Su"], "Rakshasa", "Adi", "Horse"],
  ["Purva Bhadrapada", ["Se", "So", "Da", "Di"], "Manushya", "Adi", "Lion"],
  ["Uttara Bhadrapada", ["Du", "Tha", "Jha", "Tra"], "Manushya", "Madhya", "Cow"],
  ["Revati", ["De", "Do", "Cha", "Chi"], "Deva", "Antya", "Elephant"],
];

const TITHI_NAMES = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami",
  "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
];

const YOGAS = [
  "Vishkambha", "Preeti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma",
  "Dhriti", "Shoola", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra",
  "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha",
  "Shukla", "Brahma", "Indra", "Vaidhriti",
];

const MOVABLE_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];

const VARAS = [
  ["Sunday", "Ravivara"],
  ["Monday", "Somavara"],
  ["Tuesday", "Mangalavara"],
  ["Wednesday", "Budhavara"],
  ["Thursday", "Guruvara"],
  ["Friday", "Shukravara"],
  ["Saturday", "Shanivara"],
];

const HOUSES = [
  ["Lagna", "Self"],
  ["Dhana", "Wealth"],
  ["Sahaja", "Courage"],
  ["Sukha", "Home"],
  ["Putra", "Children"],
  ["Ripu", "Work and health"],
  ["Yuvati", "Partnership"],
  ["Randhra", "Change"],
  ["Dharma", "Fortune"],
  ["Karma", "Career"],
  ["Labha", "Gains"],
  ["Vyaya", "Release"],
];

const YEAR_DAYS = 365.25;
const NAKSHATRA_SIZE = 360 / 27;

export function norm(degrees) {
  const value = degrees % 360;
  return value < 0 ? value + 360 : value;
}

export function lahiriAyanamsa(time) {
  const centuries = time.tt / 36525;
  const precessionArcsec =
    5028.796195 * centuries +
    1.1054348 * centuries * centuries +
    0.00007964 * centuries * centuries * centuries;
  return 23 + 51 / 60 + 11 / 3600 + precessionArcsec / 3600;
}

function tropicalLongitude(body, time) {
  return norm(Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon);
}

function meanNodeLongitude(time) {
  const centuries = time.tt / 36525;
  const omega =
    125.0445479 -
    1934.1362891 * centuries +
    0.0020754 * centuries * centuries +
    (centuries * centuries * centuries) / 467441;
  return norm(omega);
}

export function tropicalAscendant(time, latitude, longitude) {
  const ramc = norm(Astronomy.SiderealTime(time) * 15 + longitude);
  const obliquity = (Astronomy.e_tilt(time).tobl * Math.PI) / 180;
  const ramcRad = (ramc * Math.PI) / 180;
  const lat = (latitude * Math.PI) / 180;
  const asc = Math.atan2(
    Math.cos(ramcRad),
    -(Math.sin(ramcRad) * Math.cos(obliquity) + Math.tan(lat) * Math.sin(obliquity)),
  );
  return norm((asc * 180) / Math.PI);
}

export function offsetMinutes(timeZone, date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day), hour, Number(map.minute), Number(map.second));
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function zonedToUtc({ year, month, day, hour, minute }, timeZone) {
  let utc = Date.UTC(year, month - 1, day, hour, minute);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const offset = offsetMinutes(timeZone, new Date(utc));
    const next = Date.UTC(year, month - 1, day, hour, minute) - offset * 60000;
    if (next === utc) break;
    utc = next;
  }
  return new Date(utc);
}

export function formatOffset(minutes) {
  const sign = minutes >= 0 ? "+" : "-";
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const mins = absolute % 60;
  return `UTC${sign}${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function formatWhen(date, timeZone) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDegree(longitude) {
  let minutes = Math.round((norm(longitude) % 30) * 60);
  if (minutes >= 1800) minutes = 1799;
  const degrees = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${degrees}°${String(mins).padStart(2, "0")}′`;
}

function signOf(longitude) {
  return Math.floor(norm(longitude) / 30) % 12;
}

function nakshatraOf(longitude) {
  const index = Math.floor(norm(longitude) / NAKSHATRA_SIZE) % 27;
  const within = norm(longitude) % NAKSHATRA_SIZE;
  const pada = Math.floor(within / (NAKSHATRA_SIZE / 4)) + 1;
  const [name, syllables, gana, nadi, yoni] = NAKSHATRAS[index];
  return {
    index,
    name,
    pada,
    syllable: syllables[pada - 1],
    syllables,
    gana,
    nadi,
    yoni,
    lordId: DASHA_LORDS[index % 9][0],
    lord: DASHA_LORDS[index % 9][1],
  };
}

function placement(longitude, lagnaLongitude) {
  const sign = signOf(longitude);
  const nakshatra = nakshatraOf(longitude);
  const lagnaSign = signOf(lagnaLongitude);
  return {
    longitude: norm(longitude),
    signIndex: sign,
    sign: SIGNS[sign][0],
    signSanskrit: SIGNS[sign][1],
    degreeText: formatDegree(longitude),
    nakshatra: nakshatra.name,
    pada: nakshatra.pada,
    syllable: nakshatra.syllable,
    nakshatraLord: nakshatra.lord,
    house: ((sign - lagnaSign + 12) % 12) + 1,
    navamsaSignIndex: navamsaSign(longitude),
  };
}

function navamsaSign(longitude) {
  const sign = signOf(longitude);
  const part = Math.floor((norm(longitude) % 30) / (30 / 9));
  const start = [0, 8, 4][sign % 3];
  return (start + part) % 12;
}

function isRetrograde(body, time, longitude) {
  const later = new Date(time.date.getTime() + 24 * 60 * 60 * 1000);
  const next = tropicalLongitude(body, later);
  const delta = norm(next - longitude);
  return delta > 180;
}

function vashya(signIndex, degreeInSign) {
  if (signIndex === 8) return degreeInSign < 15 ? "Chatushpada" : "Manava";
  if (signIndex === 9) return degreeInSign < 15 ? "Chatushpada" : "Jalachara";
  return ["Chatushpada", "Chatushpada", "Manava", "Jalachara", "Vanachara", "Manava", "Manava", "Keeta", "Manava", "Chatushpada", "Manava", "Jalachara"][signIndex];
}

function varna(signIndex) {
  return ["Kshatriya", "Vaishya", "Shudra", "Brahmin", "Kshatriya", "Vaishya", "Shudra", "Brahmin", "Kshatriya", "Vaishya", "Shudra", "Brahmin"][signIndex];
}

function tatva(signIndex) {
  return ["Fire", "Earth", "Air", "Water"][signIndex % 4];
}

function tithiFrom(elongation) {
  const index = Math.floor(norm(elongation) / 12) % 30;
  if (index === 14) return { index, paksha: "Shukla", name: "Purnima" };
  if (index === 29) return { index, paksha: "Krishna", name: "Amavasya" };
  if (index < 14) return { index, paksha: "Shukla", name: TITHI_NAMES[index] };
  return { index, paksha: "Krishna", name: TITHI_NAMES[index - 15] };
}

function karanaFrom(elongation) {
  const index = Math.floor(norm(elongation) / 6) % 60;
  if (index === 0) return "Kimstughna";
  if (index === 57) return "Shakuni";
  if (index === 58) return "Chatushpada";
  if (index === 59) return "Naga";
  return MOVABLE_KARANAS[(index - 1) % 7];
}

function addYears(date, years) {
  return new Date(date.getTime() + years * YEAR_DAYS * 24 * 60 * 60 * 1000);
}

function buildDasha(moonLongitude, birth) {
  const nakshatra = nakshatraOf(moonLongitude);
  const span = NAKSHATRA_SIZE;
  const traveled = (norm(moonLongitude) % span) / span;
  const lordIndex = nakshatra.index % 9;
  const firstYears = DASHA_LORDS[lordIndex][2];
  const balanceYears = (1 - traveled) * firstYears;
  let cursor = addYears(birth, -(firstYears - balanceYears));
  const now = Date.now();
  const mahadashas = [];

  for (let step = 0; step < 9; step += 1) {
    const lord = DASHA_LORDS[(lordIndex + step) % 9];
    const start = new Date(cursor.getTime());
    const end = addYears(start, lord[2]);
    const antardashas = [];
    let antarCursor = start;
    for (let antar = 0; antar < 9; antar += 1) {
      const antarLord = DASHA_LORDS[(lordIndex + step + antar) % 9];
      const antarYears = (lord[2] * antarLord[2]) / 120;
      const antarStart = new Date(antarCursor.getTime());
      const antarEnd = addYears(antarStart, antarYears);
      antardashas.push({
        id: antarLord[0],
        lord: antarLord[1],
        start: antarStart.toISOString(),
        end: antarEnd.toISOString(),
        current: now >= antarStart.getTime() && now < antarEnd.getTime(),
      });
      antarCursor = antarEnd;
    }
    mahadashas.push({
      id: lord[0],
      lord: lord[1],
      years: lord[2],
      start: start.toISOString(),
      end: end.toISOString(),
      current: now >= start.getTime() && now < end.getTime(),
      antardashas,
    });
    cursor = end;
  }

  return {
    lord: DASHA_LORDS[lordIndex][1],
    balanceYears,
    balanceText: formatBalance(balanceYears),
    mahadashas,
  };
}

function formatBalance(years) {
  const totalDays = Math.round(years * YEAR_DAYS);
  const wholeYears = Math.floor(totalDays / YEAR_DAYS);
  const afterYears = totalDays - wholeYears * YEAR_DAYS;
  const months = Math.floor(afterYears / 30.436875);
  const days = Math.max(0, Math.round(afterYears - months * 30.436875));
  return `${wholeYears}y ${months}m ${days}d`;
}

function sunrise(parts, latitude, longitude, timeZone) {
  const midnight = zonedToUtc({ ...parts, hour: 0, minute: 0 }, timeZone);
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  return Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, midnight, 1.2);
}

function varaForBirth(parts, birth, rise) {
  let date = parts;
  if (rise && birth.getTime() < rise.date.getTime()) {
    const previous = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
    previous.setUTCDate(previous.getUTCDate() - 1);
    date = {
      year: previous.getUTCFullYear(),
      month: previous.getUTCMonth() + 1,
      day: previous.getUTCDate(),
    };
  }
  const index = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
  return { english: VARAS[index][0], sanskrit: VARAS[index][1] };
}

function validate(input) {
  const year = Number(input.year);
  const month = Number(input.month);
  const day = Number(input.day);
  const hour = input.timeUnknown ? 12 : Number(input.hour);
  const minute = input.timeUnknown ? 0 : Number(input.minute);
  const latitude = Number(input.latitude);
  const longitude = Number(input.longitude);
  if (!input.name || !String(input.name).trim()) throw new Error("Enter a name.");
  if (!Number.isInteger(year) || year < 1800 || year > 2200) throw new Error("Use a birth year from 1800 to 2200.");
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error("Enter a valid birth month.");
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new Error("Enter a valid birth day.");
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new Error("That birth date does not exist.");
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new Error("Enter a valid birth time.");
  }
  if (!Number.isFinite(latitude) || latitude < -66 || latitude > 66) {
    throw new Error("Latitude must be between 66° south and 66° north. The ascendant formula used here is not reliable in the polar regions.");
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new Error("Longitude must be between -180 and 180.");
  if (!input.timeZone) throw new Error("Choose a time zone.");
  try {
    offsetMinutes(input.timeZone, new Date(Date.UTC(year, month - 1, day, hour, minute)));
  } catch {
    throw new Error("That time zone is not recognized by this browser.");
  }
  return { year, month, day, hour, minute, latitude, longitude };
}

export function createKundli(input) {
  const parts = validate(input);
  const birth = zonedToUtc(parts, input.timeZone);
  const time = Astronomy.MakeTime(birth);
  const ayanamsa = lahiriAyanamsa(time);
  const lagnaTropical = tropicalAscendant(time, parts.latitude, parts.longitude);
  const lagnaSidereal = norm(lagnaTropical - ayanamsa);
  const lagna = {
    id: "lg",
    name: "Ascendant",
    sanskrit: "Lagna",
    short: "Lg",
    retrograde: false,
    ...placement(lagnaSidereal, lagnaSidereal),
  };

  const bodies = PLANETS.map(([id, name, sanskrit, short, body]) => {
    const tropical = tropicalLongitude(body, time);
    return {
      id,
      name,
      sanskrit,
      short,
      retrograde: id === "su" || id === "mo" ? false : isRetrograde(body, time, tropical),
      ...placement(norm(tropical - ayanamsa), lagnaSidereal),
    };
  });

  const rahuTropical = meanNodeLongitude(time);
  const rahu = {
    id: "ra",
    name: "Rahu",
    sanskrit: "Rahu",
    short: "Ra",
    retrograde: true,
    ...placement(norm(rahuTropical - ayanamsa), lagnaSidereal),
  };
  const ketu = {
    id: "ke",
    name: "Ketu",
    sanskrit: "Ketu",
    short: "Ke",
    retrograde: true,
    ...placement(norm(rahu.longitude + 180), lagnaSidereal),
  };
  const planets = [...bodies, rahu, ketu];
  const moon = planets.find((planet) => planet.id === "mo");
  const sun = planets.find((planet) => planet.id === "su");
  const moonNakshatra = nakshatraOf(moon.longitude);
  const degreeInSign = norm(moon.longitude) % 30;

  const houses = HOUSES.map(([sanskrit, theme], index) => {
    const sign = (lagna.signIndex + index) % 12;
    const occupants = planets.filter((planet) => planet.house === index + 1).map((planet) => planet.short);
    return {
      house: index + 1,
      sanskrit,
      theme,
      signIndex: sign,
      sign: SIGNS[sign][0],
      signSanskrit: SIGNS[sign][1],
      lord: SIGN_LORDS[sign],
      occupants,
    };
  });

  const elongation = norm(moon.longitude - sun.longitude);
  const tithi = tithiFrom(elongation);
  const rise = sunrise(parts, parts.latitude, parts.longitude, input.timeZone);
  const vara = varaForBirth(parts, birth, rise);
  const offset = offsetMinutes(input.timeZone, birth);

  return {
    name: String(input.name).trim(),
    gender: input.gender || "",
    place: input.place || "",
    timeZone: input.timeZone,
    offsetText: formatOffset(offset),
    latitude: parts.latitude,
    longitude: parts.longitude,
    localDate: parts,
    timeUnknown: Boolean(input.timeUnknown),
    utc: birth.toISOString(),
    ayanamsa,
    ayanamsaText: formatDegree(ayanamsa),
    lagna,
    planets,
    houses,
    signs: SIGNS.map(([english, sanskrit], index) => ({ index, english, sanskrit })),
    panchang: {
      vara,
      tithi,
      nakshatra: moonNakshatra,
      yoga: YOGAS[Math.floor(norm(sun.longitude + moon.longitude) / NAKSHATRA_SIZE) % 27],
      karana: karanaFrom(elongation),
      sunrise: rise ? rise.date.toISOString() : null,
    },
    avakhada: {
      lagna: `${lagna.signSanskrit} (${lagna.sign})`,
      rashi: `${moon.signSanskrit} (${moon.sign})`,
      nakshatra: `${moonNakshatra.name}, pada ${moonNakshatra.pada}`,
      syllable: moonNakshatra.syllable,
      syllableNote: moonNakshatra.name === "Shravana" ? "Some families use Khi, Khu, Khe, Kho for Shravana." : "",
      gana: moonNakshatra.gana,
      nadi: moonNakshatra.nadi,
      yoni: moonNakshatra.yoni,
      varna: varna(moon.signIndex),
      vashya: vashya(moon.signIndex, degreeInSign),
      tatva: tatva(moon.signIndex),
      signLord: SIGN_LORDS[moon.signIndex],
      nakshatraLord: moonNakshatra.lord,
    },
    dasha: buildDasha(moon.longitude, birth),
  };
}

export { SIGNS, HOUSES };
