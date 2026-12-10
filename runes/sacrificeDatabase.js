// =========================================================================
// 2B. RUNE SACRIFICE LEVEL REQUIREMENTS DATABASE (FROM .TXT)
// =========================================================================

// Suffix table (index * 3 = power of 10)
const SACRIFICE_SUFFIXES = [
  "",
  "K",
  "M",
  "B",
  "T",
  "Qd",
  "Qn",
  "Sx",
  "Sp",
  "Oc",
  "No",
  "De",
  "UDe",
  "DDe",
  "TDe",
  "QdDe",
  "QnDe",
  "SxDe",
  "SpDe",
  "OcDe",
  "NoDe",
  "Vt",
  "UVt",
  "DVt",
  "TVt",
  "QdVt",
  "QnVt",
  "SxVt",
  "SpVt",
  "OcVt",
  "NoVt",
  "Tg",
  "UTg",
  "DTg",
  "TTg",
  "QdTg",
  "QnTg",
  "SxTg",
  "SpTg",
  "OcTg",
  "NoTg",
  "qg",
  "Uqg",
  "Dqg",
  "Tqg",
  "Qdqg",
  "Qnqg",
  "Sxqg",
  "Spqg",
  "Ocqg",
  "Noqg",
  "Qg",
  "UQg",
  "DQg",
  "TQg",
  "QdQg",
  "QnQg",
  "SxQg",
  "SpQg",
  "OcQg",
  "NoQg",
  "sg",
  "Usg",
  "Dsg",
  "Tsg",
  "Qdsg",
  "Qnsg",
  "Sxsg",
  "Spsg",
  "Ocsg",
  "Nosg",
  "Sg",
  "USg",
  "DSg",
  "TSg",
  "QdSg",
  "QnSg",
  "SxSg",
  "SpSg",
  "OcSg",
  "NoSg",
  "Og",
  "UOg",
  "DOg",
  "TOg",
  "QdOg",
  "QnOg",
  "SxOg",
  "SpOg",
  "OcOg",
  "NoOg",
  "Ng",
  "UNg",
  "DNg",
  "TNg",
  "QdNg",
  "QnNg",
  "SxNg",
  "SpNg",
  "OcNg",
  "NoNg",
  "Ce",
];

const SACRIFICE_CASE_SENSITIVE_ROOTS = ["qg", "Qg", "sg", "Sg"];
const SACRIFICE_SUFFIX_EXACT_LOOKUP = {};
const SACRIFICE_SUFFIX_LOOKUP = (() => {
  const map = {};
  SACRIFICE_SUFFIXES.forEach((sfx, idx) => {
    SACRIFICE_SUFFIX_EXACT_LOOKUP[sfx] = idx;
    const isCaseSensitive = SACRIFICE_CASE_SENSITIVE_ROOTS.some((root) =>
      sfx.endsWith(root),
    );
    if (!isCaseSensitive) {
      map[sfx.toLowerCase()] = idx;
    }
  });
  // Long-form aliases matching main.js (qdg=10^123, qng=10^153, sxg=10^183, spg=10^213, ocg=10^243, nog=10^273)
  const ones = ["", "u", "d", "t", "qd", "qn", "sx", "sp", "oc", "no"];
  [
    { base: 41, root: "qdg" },
    { base: 51, root: "qng" },
    { base: 61, root: "sxg" },
    { base: 71, root: "spg" },
    { base: 81, root: "ocg" },
    { base: 91, root: "nog" },
  ].forEach(({ base, root }) => {
    ones.forEach((p, idx) => {
      map[p + root] = base + idx;
    });
  });
  // Common shorthand aliases (e.g., QDE -> QdDe, QVT -> QdVt, QTG -> QdTg)
  map["qde"] = 15;
  map["qvt"] = 25;
  map["qtg"] = 35;
  map["qag"] = 41;
  map["qqg"] = 45;
  map["qqng"] = 55;
  return map;
})();

function parseSacrificeRequirementLog10(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.log10(value);
  }
  const str = String(value ?? "").trim();
  const match = str.match(
    /^([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*([a-zA-Z]*)$/i,
  );
  if (!match) {
    throw new Error(`Invalid level requirement format: "${value}"`);
  }
  const num = parseFloat(match[1]);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(`Invalid numeric value in requirement: "${value}"`);
  }
  const exactSuffix = match[2] || "";
  const tier =
    SACRIFICE_SUFFIX_EXACT_LOOKUP[exactSuffix] !== undefined
      ? SACRIFICE_SUFFIX_EXACT_LOOKUP[exactSuffix]
      : SACRIFICE_SUFFIX_LOOKUP[exactSuffix.toLowerCase()];
  if (tier === undefined) {
    throw new Error(`Unknown suffix "${match[2]}" in requirement: "${value}"`);
  }
  return Math.log10(num) + tier * 3;
}

function formatSacrificeRequirementFromLog10(
  log10Val,
  uppercaseSuffix = false,
) {
  if (!Number.isFinite(log10Val)) return "0";
  let tier = Math.max(0, Math.floor(log10Val / 3));
  if (tier >= SACRIFICE_SUFFIXES.length) {
    tier = SACRIFICE_SUFFIXES.length - 1;
  }
  let scaled = Math.pow(10, log10Val - tier * 3);
  let rounded = Number(scaled.toFixed(3));
  if (rounded >= 1000 && tier + 1 < SACRIFICE_SUFFIXES.length) {
    tier += 1;
    scaled /= 1000;
    rounded = Number(scaled.toFixed(3));
  }
  const suffix = uppercaseSuffix
    ? SACRIFICE_SUFFIXES[tier].toUpperCase()
    : SACRIFICE_SUFFIXES[tier];
  return `${rounded}${suffix}`;
}

function parseSacrificeLevelIndex(levelInput, minLevel = 0) {
  if (typeof levelInput === "number" && Number.isFinite(levelInput)) {
    return Math.max(minLevel, Math.floor(levelInput));
  }
  const str = String(levelInput ?? minLevel).trim();
  // Supports "5", "5 to 6", "lvl 5 to lvl 6", "5-6", "5 -> 6"
  const match = str.match(/(\d+)/);
  return match ? Math.max(minLevel, parseInt(match[1], 10)) : minLevel;
}

/**
 * Generates the full array of level requirements starting from minLevel (0 or 1).
 * - If minLevel is 0: levels[0] is 0->1, levels[1] is 1->2, ..., levels[5] is 5->6
 * - If minLevel is 1: levels[0] is 1->2, levels[1] is 2->3, ..., levels[4] is 5->6
 *
 * Can be used in two ways:
 * 1) Object config:
 *    "levels": autoLevels({
 *      multiplier: 2.305,
 *      level: "5 to 6",        // or 5 (means lvl 5 to lvl 6)
 *      requirement: "7.971Sx", // requirement for that level step
 *      minLevel: 0,            // 0 (starts at 0->1) or 1 (starts at 1->2)
 *      maxLevel: 100           // optional if maxLevel is set on the rune object
 *    })
 *
 * 2) Shorthand arguments:
 *    "levels": autoLevels(2.305, "5 to 6", "7.971Sx", 100, 0)
 *    // or omit maxLevel/minLevel to use the rune's own minLevel & maxLevel properties:
 *    "levels": autoLevels(2.305, "5 to 6", "7.971Sx")
 */
function autoLevels(
  configOrMultiplier,
  levelStep,
  requirement,
  maxLevelArg,
  minLevelArg,
) {
  let multiplier,
    fromLevelRaw,
    reqRaw,
    maxLevel,
    minLevel,
    uppercaseSuffix = false;
  let hasExplicitMax = false;
  let hasExplicitMin = false;

  if (typeof configOrMultiplier === "object" && configOrMultiplier !== null) {
    multiplier = Number(configOrMultiplier.multiplier);
    fromLevelRaw =
      configOrMultiplier.level ??
      configOrMultiplier.fromLevel ??
      configOrMultiplier.baseLevel ??
      configOrMultiplier.refLevel;
    reqRaw =
      configOrMultiplier.requirement ??
      configOrMultiplier.req ??
      configOrMultiplier.amount ??
      configOrMultiplier.baseRequirement ??
      configOrMultiplier.refRequirement;
    maxLevel = configOrMultiplier.maxLevel;
    minLevel = configOrMultiplier.minLevel ?? configOrMultiplier.startLevel;
    uppercaseSuffix = Boolean(configOrMultiplier.uppercaseSuffix);
    hasExplicitMax = Number.isFinite(maxLevel) && maxLevel > 0;
    hasExplicitMin = Number.isFinite(minLevel) && minLevel >= 0;
  } else {
    multiplier = Number(configOrMultiplier);
    fromLevelRaw = levelStep;
    reqRaw = requirement;
    maxLevel = maxLevelArg;
    minLevel = minLevelArg;
    hasExplicitMax = Number.isFinite(maxLevelArg) && maxLevelArg > 0;
    hasExplicitMin = Number.isFinite(minLevelArg) && minLevelArg >= 0;
  }

  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error(`Invalid level multiplier: "${multiplier}"`);
  }

  const resolvedMin = hasExplicitMin ? Math.floor(minLevel) : 0;
  const resolvedMax = hasExplicitMax ? Math.floor(maxLevel) : 100;
  const refLevelIndex = parseSacrificeLevelIndex(
    fromLevelRaw ?? resolvedMin,
    resolvedMin,
  );
  const refLog10 = parseSacrificeRequirementLog10(reqRaw);
  const multLog10 = Math.log10(multiplier);

  const result = [];
  for (let i = 0; i < resolvedMax; i++) {
    const currentLvl = resolvedMin + i; // e.g., 0->1 when minLevel=0, or 1->2 when minLevel=1
    const stepDiff = currentLvl - refLevelIndex;
    const stepLog10 = refLog10 + stepDiff * multLog10;
    result.push(
      formatSacrificeRequirementFromLog10(stepLog10, uppercaseSuffix),
    );
  }

  // Store metadata so if minLevel/maxLevel were omitted in autoLevels(...),
  // the database initializer automatically applies the rune's minLevel & maxLevel.
  Object.defineProperty(result, "_autoConfig", {
    value: {
      multiplier,
      fromLevelRaw,
      requirement: reqRaw,
      uppercaseSuffix,
      hasExplicitMax,
      hasExplicitMin,
      resolvedMin,
      resolvedMax,
    },
    enumerable: false,
  });

  return result;
}

// Alias for convenience
const calculateLevels = autoLevels;

// =========================================================================
// HOW TO DEFINE RUNES (BOTH FORMATS SUPPORTED):
//
// Starting Level:
//   Set "minLevel": 0 (starts at 0 -> 1) or "minLevel": 1 (starts at 1 -> 2).
//   ("startLevel" is also accepted as an alias for "minLevel".)
//
// FORMAT A — Old manual array (still works identically):
//   "minLevel": 1,
//   "maxLevel": 100,
//   "levels": ["1.001Qn", "2.001Qn", ...]
//
// FORMAT B — Automatic calculation from a single known level & multiplier:
//   "minLevel": 0,              // 0 = starts at 0->1 | 1 = starts at 1->2
//   "maxLevel": 100,
//   "multiplier": 2.305,
//   "refLevel": "5 to 6",       // or 5 (means lvl 5 to lvl 6)
//   "refRequirement": "7.971Sx" // calculates all levels from minLevel up to maxLevel
// =========================================================================
const SACRIFICE_RUNE_DATABASE = {
  "Chronos Core": {
    name: "Chronos Core",
    dropName: "Chronos Core",
    realm: "Realm 1",
    pack: "Basic",
    odds: "3.5QnDe",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 250,
    levels: autoLevels(2, "0 to 1", "500Qd"),
  },
  "Oblivion Sigil": {
    name: "Oblivion Sigil",
    dropName: "Oblivion Sigil",
    realm: "Realm 1",
    pack: "Super",
    odds: "300QnDe",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 250,
    levels: autoLevels(2, "0 to 1", "5Qd"),
  },
  Aetherion: {
    name: "Aetherion",
    dropName: "Aetherion",
    realm: "Realm 1",
    pack: "Advanced",
    odds: "12.5SxDe",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "150T"),
  },
  UltimateShard: {
    name: "UltimateShard (Prism Rune)",
    dropName: "Ultimate Shard",
    realm: "Realm 1",
    pack: "Cosmic Prism",
    odds: "250B",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: [
      "999",
      "1.999K",
      "3.999K",
      "7.999K",
      "15.999K",
      "31.999K",
      "63.999K",
      "127.999K",
      "255.999K",
      "511.999K",
      "1.024M",
      "2.048M",
      "4.096M",
      "8.192M",
      "16.384M",
      "32.768M",
      "65.536M",
      "131.072M",
      "262.144M",
      "524.288M",
      "1.049B",
      "2.097B",
      "4.194B",
      "8.389B",
      "16.777B",
      "33.554B",
      "67.109B",
      "134.218B",
      "268.436B",
      "536.871B",
      "1.074T",
      "2.147T",
      "4.295T",
      "8.59T",
      "17.18T",
      "34.36T",
      "68.719T",
      "137.439T",
      "274.878T",
      "549.756T",
      "1.1Qd",
      "2.199Qd",
      "4.398Qd",
      "8.796Qd",
      "17.592Qd",
      "35.184Qd",
      "70.369Qd",
      "140.737Qd",
      "281.475Qd",
      "562.95Qd",
      "1.126Qn",
      "2.252Qn",
      "4.504Qn",
      "9.007Qn",
      "18.014Qn",
      "36.029Qn",
      "72.058Qn",
      "144.115Qn",
      "288.23Qn",
      "576.461Qn",
      "1.153Sx",
      "2.306Sx",
      "4.612Sx",
      "9.223Sx",
      "18.447Sx",
      "36.893Sx",
      "73.787Sx",
      "147.574Sx",
      "295.148Sx",
      "590.296Sx",
      "1.181Sp",
      "2.361Sp",
      "4.722Sp",
      "9.445Sp",
      "18.889Sp",
      "37.779Sp",
      "75.558Sp",
      "151.116Sp",
      "302.231Sp",
      "604.463Sp",
      "1.209Oc",
      "2.418Oc",
      "4.836Oc",
      "9.671Oc",
      "19.343Oc",
      "38.686Oc",
      "77.371Oc",
      "154.743Oc",
      "309.485Oc",
      "618.97Oc",
      "1.238No",
      "2.476No",
      "4.952No",
      "9.904No",
      "19.807No",
      "39.614No",
      "79.228No",
      "158.456No",
      "316.913No",
      "633.825No",
    ],
  },
  "Unstoppable Virus": {
    name: "Unstoppable Virus",
    dropName: "Unstoppable Virus",
    realm: "Realm 1",
    pack: "Hacker",
    odds: "1Dvt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "100B"),
  },
  Everfrost: {
    name: "Everfrost",
    dropName: "Everfrost",
    realm: "Realm 2",
    pack: "Snowy",
    odds: "150OcDe",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "50M"),
  },
  "Deep Spirit": {
    name: "Deep Spirit",
    dropName: "Deep Spirit",
    realm: "Realm 2",
    pack: "Deepcore",
    odds: "200De",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(3, "0 to 1", "3TDe"),
  },
  "Dragon Shard": {
    name: "Dragon Shard",
    dropName: "Dragon Shard",
    realm: "Realm 2",
    pack: "Shard",
    odds: "600QdVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 70,
    levels: autoLevels(2, "0 to 1", "12.5T"),
  },
  "Ancient Fragment": {
    name: "Ancient Fragment",
    dropName: "Ancient Fragment",
    realm: "Realm 3",
    pack: "Dunes",
    odds: "35Vt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "200T"),
  },
  "Secret of Egypt": {
    name: "Secret of Egypt",
    dropName: "Secrets of Egypt",
    realm: "Realm 3",
    pack: "Sunfire",
    odds: "300Vt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "30T"),
  },
  "Omnira (Prism Rune)": {
    name: "Omnira (Prism Rune)",
    dropName: "Omnira",
    realm: "Realm 3",
    pack: "Sunstorm Prism",
    odds: "1.25Qd",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: [
      "2.499K",
      "4.999K",
      "9.999K",
      "19.999K",
      "39.999K",
      "79.999K",
      "159.999K",
      "319.999K",
      "639.999K",
      "1.28M",
      "2.56M",
      "5.12M",
      "10.24M",
      "20.48M",
      "40.96M",
      "81.92M",
      "163.84M",
      "327.68M",
      "655.36M",
      "1.311B",
      "2.621B",
      "5.243B",
      "10.486B",
      "20.972B",
      "41.943B",
      "83.886B",
      "167.772B",
      "335.544B",
      "671.089B",
      "1.342T",
      "2.684T",
      "5.369T",
      "10.737T",
      "21.475T",
      "42.95T",
      "85.899T",
      "171.799T",
      "343.597T",
      "687.195T",
      "1.374Qd",
      "2.749Qd",
      "5.498Qd",
      "10.995Qd",
      "21.99Qd",
      "43.98Qd",
      "87.961Qd",
      "175.922Qd",
      "351.844Qd",
      "703.687Qd",
      "1.407Qn",
      "2.815Qn",
      "5.629Qn",
      "11.259Qn",
      "22.518Qn",
      "45.036Qn",
      "90.072Qn",
      "180.144Qn",
      "360.288Qn",
      "720.576Qn",
      "1.441Sx",
      "2.882Sx",
      "5.765Sx",
      "11.529Sx",
      "23.058Sx",
      "46.117Sx",
      "92.234Sx",
      "184.467Sx",
      "368.935Sx",
      "737.87Sx",
      "1.476Sp",
      "2.951Sp",
      "5.903Sp",
      "11.806Sp",
      "23.612Sp",
      "47.224Sp",
      "94.447Sp",
      "188.895Sp",
      "377.789Sp",
      "755.579Sp",
      "1.511Oc",
      "3.022Oc",
      "6.045Oc",
      "12.089Oc",
      "24.179Oc",
      "48.357Oc",
      "96.714Oc",
      "193.428Oc",
      "386.856Oc",
      "773.713Oc",
      "1.547No",
      "3.095No",
      "6.19No",
      "12.379No",
      "24.759No",
      "49.518No",
      "99.035No",
      "198.07No",
      "396.141No",
      "792.282No",
      "1.585De",
    ],
  },
  "Chaotic Destruction": {
    name: "Chaotic Destruction",
    dropName: "Chaotic Destruction",
    realm: "Realm 4",
    pack: "Starlight",
    odds: "3QnVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(3, "0 to 1", "11.25T"),
  },
  "Elemental Creation": {
    name: "Elemental Creation",
    dropName: "Elemental Creation",
    realm: "Realm 4",
    pack: "Cosma",
    odds: "35QnVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "2.5T"),
  },
  "Ultimate Light": {
    name: "Ultimate Light",
    dropName: "Ultimate Light",
    realm: "Realm 4",
    pack: "Light",
    odds: "200SpVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "2T"),
  },
  "Ultimate Darkness": {
    name: "Ultimate Darkness",
    dropName: "Ultimate Darkness",
    realm: "Realm 4",
    pack: "Dark",
    odds: "1.25OcVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2, "0 to 1", "350B"),
  },
  "Infinite Flood": {
    name: "Infinite Flood",
    dropName: "Infinite Flood",
    realm: "Realm 5",
    pack: "Underwater",
    odds: "200NoVt",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2.25, "0 to 1", "140.625Qn"),
  },
  "Lord Of Atlantis": {
    name: "Lord Of Atlantis",
    dropName: "Lord Of Atlantis",
    realm: "Realm 5",
    pack: "Atlantis",
    odds: "1.11Tg",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2.25, "0 to 1", "28.125Qn"),
  },
  "Unstoppaeble Hacker": {
    name: "Unstoppable Hacker",
    dropName: "Unstoppable Hacker",
    realm: "Realm 1",
    pack: "Pro Hacker",
    odds: "500QnTg",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2.25, "0 to 1", "4.5T"),
  },
  "Cosmic Origin": {
    name: "Cosmic Origin",
    dropName: "Cosmic Origin",
    realm: "Realm 1",
    pack: "Awakend",
    odds: "10QdTg",
    type: "NOOBINIAL",
    minLevel: 0,
    maxLevel: 100,
    levels: autoLevels(2.25, "0 to 1", "135Qd"),
  },
};

const PACK_TO_SACRIFICE_RUNE = {};
Object.values(SACRIFICE_RUNE_DATABASE).forEach((entry) => {
  // Normalize starting level (supports "minLevel" or "startLevel", defaults to 1 if omitted)
  const resolvedMinLevel = entry.minLevel ?? entry.startLevel ?? 1;
  entry.minLevel = resolvedMinLevel;
  entry.startLevel = resolvedMinLevel;

  // Case 1: "levels": autoLevels(multiplier, "5 to 6", "x") was used without explicit minLevel/maxLevel
  if (Array.isArray(entry.levels) && entry.levels._autoConfig) {
    const cfg = entry.levels._autoConfig;
    const targetMax = cfg.hasExplicitMax
      ? cfg.resolvedMax
      : (entry.maxLevel ?? 100);
    const targetMin = cfg.hasExplicitMin ? cfg.resolvedMin : resolvedMinLevel;
    if (cfg.resolvedMax !== targetMax || cfg.resolvedMin !== targetMin) {
      entry.levels = autoLevels({
        multiplier: cfg.multiplier,
        fromLevel: cfg.fromLevelRaw,
        requirement: cfg.requirement,
        maxLevel: targetMax,
        minLevel: targetMin,
        uppercaseSuffix: cfg.uppercaseSuffix,
      });
    }
  }
  // Case 2: Properties set directly on the rune object (multiplier + refRequirement/requirement)
  else if (
    (!Array.isArray(entry.levels) || entry.levels.length === 0) &&
    entry.multiplier != null &&
    (entry.refRequirement ??
      entry.requirement ??
      entry.baseRequirement ??
      entry.req) != null
  ) {
    entry.levels = autoLevels({
      multiplier: entry.multiplier,
      fromLevel:
        entry.refLevel ??
        entry.level ??
        entry.fromLevel ??
        entry.baseLevel ??
        resolvedMinLevel,
      requirement:
        entry.refRequirement ??
        entry.requirement ??
        entry.baseRequirement ??
        entry.req,
      maxLevel: entry.maxLevel ?? 100,
      minLevel: resolvedMinLevel,
      uppercaseSuffix: Boolean(entry.uppercaseSuffix),
    });
  }

  PACK_TO_SACRIFICE_RUNE[entry.pack] = entry.name;
});
