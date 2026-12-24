// =========================================================================
// CORE.JS — Shared Math Engine, Currency Colors, Version History & Global UI
// =========================================================================

document.title = "NI Rune & Prism Simulator";
// =========================================================================
// 1. BIG NUMBER ENGINE & ROBLOX MATH PREFIXES
// =========================================================================
class BigNumber {
  constructor(value) {
    this.m = 0;
    this.e = 0;
    if (value instanceof BigNumber) {
      this.m = value.m;
      this.e = value.e;
    } else if (typeof value === "number") {
      BigNumber._setFromNumber(this, value);
    } else if (typeof value === "string") {
      BigNumber._setFromString(this, value);
    } else {
      BigNumber._setFromNumber(this, Number(value));
    }
  }

  static _setNormalized(b, m, e) {
    if (m !== m) {
      b.m = NaN;
      b.e = 0;
      return b;
    }
    if (!isFinite(m)) {
      b.m = m;
      b.e = 0;
      return b;
    }
    if (m === 0) {
      b.m = 0;
      b.e = 0;
      return b;
    }
    const ex = Math.floor(Math.log10(Math.abs(m)));
    if (ex !== 0) {
      m = m / Math.pow(10, ex);
      e += ex;
    }
    let am = Math.abs(m);
    while (am >= 10) {
      m /= 10;
      e += 1;
      am = Math.abs(m);
    }
    while (am < 1) {
      m *= 10;
      e -= 1;
      am = Math.abs(m);
    }
    b.m = m;
    b.e = e;
    return b;
  }

  static _make(m, e) {
    return BigNumber._setNormalized(Object.create(BigNumber.prototype), m, e);
  }

  static fromLog10(L) {
    if (L === null || L === undefined || isNaN(L)) return new BigNumber(NaN);
    if (L === Infinity) return new BigNumber(Infinity);
    if (L === -Infinity) return new BigNumber(0);
    const e = Math.floor(L);
    const m = Math.pow(10, L - e);
    return BigNumber._make(m, e);
  }

  static _setFromNumber(b, n) {
    if (n !== n) {
      b.m = NaN;
      b.e = 0;
      return;
    }
    if (!isFinite(n)) {
      b.m = n;
      b.e = 0;
      return;
    }
    if (n === 0) {
      b.m = 0;
      b.e = 0;
      return;
    }
    const parts = Math.abs(n).toExponential().split("e");
    b.m = (n < 0 ? -1 : 1) * Number(parts[0]);
    b.e = Number(parts[1]);
  }

  static _setFromString(b, str) {
    const s = String(str).trim().replace(/,/g, "");
    if (s === "") {
      b.m = 0;
      b.e = 0;
      return;
    }
    if (/^[+]?infinity$/i.test(s)) {
      b.m = Infinity;
      b.e = 0;
      return;
    }
    if (/^-infinity$/i.test(s)) {
      b.m = -Infinity;
      b.e = 0;
      return;
    }
    const mt = s.match(/^([+-]?)(\d*\.?\d*)(?:e([+-]?\d+))?$/i);
    if (!mt || (mt[2] === "" && mt[3] === undefined) || mt[2] === ".") {
      b.m = 0;
      b.e = 0;
      return;
    }
    const sign = mt[1] === "-" ? -1 : 1;
    const mant = mt[2] === "" ? 1 : Number(mt[2]);
    if (mt[3] === undefined) {
      BigNumber._setFromNumber(b, sign * mant);
      return;
    }
    BigNumber._setNormalized(b, sign * mant, Number(mt[3]));
  }

  static from(v) {
    return v instanceof BigNumber ? v : new BigNumber(v);
  }

  static max(a, b) {
    a = BigNumber.from(a);
    b = BigNumber.from(b);
    const c = a.cmp(b);
    if (c !== c) return BigNumber._make(NaN, 0);
    return c >= 0 ? a : b;
  }

  static min(a, b) {
    a = BigNumber.from(a);
    b = BigNumber.from(b);
    const c = a.cmp(b);
    if (c !== c) return BigNumber._make(NaN, 0);
    return c <= 0 ? a : b;
  }

  plus(o) {
    const a = this;
    const b = BigNumber.from(o);
    if (a.m !== a.m || b.m !== b.m) return BigNumber._make(NaN, 0);
    if (!isFinite(a.m) || !isFinite(b.m)) return BigNumber._make(a.m + b.m, 0);
    if (a.m === 0) return b;
    if (b.m === 0) return a;
    const d = a.e - b.e;
    if (d > 17) return a;
    if (d < -17) return b;
    if (d >= 0) return BigNumber._make(a.m + b.m / Math.pow(10, d), a.e);
    return BigNumber._make(a.m / Math.pow(10, -d) + b.m, b.e);
  }

  neg() {
    return BigNumber._make(this.m === 0 ? 0 : -this.m, this.e);
  }

  minus(o) {
    return this.plus(BigNumber.from(o).neg());
  }

  times(o) {
    const a = this;
    const b = BigNumber.from(o);
    if (!isFinite(a.m) || !isFinite(b.m)) return BigNumber._make(a.m * b.m, 0);
    return BigNumber._make(a.m * b.m, a.e + b.e);
  }

  div(o) {
    const a = this;
    const b = BigNumber.from(o);
    if (!isFinite(a.m) || !isFinite(b.m)) return BigNumber._make(a.m / b.m, 0);
    if (b.m === 0) {
      return BigNumber._make(
        a.m === 0 ? NaN : a.m > 0 ? Infinity : -Infinity,
        0,
      );
    }
    return BigNumber._make(a.m / b.m, a.e - b.e);
  }

  sqrt() {
    if (this.m !== this.m || this.m < 0) return BigNumber._make(NaN, 0);
    if (this.m === 0 || !isFinite(this.m)) return this;
    const parity = this.e - 2 * Math.floor(this.e / 2);
    const half = (this.e - parity) / 2;
    return BigNumber._make(Math.sqrt(parity ? this.m * 10 : this.m), half);
  }

  log10() {
    if (this.m !== this.m || this.m < 0) return NaN;
    if (this.m === 0) return -Infinity;
    if (!isFinite(this.m)) return Infinity;
    return this.e + Math.log10(this.m);
  }

  abs() {
    return this.m < 0 ? this.neg() : this;
  }

  _roundWith(fn) {
    if (this.m === 0 || this.m !== this.m || !isFinite(this.m)) return this;
    if (this.e >= 15) return this;
    let n = this.toNumber();
    if (n === 0) n = this.m > 0 ? 1e-300 : -1e-300;
    return new BigNumber(fn(n));
  }

  floor() {
    return this._roundWith(Math.floor);
  }

  ceil() {
    return this._roundWith(Math.ceil);
  }

  round() {
    return this._roundWith(Math.round);
  }

  cmp(o) {
    const a = this;
    const b = BigNumber.from(o);
    if (a.m !== a.m || b.m !== b.m) return NaN;
    const ai = isFinite(a.m) ? 0 : a.m;
    const bi = isFinite(b.m) ? 0 : b.m;
    if (ai !== 0 || bi !== 0) return ai === bi ? 0 : ai > bi ? 1 : -1;
    const sa = a.m > 0 ? 1 : a.m < 0 ? -1 : 0;
    const sb = b.m > 0 ? 1 : b.m < 0 ? -1 : 0;
    if (sa !== sb) return sa > sb ? 1 : -1;
    if (sa === 0) return 0;
    if (a.e !== b.e) return (a.e > b.e ? 1 : -1) * sa;
    return a.m === b.m ? 0 : a.m > b.m ? 1 : -1;
  }

  eq(o) {
    return this.cmp(o) === 0;
  }
  lt(o) {
    return this.cmp(o) < 0;
  }
  lte(o) {
    return this.cmp(o) <= 0;
  }
  gt(o) {
    return this.cmp(o) > 0;
  }
  gte(o) {
    return this.cmp(o) >= 0;
  }

  isZero() {
    return this.m === 0;
  }
  isFinite() {
    return isFinite(this.m);
  }
  isNaN() {
    return this.m !== this.m;
  }

  toNumber() {
    if (this.m !== this.m) return NaN;
    if (!isFinite(this.m)) return this.m;
    if (this.m === 0) return 0;
    if (this.e > 308) return this.m > 0 ? Infinity : -Infinity;
    if (this.e < -324) return 0;
    return Number(`${this.m}e${this.e}`);
  }
}

const SUFFIX_FIRST = ["", "U", "D", "T", "Qd", "Qn", "Sx", "Sp", "Oc", "No"];
const SUFFIX_SECOND = [
  "",
  "De",
  "Vt",
  "Tg",
  "qg",
  "Qg",
  "sg",
  "Sg",
  "Og",
  "Ng",
];
const SUFFIX_THIRD = ["", "Ce", "Du", "Tr", "Qa", "Qi", "Se", "Si", "Ot", "Ni"];

function getSuffixForGroup(group) {
  if (group === 0) return "k";
  if (group === 1) return "M";
  if (group === 2) return "B";
  return (
    SUFFIX_FIRST[group % 10] +
    SUFFIX_SECOND[Math.floor(group / 10) % 10] +
    SUFFIX_THIRD[Math.floor(group / 100) % 10]
  );
}

function buildRobloxSuffixTable() {
  const table = [];
  for (let group = 0; group < 333; group++) {
    table.push({
      exp: (group + 1) * 3,
      suf: getSuffixForGroup(group),
    });
  }
  return table;
}

const SUFFIX_TABLE = buildRobloxSuffixTable();
const CASE_SENSITIVE_SUFFIX_ROOTS = ["qg", "Qg", "sg", "Sg"];

const SUFFIX_EXACT_MAP = {};
const SUFFIX_LOWER_MAP = {};
SUFFIX_TABLE.forEach((item) => {
  SUFFIX_EXACT_MAP[item.suf] = item.exp;
  const isCaseSensitive = CASE_SENSITIVE_SUFFIX_ROOTS.some((root) =>
    item.suf.endsWith(root),
  );
  if (
    !isCaseSensitive &&
    SUFFIX_LOWER_MAP[item.suf.toLowerCase()] === undefined
  ) {
    SUFFIX_LOWER_MAP[item.suf.toLowerCase()] = item.exp;
  }
});

const ALIAS_ROOTS = [
  { expBase: 123, root: "qdg" },
  { expBase: 153, root: "qng" },
  { expBase: 183, root: "sxg" },
  { expBase: 213, root: "spg" },
  { expBase: 243, root: "ocg" },
  { expBase: 273, root: "nog" },
];
const lowerOnes = ["", "u", "d", "t", "qd", "qn", "sx", "sp", "oc", "no"];
ALIAS_ROOTS.forEach((group) => {
  lowerOnes.forEach((p, idx) => {
    SUFFIX_LOWER_MAP[p + group.root] = group.expBase + idx * 3;
  });
});
SUFFIX_EXACT_MAP["K"] = 3;
SUFFIX_LOWER_MAP["ct"] = 303;
SUFFIX_LOWER_MAP["cent"] = 303;
SUFFIX_LOWER_MAP["n"] = 30;

function parseBigGameNumber(str, fallback = 1) {
  if (str instanceof BigNumber) {
    return !str.isNaN() && str.isFinite() && str.gte(0)
      ? str
      : BigNumber.from(fallback);
  }
  if (typeof str === "number") {
    return isFinite(str) && str >= 0
      ? new BigNumber(str)
      : BigNumber.from(fallback);
  }
  if (str === null || str === undefined) return BigNumber.from(fallback);
  const clean = String(str).trim().replace(/,/g, "");
  if (!clean) return BigNumber.from(fallback);

  const sci = clean.match(/^([+-]?)([\d.]*)\s*e\s*([+-]?\d+)$/i);
  if (sci) {
    const mant = sci[2] === "" ? "1" : sci[2];
    const val = new BigNumber(`${sci[1]}${mant}e${sci[3]}`);
    return !val.isNaN() && val.isFinite() && val.gte(0)
      ? val
      : BigNumber.from(fallback);
  }

  const match = clean.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([a-zA-Z]*)$/);
  if (match) {
    const digits = match[1];
    const rawSuf = match[2];
    if (!rawSuf) {
      const val = new BigNumber(digits);
      return !val.isNaN() && val.isFinite() && val.gte(0)
        ? val
        : BigNumber.from(fallback);
    }
    const exp =
      SUFFIX_EXACT_MAP[rawSuf] !== undefined
        ? SUFFIX_EXACT_MAP[rawSuf]
        : SUFFIX_LOWER_MAP[rawSuf.toLowerCase()];
    if (exp !== undefined) {
      const val = new BigNumber(`${digits}e${exp}`);
      return !val.isNaN() && val.isFinite() && val.gte(0)
        ? val
        : BigNumber.from(fallback);
    }
  }

  const parsed = parseFloat(clean);
  return isFinite(parsed) && parsed >= 0
    ? new BigNumber(parsed)
    : BigNumber.from(fallback);
}

function parseGameNumber(str, fallback = 1) {
  if (typeof str === "number") return isFinite(str) && str > 0 ? str : fallback;
  if (!str) return fallback;
  const clean = String(str).trim().replace(/,/g, "");
  if (!clean) return fallback;

  if (/^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(clean)) {
    const val = Number(clean);
    return isFinite(val) && val >= 0 ? val : fallback;
  }

  const match = clean.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([a-zA-Z]+)$/);
  if (match) {
    const mantissa = parseFloat(match[1]);
    const rawSuf = match[2];
    const exp =
      SUFFIX_EXACT_MAP[rawSuf] !== undefined
        ? SUFFIX_EXACT_MAP[rawSuf]
        : SUFFIX_LOWER_MAP[rawSuf.toLowerCase()];
    if (exp !== undefined) {
      const val = mantissa * Math.pow(10, exp);
      return isFinite(val) && val >= 0 ? val : fallback;
    }
  }
  const parsed = parseFloat(clean);
  return isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function stripDecimalZeros(numStr) {
  return numStr.replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
}

function roundHalfAway(x) {
  return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5);
}

function formatFixedEven(x, d) {
  if (x < 0) {
    const r = formatFixedEven(-x, d);
    return Number(r) === 0 ? r : "-" + r;
  }
  const exact = x.toFixed(Math.min(100, d + 40));
  const cut = exact.indexOf(".") + 1 + d;
  const rest = exact.slice(cut);
  if (/^50*$/.test(rest)) {
    const down = exact.slice(0, d ? cut : cut - 1);
    const last = Number(down.replace(".", "").slice(-1));
    if (last % 2 === 0) return down;
  }
  return x.toFixed(d);
}

function formatCleanFloat(n) {
  if (Math.abs(n - Math.round(n)) < 1e-12) return String(Math.round(n));
  return String(parseFloat(n.toPrecision(14)));
}

function formatExponentPart(e) {
  if (e < 1000) return String(e);
  const ee = Math.floor(Math.log10(e));
  let m = parseFloat((e / Math.pow(10, ee)).toPrecision(12));
  const group = Math.floor(ee / 3) - 1;
  const left = ee % 3;
  if (e < 10000) {
    m = roundHalfAway(m * 1000) / 1000;
    return (
      formatFixedEven(m * Math.pow(10, left), 3) + getSuffixForGroup(group)
    );
  }
  return (
    formatFixedEven(roundHalfAway(m * Math.pow(10, left) * 1000) / 1000, 3) +
    getSuffixForGroup(group)
  );
}

function normalizePair(m, e) {
  if (m === 0) return { m: 0, e: 0 };
  const sign = m < 0 ? -1 : 1;
  const am = Math.abs(m);
  const d = Math.floor(Math.log10(am));
  return { m: (sign * am) / Math.pow(10, d), e: e + d };
}

window.__runeSciNotation = (() => {
  try {
    return localStorage.getItem("ni_rune_sci_notation") === "1";
  } catch (e) {
    return false;
  }
})();

function getActiveFormatLimit() {
  const mode = window.__activeAppMode || "rune";
  return mode === "rune" && window.__runeSciNotation ? 100 : 303;
}

function formatScientificPair(m, e) {
  let fixed = formatFixedEven(m, 1);
  if (Number(fixed) >= 10) {
    fixed = "1.0";
    e += 1;
  }
  return fixed + "e" + formatExponentPart(e);
}

function formatShortNumber(val, limit = getActiveFormatLimit()) {
  if (val === 0) return "0";
  if (val < 0) return "-" + formatShortNumber(-val, limit);
  if (val > 0 && val < 1) {
    const s2 = formatFixedEven(val, 2)
      .replace(/(\.\d*?)0+$/, "$1")
      .replace(/\.$/, "");
    return Number(s2) === 0 ? "0" : s2;
  }
  const s = String(val);
  const idx = s.indexOf("e");
  const pair =
    idx < 0
      ? normalizePair(val, 0)
      : normalizePair(Number(s.slice(0, idx)), Number(s.slice(idx + 1)));
  let e = pair.e;
  if (e >= limit) {
    return formatScientificPair(pair.m, e);
  }
  let m = roundHalfAway(pair.m * 100) / 100;
  if (m >= 10) {
    m /= 10;
    e += 1;
    if (e >= limit) return formatScientificPair(m, e);
  }
  const group = Math.floor(e / 3) - 1;
  const left = e % 3;
  if (group <= -1) {
    return formatCleanFloat(Math.floor(Number(m + "e" + e) * 100) / 100);
  }
  return (
    formatCleanFloat(Math.floor(m * Math.pow(10, left) * 100) / 100) +
    getSuffixForGroup(group)
  );
}

function formatShortLog10(L, limit = getActiveFormatLimit()) {
  if (L === null || L === undefined || isNaN(L)) return "∞";
  let e = Math.floor(L);
  let m = parseFloat(Math.pow(10, L - e).toPrecision(12));
  if (m >= 10) {
    m /= 10;
    e += 1;
  }
  if (m < 1) {
    m *= 10;
    e -= 1;
  }
  if (e >= limit) {
    return formatScientificPair(m, e);
  }
  let mr = roundHalfAway(m * 100) / 100;
  if (mr >= 10) {
    mr /= 10;
    e += 1;
    if (e >= limit) return formatScientificPair(mr, e);
  }
  const group = Math.floor(e / 3) - 1;
  const left = e % 3;
  if (group <= -1) {
    return formatCleanFloat(Math.floor(Number(mr + "e" + e) * 100) / 100);
  }
  return (
    formatCleanFloat(Math.floor(mr * Math.pow(10, left) * 100) / 100) +
    getSuffixForGroup(group)
  );
}

function logAdd10(a, b) {
  if (a === null || a === undefined) return b;
  if (b === null || b === undefined) return a;
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return hi + Math.log10(1 + Math.pow(10, lo - hi));
}

function formatGameNumber(num, decimals = 2) {
  if (num instanceof BigNumber) {
    if (num.isNaN() || !num.isFinite()) return "∞";
    if (num.isZero()) return "0";
    const sign = num.m < 0 ? "-" : "";
    const abs = num.abs();
    if (abs.e < 3) {
      const n = abs.toNumber();
      if (decimals === 0) {
        return sign + Math.round(n).toLocaleString("en-US");
      }
      if (n >= 100 || Number.isInteger(n)) {
        return (
          sign + n.toLocaleString("en-US", { maximumFractionDigits: decimals })
        );
      }
      return sign + stripDecimalZeros(n.toFixed(decimals));
    }
    return sign + formatShortLog10(abs.log10());
  }

  if (!isFinite(num) || isNaN(num)) return "∞";
  if (num === 0) return "0";
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (abs < 1000) {
    if (decimals === 0) {
      return sign + Math.round(abs).toLocaleString("en-US");
    }
    if (abs >= 100 || Number.isInteger(abs)) {
      return (
        sign + abs.toLocaleString("en-US", { maximumFractionDigits: decimals })
      );
    }
    return sign + stripDecimalZeros(abs.toFixed(decimals));
  }
  return sign + formatShortNumber(abs);
}

// ln(1 - p) as a BigNumber for 0 <= p <= 1, accurate even when p < 1e-308
function log1pNegative(p) {
  p = BigNumber.from(p);
  if (p.isZero()) return new BigNumber(0);
  if (p.e < -8) {
    return p.times(new BigNumber(1).plus(p.div(2))).neg();
  }
  return new BigNumber(Math.log1p(-p.toNumber()));
}

function formatEta(seconds) {
  if (seconds instanceof BigNumber) {
    if (seconds.isNaN() || !seconds.isFinite() || seconds.lt(0))
      return "Forever";
    if (seconds.isZero()) return "0s";
    if (seconds.gte(60 * 86400)) return "Forever";
    seconds = seconds.toNumber();
  }
  if (!isFinite(seconds) || seconds < 0) return "Forever";
  if (seconds === 0) return "0s";

  const MONTH_SEC = 30 * 86400;
  const TWO_MONTHS = 2 * MONTH_SEC;

  if (seconds >= TWO_MONTHS) {
    return "Forever";
  }

  const months = Math.floor(seconds / MONTH_SEC);
  let rem = seconds % MONTH_SEC;
  const weeks = Math.floor(rem / 604800);
  rem %= 604800;
  const days = Math.floor(rem / 86400);
  rem %= 86400;
  const hours = Math.floor(rem / 3600);
  rem %= 3600;
  const minutes = Math.floor(rem / 60);
  const secs = rem % 60;

  const parts = [];
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (weeks > 0) parts.push(`${weeks}w`);
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 && months === 0 && weeks === 0 && days === 0 && hours === 0) {
    parts.push(
      `${secs < 10 && secs > 0 ? stripDecimalZeros(secs.toFixed(1)) : Math.floor(secs)}s`,
    );
  }
  if (parts.length === 0) {
    if (seconds < 1) return `${stripDecimalZeros(seconds.toFixed(2))}s`;
    return `${Math.floor(seconds)}s`;
  }
  return parts.slice(0, 2).join(" ");
}

function formatFullSacrificeTime(seconds) {
  const YEAR_SEC = 365 * 86400;
  if (seconds instanceof BigNumber) {
    if (seconds.isNaN() || !seconds.isFinite() || seconds.lt(0))
      return "∞ (Forever)";
    if (seconds.isZero()) return "0s";
    if (seconds.lt(0.5)) {
      return `Instant (${stripDecimalZeros(seconds.toNumber().toFixed(3))}s)`;
    }
    if (seconds.gte(YEAR_SEC * 100)) {
      return `${formatGameNumber(seconds.div(YEAR_SEC), 2)} years`;
    }
    seconds = seconds.toNumber();
  }

  if (!isFinite(seconds) || seconds < 0) return "∞ (Forever)";
  if (seconds === 0) return "0s";
  if (seconds < 0.5)
    return `Instant (${stripDecimalZeros(seconds.toFixed(3))}s)`;

  const MONTH_SEC = 30 * 86400;
  if (seconds >= YEAR_SEC * 100) {
    return `${formatGameNumber(seconds / YEAR_SEC, 2)} years`;
  }

  const years = Math.floor(seconds / YEAR_SEC);
  let rem = seconds % YEAR_SEC;
  const months = Math.floor(rem / MONTH_SEC);
  rem %= MONTH_SEC;
  const days = Math.floor(rem / 86400);
  rem %= 86400;
  const hours = Math.floor(rem / 3600);
  rem %= 3600;
  const minutes = Math.floor(rem / 60);
  const secs = rem % 60;

  const parts = [];
  if (years > 0) parts.push(`${years}y`);
  if (months > 0) parts.push(`${months}mo`);
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 && years === 0 && months === 0 && days === 0) {
    parts.push(
      `${secs < 10 ? stripDecimalZeros(secs.toFixed(1)) : Math.floor(secs)}s`,
    );
  }
  return parts.slice(0, 3).join(" ") || "< 1s";
}

// =========================================================================
// 2. RUNE COLORS & RARITY FALLBACKS
// =========================================================================
const RARITY_COLOR_BANDS = [
  { max: 1.5, color: "#eef1fb" },
  { max: 10, color: "#3fe0c5" },
  { max: 100, color: "#45c8ff" },
  { max: 1e4, color: "#7c9fff" },
  { max: 1e7, color: "#b18bfc" },
  { max: 1e12, color: "#e17ae0" },
  { max: 1e20, color: "#f5b94d" },
  { max: 1e35, color: "#ff7a90" },
  { max: Infinity, color: "#ffd76a" },
];

function extractHexFromStop(stop) {
  const m = /#?([a-f\d]{6})/i.exec(String(stop || ""));
  return m ? `#${m[1]}` : "#ffffff";
}

function getRuneColor(drop) {
  if (drop && Array.isArray(drop.color) && drop.color.length > 0) {
    return extractHexFromStop(drop.color[0]);
  }
  if (drop && typeof drop.color === "string" && drop.color) {
    return extractHexFromStop(drop.color);
  }
  const denom = parseBigGameNumber(drop ? drop.odds : 1, 1).toNumber();
  for (let i = 0; i < RARITY_COLOR_BANDS.length; i++) {
    if (denom <= RARITY_COLOR_BANDS[i].max) return RARITY_COLOR_BANDS[i].color;
  }
  return RARITY_COLOR_BANDS[RARITY_COLOR_BANDS.length - 1].color;
}

function getRuneColorStyle(drop) {
  const custom = drop && drop.color;
  if (Array.isArray(custom) && custom.length >= 2) {
    const stops = custom.join(", ");
    return (
      `background-image: linear-gradient(to bottom, ${stops});` +
      "background-color: transparent;" +
      "-webkit-background-clip: text;" +
      "background-clip: text;" +
      "color: transparent;" +
      "-webkit-text-fill-color: transparent;" +
      "text-shadow: none;" +
      "filter: none;"
    );
  }
  const color = getRuneColor(drop);
  return `color: ${color}; text-shadow: none; filter: none;`;
}

// =========================================================================
// VERSION HISTORY (Each Realm = Major Version; Realm 7 = v7.x)
// =========================================================================
// Versioning rule:
// - Major version = Realm count (currently Realm 7 -> v7.x).
// - Minor/patch revisions increment based on feature & UI updates.
const VERSION_HISTORY = [
  {
    version: "v7.17.0",
    tag: "Current",
    changes: [
      "Added Expedition Luck input & capped luck-boosted reward odds",
      "Added Mastery calculator in Other tab with XP, actions & boosts",
      "Added 1e100+ Scientific Notation toggle in Rune Mode header",
      "UI changes and fixes",
    ],
  },
  {
    version: "v7.16.8",
    tag: "Update",
    changes: [
      "Expanded layout width across all pages",
      "Moved Base Chance under Current Chance in Rune Pool",
      "Added clickable Version History popup on footer version",
    ],
  },
  {
    version: "v7.16.7",
    tag: "Update",
    title: "Inline Rune Levels, Pinned Tab, Compact Guide & Light Mode Fixes",
    changes: [
      "Added inline Current Level input & MAX toggle left of each rune in Rune Pool & Farm Guide",
      "Two-way synced inline rune levels with Target Level & auto-hid MAX runes in Farm Guide",
      "Moved Pinned Runes into its own dedicated tab inside the Rune Pool box",
      "Compacted Farm Guide Prestige & Stat controls and fixed remaining dark elements in Light Mode",
    ],
  },
  {
    version: "v7.16.6",
    tag: "Update",
    title: "Multi-Language Support (EN / ES / PT / AR)",
    changes: [
      "Added footer language switcher with UK, Spain, Brazil/Portugal split & Syria flags",
      "Added full UI translation for English, Spanish, Portuguese & Arabic",
      "Added automatic RTL layout support for Arabic & saved language preference",
    ],
  },
  {
    version: "v7.16.5",
    tag: "Update",
    title: "Live Worker Farm Guide, Current Level Sync & Stat Icons",
    changes: [
      "Added Farm Guide inside Rune Pool with live Cloudflare Worker stat fetching",
      "Added 'Use the level set in Current Level' toggle to hide already-maxed stats",
      "Added hover pin icons & full-column Pinned Runes tracker (up to 15 pins)",
      "Added game icons to Player Stats Bulk/Luck/Speed labels & fixed Noobinial Max Lv.",
    ],
  },
  {
    version: "v7.16.0",
    tag: "Update",
    title: "All UI Upgrade Trees & Tree Selector",
    changes: [
      "Added Football, Halloween, Gingerbread, and Hacker UI Upgrade Trees",
      "Added horizontal game-style tree selector bar under UI Upgrade Tree",
      "Added base-cost disclaimer note under the UI Upgrade Tree header",
    ],
  },
  {
    version: "v7.15.0",
    tag: "Update",
    changes: [
      "Added hover popup on View Rune stats showing 'Maxes at level x' when the rune max is known or currmax is enough to max the stat",
      "Clicking a View Rune stat with a known max level now sets both Target Level and Target Copies to that level",
      "Removed Turnstile CAPTCHA check from View Rune for instant stat loading",
    ],
  },
  {
    version: "v7.14.0",
    tag: "Update",
    title: "New Christmas Noobinials & Max Level Updates",
    changes: [
      "Added 4 new Christmas Noobinials with hidden maxes (currmax 1)",
      "Updated Christmas rune max levels across Snow, Jingle, Gift, and Gears",
      "Updated Christmas Endings level scaling (0.39 -> 0.395)",
    ],
  },
  {
    version: "v7.13.0",
    tag: "Update",
    title: "Smooth Animations, Modern Lists & Code Cleanup",
    changes: [
      "Added smooth CSS Grid expand/collapse animations to all collapsible boxes",
      "Added lightweight page, sub-tab, and rune/capsule pack switch transitions",
      "Modernized Rune Pool, Capsule, and picker lists with subtle hover motion",
      "Cleaned up unused code and deduplicated CSS rules",
    ],
  },
  {
    version: "v7.12.0",
    tag: "Update",
    title: "Recreated Capsule Calculator with Minion Odds & Secret Pity",
    changes: [
      "Rebuilt Capsule Calculator with all 13 Prism and Event capsule packs",
      "Added Capsule Bulk, Capsule Luck, and Minion Master Gamepass (1.175s / 0.94s) inputs",
      "Calculated exact per-minion effective odds, expected time, and currency cost",
      "Factored Secret hard pity into expected time/cost with guaranteed max caps",
    ],
  },
  {
    version: "v7.11.0",
    tag: "Update",
    title: "Christmas Part 2: Gears Pack, 9 New Noobinials & Worker Cap Sync",
    changes: [
      "Added Gears Christmas event pack with 9 runes (3 hidden Noobinials capped at Lv. 1)",
      "Added 6 hidden Christmas Noobinials to Snow, Jingle, and Gift packs (capped at Lv. 1)",
      "Updated max levels for Underwater, Football, Snowy, and Mini packs",
      "Added Gears to Christmas RPS profile and added new Christmas currency colors",
      "Updated Cloudflare Worker & KV script to enforce hidden currmax caps server-side",
    ],
  },
  {
    version: "v7.10.48",
    tag: "Update",
    title: "Weekend Prism Mode, Default View Rune & Tree Polish",
    changes: [
      "Enabled View Rune ON by default",
      "Added Weekend Boosted Prism (1.5×) auto-synced input mode in Prism Income",
      "Fixed UI Prism Tree right/bottom border glitch when zooming",
      "Added bold Prism Cost | Remaining capsule scoped to selected Prestige",
    ],
  },
  {
    version: "v7.10.47",
    tag: "Update",
    title: "Tier Boosts Formula Fix",
    changes: [
      "Fixed Tier Boosts formulas for Fire, Coins, Rune Speed, Hack Points, Rune Bulk & Gem",
    ],
  },
  {
    version: "v7.10.46",
    tag: "Update",
    title: "Locked Worker Rune Stats (Turnstile + POST-only)",
    changes: [
      "Moved rune stats to POST-only Cloudflare Worker with Turnstile verification",
      "Removed public runeStatsDatabase.js from GitHub Pages",
    ],
  },
  {
    version: "v7.10.45",
    tag: "Update",
    title: "Modular JS Split (Core, Runes, Prism)",
    changes: [
      "Split main.js into js/core.js, js/runes.js, and js/prism.js for cleaner maintenance",
    ],
  },
  {
    version: "v7.10.44",
    tag: "Update",
    title: "Local Rune Stats & Admin Mode Removal",
    changes: [
      "Moved rune boost stats to local runes/runeStatsDatabase.js (boosts only, no max levels)",
      "Removed Admin Mode, unlock prompts, and Cloudflare Worker dependency",
      "Max levels now come strictly from runes/runeDatabase.js",
    ],
  },
  {
    version: "v7.10.43",
    tag: "Update",
    title: "Per-Box Size Popovers, Header Brightness & Uniform Icons",
    changes: [
      "Moved box sizing to per-box header icons with floating slider popovers",
      "Moved Light Mode brightness slider from footer to header",
      "Added T2 & T3 generation toggles to Factory Calculator",
      "Added Mark All button to Prism UI Upgrade Tree",
      "Replaced Expedition reward icons & added matching icons to all panel titles",
    ],
  },
  {
    version: "v7.10.0",
    tag: "Update",
    title: "Other Mode: UI Tree & Calculators",
    changes: [
      "Added Other page switcher next to Rune/Prism Mode (separate js/other.js)",
      "Added 1-to-1 Hex Grid UI Upgrade Tree Visualizer with zoom, pan & Total Prism to Max",
      "Added combined Calculators page (Tier Boosts, Factory & Yin/Yang Ascension) with Box Size controls",
    ],
  },
  {
    version: "v7.9.5",
    tag: "Update",
    title: "Codebase Cleanup",
    changes: [
      "Removed unused JS helpers, dead DOM lookups, and unused sim state fields",
      "Removed unused Friend Boost pill CSS and sacrificeDatabase helpers",
    ],
  },
  {
    version: "v7.9.4",
    tag: "Update",
    title: "Help Guides, Copies Bar & Imgbox Icons",
    changes: [
      "Changed Rune Viewer bar to show copies needed for next level",
      "Added ? help guides with step-by-step screenshots on 5 panels",
      "Migrated all 29 Imgur icons to imgbox",
    ],
  },
  {
    version: "v7.9.1",
    tag: "Update",
    title: "Header Status Indicator",
    changes: ["Added session status bar and quick mode toggle in header"],
  },
  {
    version: "v7.9.0",
    tag: "Update",
    title: "Rune Stats Sync Improvements",
    changes: ["Improved external Rune Stats sync and session handling"],
  },
  {
    version: "v7.8.0",
    tag: "Update",
    title: "Current Max Level Support",
    changes: [
      "Added currmax support for runes with unset or ??? maxLevel",
      "Prevents uncapped stats from falsely showing [MAX] at player-reached caps",
    ],
  },
  {
    version: "v7.7.5",
    tag: "UI",
    title: "Static Version Badge",
    changes: ["Made footer version badge static and removed changelog popup"],
  },
  {
    version: "v7.7.4",
    tag: "Rune Viewer",
    title: "Rune Viewer Universal Bar-Width Fit",
    changes: ["Scaled 1-line stats to match level bar width for all runes"],
  },
  {
    version: "v7.7.3",
    tag: "Rune Viewer",
    title: "Rune Viewer 1-Line Auto-Fit",
    changes: [
      "Auto-scaled each Rune Viewer stat to 1 line matching level bar width",
    ],
  },
  {
    version: "v7.7.2",
    tag: "Rune Viewer",
    title: "Rune Viewer Stat Colors",
    changes: [
      "Fixed Rune Viewer stat text stroke",
      "Synced all 97 stat colors with game palette",
    ],
  },
  {
    version: "v7.7.1",
    tag: "Rune Viewer",
    title: "Rune Viewer Scaling & Hidden Max",
    changes: [
      "Auto-scaled Rune Viewer text to fit all stats cleanly inside the card",
      "Hidden unset max-level caps and replaced unset max levels with ???",
    ],
  },
  {
    version: "v7.7.0",
    tag: "Rune Viewer",
    title: "Rune Viewer",
    changes: [
      "Added View Rune toggle & longitudinal rune card in Rune Target Level",
      "Shows selected rune stats & [MAX] caps at the target level",
      "Added unset max-level rule (caps at last of Rune Bulk, Rune Luck, or Prism)",
      "Added external Rune Stats endpoint hook to keep raw stat data out of the repo",
    ],
  },
  {
    version: "v7.6.0",
    tag: "Christmas",
    title: "Christmas Event Runes",
    changes: ["added Christmas event runes"],
  },
  {
    version: "v7.5.1",
    tag: "Box Scaling",
    title: "Box Scaling & Prism Income Size",
    changes: [
      "Fixed input fields shrinking when scaling boxes up (hides text-only left labels on zoomed boxes)",
      "Added Prism Income size slider to Box Size scaler",
    ],
  },
  {
    version: "v7.5.0",
    tag: "Weekend Boosts",
    title: "Weekend Boosts, Prism Blue Totals & Simulator Cleanup",
    changes: [
      "Added Weekend Boost (1.5×, max 52h) to Passive Prism Income",
      "Added Claimed in Weekend boost (1.5×) to Expeditions & Chests",
      "Updated all Prism totals to light blue",
      "Replaced Capsules Opened with Capsule Opens",
      "Connected Set Rune Luck to 1 warning to 1.5× Noobinial rule",
      "Cleaned up Rolling Simulator cards & single-line milestones",
      "Renamed Target Level to Rune Target Level & removed extra RPS lines",
    ],
  },
  {
    version: "v7.4.0",
    tag: "Scaler & FB",
    title: "Box Size Scaler, FB Slider & Rolling Milestones",
    changes: [
      "Added Box Size Scaler (10%–200%) next to Version History with flow-safe scaling and auto-save.",
      "Switched Friend Boost to a 0%–25% slider (Normal RPS only) with auto-prompt on Bulk edits and a cleaner, more compact Player Stats panel.",
      "Added +1s fast-forward and custom roll amount (e.g. 100Qd) to the Rolling Simulator, plus First Roll and Latest Roll milestones on the 3 rarest rolled runes.",
      "Added Light Mode brightness slider (30%–100%) on the pinned bottom bar and fixed vertical clipping in the Rune Sacrifice list.",
    ],
  },
  {
    version: "v7.3",
    tag: "FB & UI",
    title: "Friend Boost Scaling, Refined Neon & Version History",
    changes: [
      "Added Current Friend Boost (0%–25%) with a Set base button under Player Stats; changing FB auto-recalculates Rune Bulk and updates Raw RPS & FB Boosted RPS.",
      "Removed neon glow from rune names, kept clean rune colors, and increased rune name font size by 2 steps for readability.",
      "Made Rune Selection and Target Level panels collapsible.",
      "Added Version History changelog modal next to the visitor badge.",
    ],
  },
  {
    version: "v7.2",
    tag: "UI & Persistence",
    title: "Light Mode, Full Input Saving & Expedition Filters",
    changes: [
      "Added a Dark / Light Mode toggle with a soft alabaster-white theme.",
      "Added full localStorage persistence across all inputs (per-rune Sacrifice levels, per-rune Target Level values, Chest Estimator, and Expedition checkboxes).",
      "Moved Target Level above Rolling Simulator.",
      "Added individual checkboxes (plus select-all) to include or exclude expeditions from Total Prisms.",
    ],
  },
  {
    version: "v7.1",
    tag: "Calculator Update",
    title: "Target Level Calculator, Collapsible Boxes & Data Sync",
    changes: [
      "Replaced Rune Chance Calculator with Target Level & Copies calculator supporting current/target inputs and per-category RPS scaling.",
      "Added collapsible arrow toggles to Rolling Simulator, Rune Pool, Rune Sacrifice, Capsule Opening, Passive Prism Income, Expedition Prism Estimation, and Chest Estimator.",
      "Added Blessing Stones to Dojo Expedition and synced all rune/sacrifice values and max-level formulas with game data.",
    ],
  },
  {
    version: "v7.0",
    tag: "Realm 7",
    title: "Realm 7 & Rune System Overhaul",
    changes: [
      "Added Realm 7 runes, packs, max levels, and sacrifice data.",
      "Added rune color styling, luck cap warnings, and updated rolling simulation mechanics.",
    ],
  },
  {
    version: "v1.0 – v6.0",
    tag: "Realms 1–6",
    title: "Core Simulator, Event Packs & Prism Mode",
    changes: [
      "Realms 1 through 6 plus Event packs (Halloween, Thanksgiving, Football, Prism).",
      "Rolling Simulator, Rune Pool ETA & probability tables, and Rune Sacrifice calculator.",
      "Prism Mode with Capsule Opening, Passive Prism Income, Expedition Prism Estimation, and Chest Estimator.",
    ],
  },
];

const DEFAULT_CURRENCY_COLORS = {
  air: "a7d9f6,d0fbff",
  aliencash: "0078f4,0034dc",
  alienxp: "00ff7f,aaff7f",
  ash: "7b97a6,476475",
  authority: "4e40b7,5d4bca",
  bacon: "cb503d,ecae7b",
  blackholes: "2400d5,a020f0",
  blaze: "00acff,006594",
  bones: "f3dfce,c6a78d",
  bread: "ff9f5e,ff5c39",
  bubbles: "96dbff,37b9ff",
  burden: "a8a296,58544e",
  candycorn: "ff5500,fec92b,ff5500",
  cash: "00ff00,00aa00",
  charcoal: "52525b,27272a",
  chariotnoobpower: "ffff00,0189f7",
  chariotstrength: "55557f,ff0000",
  chips: "dfe1e4,929298",
  christmasrunebulk: "ffaa00,ad7300",
  christmasruneluck: "00ff00,00aa00",
  christmasrunespeed: "00ffff,00aaff",
  coin: "ff9000,ff540b",
  colosseumdamage: "ff4242,ff0051",
  colosseumhp: "aaff7f,00ff7f",
  coral: "f75b9f,d34da6",
  darkmagic: "6d17c5,a853ff",
  dojoscrolls: "d5b69b,d67070",
  dojoxpgain: "78c8ff,285adc",
  egg: "ffdfb5,eabc89",
  eyeballs: "31a4e4,2c88bd",
  feathers: "f6b778,ff603d",
  fire: "ff0a37,9c0624",
  footballrunebulk: "ffaa00,ad7300",
  footballruneluck: "00ff00,00aa00",
  gears: "d97706,92400e",
  gem: "ff01ff,ab00be",
  ghost: "37b9ff,96dbff",
  gifts: "ff557f,ffaa00",
  gingerbread: "d97706,b45309",
  glory: "980afb,b104f8",
  goals: "ffffff,b4e5ff",
  hackpoints: "00e320,00620e",
  halloweenrunebulk: "492312,ffaa00",
  halloweenruneluck: "492312,55ff00",
  halloweenrunespeed: "492312,00ffff",
  ice: "dbcfff,a5c8ff",
  itemgeneratoramount: "0000ff@0.000,55007f@0.250,aa5500@0.750,ffffff@1.000",
  jingles: "ffff7f,ffaa00",
  knowledge: "e5a4a3,bf5c66",
  meat: "ff4846,ff2f2b",
  milk: "adcfff,0ec1ff",
  minioncapsuleluck: "00ff00,00aa00",
  minioncapsuleopen: "ffaa00,ad7300",
  momentum: "1fd0fc,0189f7",
  moon: "478793,155261",
  oil: "4b4b4b,7e7e7e",
  onidamage: "ff3c3c,960028",
  oof: "fee226,febd1a",
  oresstats: "aa00ff,7500af",
  pearl: "ffb5ff,f88af8",
  pickaxedamage: "ff0000,aa0000",
  pies: "bf6e46,eba869",
  planets: "d42c55,ffe14d",
  planks: "a75017,6c2503",
  prism: "9beeff,22caf9",
  prismrunebulk: "ffaa00,ad7300",
  prismruneluck: "00ff00,00aa00",
  prismrunespeed: "00ffff,00aaff",
  pumpkin: "f28000,e55605",
  pumpkinxp: "f28000,00aa7f",
  radiance: "fac320,f3e107",
  rebirth: "ff8ca9,e23a84",
  runebulk: "ffaa00,ad7300",
  runeluck: "00ff00,00aa00",
  runespeed: "00ffff,00aaff",
  sakurapetals: "e562e5,992a99",
  sand: "f7c657,db9e34",
  seapoints: "10acf9,cfd48b",
  shoveldamage: "ff0000,aa0000",
  snow: "ffffff,aaffff",
  snowbagcapacity: "bae6fd,38bdf8",
  souls: "245de3,368cff",
  spacepoints: "bf22ff,7016ff",
  spellbulk: "00ff00@0.000,ac7300@0.607,763b00@1.000",
  spellluck: "00ff00@0.000,005500@0.600,004c00@1.000",
  spells: "10d504,16af11",
  spiritorbs: "6ffdc4,00c474",
  spookyoof: "e9f2f9,acdaee",
  starlight: "fb831d,f99e06",
  stars: "ffe70d,ff5000",
  steam: "e2e8f0,94a3b8",
  sweets: "cd7eff,bf5aff",
  sworddamage: "ff0000,aa0000",
  thanksgivingrunebulk: "492312,ffaa00",
  thanksgivingruneluck: "492312,55ff00",
  thanksgivingrunespeed: "492312,00ffff",
  thunder: "ff3830,ff5500",
  tierbulk: "ffaa00,ad7300",
  tierluck: "00ff00,00aa00",
  toriiseals: "f25040,ba2025",
  trashcash: "b178f7,873ce3",
  turkeydamage: "ff0000,aa0000",
  turkeyoof: "bb7949,a96c3d",
  water: "00ffff,00aaff",
  wheat: "dd9248,fbd283",
  wood: "b85637,cf834f",
  yang: "cacaca,ffffff",
  yin: "363636,555555",
};

function normalizeLookupKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function formatRuneCurrencyLabel(curKey) {
  let k = String(curKey || "");
  if (k === "PickaxeDamage") return "Ore Damage";
  if (k === "DojoXPGain") return "Training XP";
  if (k === "T2TrialChest") return "T2 Trial Chest";
  k = k
    .replace(/^PrismRune/, "P.Rune")
    .replace(/^HalloweenRune/, "H.Rune")
    .replace(/^ThanksgivingRune/, "T.Rune")
    .replace(/^ChristmasRune/, "C.Rune");
  k = k
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^Football /, "F. ")
    .replace(/Halloween ([A-Z])/g, "H.$1");
  return k;
}

function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseHexStopsToGradient(stopStr, scale = 1) {
  const parts = String(stopStr || "ffffff").split(",");
  const n = parts.length;
  const stops = parts.map((p, i) => {
    const [hexRaw, atRaw] = p.trim().split("@");
    const hex = hexRaw.replace(/^#/, "");
    const v = parseInt(hex, 16);
    const r = Number.isNaN(v) ? 255 : (v >> 16) & 255;
    const g = Number.isNaN(v) ? 255 : (v >> 8) & 255;
    const b = Number.isNaN(v) ? 255 : v & 255;
    const at = atRaw != null ? Number(atRaw) : n > 1 ? i / (n - 1) : 0;
    return { rgb: [r, g, b], at };
  });
  if (stops.length === 1) stops.push({ rgb: stops[0].rgb, at: 1 });
  const grad =
    "linear-gradient(180deg," +
    stops
      .map(
        (s) =>
          `rgb(${s.rgb.map((c) => Math.round(c * scale)).join(",")}) ${Math.round(s.at * 1000) / 10}%`,
      )
      .join(",") +
    ")";
  const sum = [0, 0, 0];
  stops.forEach((s) => s.rgb.forEach((c, idx) => (sum[idx] += c)));
  const outline = `rgb(${sum.map((c) => Math.round((c / stops.length) * (80 / 255))).join(",")})`;
  return { grad, outline };
}

window.NIRuneSimBridge = {
  formatGameNumber,
  formatShortLog10,
  parseGameNumber,
  formatRuneCurrencyLabel,
  getCurrencyGradient: (k) => {
    const norm = String(k || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const stopStr =
      (typeof DEFAULT_CURRENCY_COLORS !== "undefined" &&
        DEFAULT_CURRENCY_COLORS[norm]) ||
      "ffffff,d1d5db";
    return parseHexStopsToGradient(stopStr, 1).grad;
  },
};

window.formatGameNumber = formatGameNumber;
window.formatShortLog10 = formatShortLog10;
window.parseGameNumber = parseGameNumber;

window.triggerSoftSwap = function (el, cls = "ni-swap-in") {
  if (!el) return;
  el.classList.remove(
    "ni-swap-in",
    "ni-cascade",
    "page-enter",
    "page-enter-left",
    "page-enter-right",
  );
  void el.offsetWidth;
  el.classList.add(cls);
  clearTimeout(el.__niAnimTimer);
  el.__niAnimTimer = setTimeout(() => {
    el.classList.remove(cls);
  }, 550);
};

window.addEventListener("DOMContentLoaded", () => {
  const PANEL_TITLE_ICONS = {
    "rune-selection":
      "data:image/webp;base64,UklGRqQFAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSLgBAAABkLNtm2k778yac2Ibba5UttXaTmm7SocfYDvpbNu22dnGzHxvPDM7qCNiAvBfrIHBj92OcshyxKDALNLzXFVkOWFQ7Ti90PJudZh0WqPzM1qSdHxQFyZVBkwhHX/q+KIl8tIYVNxGL/yl54d2MAlUhlb3afm7nq4PTLQMGGNp+fteOBhGxTEotoriGSqek5CpCMqg1iVaYbg4TkOmgrTCgLe0jCqWs6B1CMx00jG25UqN0Mr76YTxLdcVCdnBL0z6hctDPnmmFf8h5B4lER+FrKFL43k8ZGIqx5UhbSmpJoeUf05J4tkrBCfpktA3CFpIm0L4omLQ0DSe10xQE0oKx50ILvOaksByXpDCafokE4MMFtAmcOwaYXASYd2gDI1E4gnfVwxSKPXaSzTPuyYIGmv4OZrjfuggpcsdoI1l/TKYICjkLaaXKPKZA2NAK0wiXQRHri6gVQSoDF3e0AZZvhsJKMQ1qHOb9ve88GgNaIXYBuX30MpvWMpUA4OEGcw8ev8zcbzeBkojqVYYT7ofHLmgBIxCYpWh42s6iuOjHkCGHDSocYVCrqmCTCEnDcptdk/GAgb/wVZQOCDGAwAAkBQAnQEqMAAwAD4xFIdCoiEKqwAQAYJbADCs1AOj3CMquqdg46QHmA6C3oAfsl1gHoAfsB6a/sU/st+2ntUZoB/AOqJz/fi718yeX5j8ltFDuhON9zziL0gWOPz9M230d/2PcG/kX8//2X5o/FH7FPRL/Ydmlh7dGq4Sowc7yF/cGxS5gamzJ0HTyHxYDr/1PmSo+lY0xv9SVjKXXpLBjJuAJzYe/LdT/n59/wAA/v+6J3+Nnot0T+NqOabY3tDrXttjrksBn3wDaB6TPxkYyI66qP+aR1KubJeYdb+yvPtVEJQtLTB4wxamUFSExDk1Ne7V/bGPvvmnp58fv+RwZLj3WJ/9H9tbJ+IWI0fad6w1vaRRLR95cuMqcumD+Rr09Fz5nYw+P6EdvOIK9NntFdPofbGOLKTPln5xHHHa0XJXccOqgoW5syCB74L70oxHUaPl3DOCZG2ozMZ5gYYcYVw1nBCDeSW/73/gXOSbiOpaGzx49z54/6KbrER9w/nZWYYTONc5uJBC6vOK3Tx0OTHo9j6fvDsC5wmZVX+k6OpptB5L0TYSNrR5gbtOuBKklDLD+jJEDdqiCg9ak9qyp9SwU/H/+oI7jf2c13J5v8OZxkeeS/+asfI4GwWmrGZ/Z5Hj7N2QaJSDvoxsfBp2sCntIZIfYGD72w1mvqniCxu3ncZXo3z6mJ/qgisQWmPY8r7C/iAYuaq4M2bpBMtmlfqB3V/VaWJR1QcfHReao5fePTYYuHnwMR4l3GO9ca4TSq1zIwz2HAOP//UM7mqyuGir1vRRJcbditaf1Cx0HPrxryaxdppdLE9PNOGUGYCK3aSzD8Q+79KsNg5g3jk2hokp+U8d/SAPt8/BdYqTAc81EaH2tP/k2/92mSsRC0Z9Rf39G+k7xW+MAMFkqCMck+4woivX0zKO7r9fIzypyNda43dQoss8jOJU/w3k3xMz5Ww4zw8ErxOh5yMsJAfH15LRmnbpj67XglQcOYOHsKk/6fE3rFrRjqH0y0SKwVhXWEHu2yXG2JYmwt7c71ptbVCJDR+MOMkhxV+ig+kgsmSGs/2IeOjGBi6F7YA3kiC1asi+Z/4gU9kH57XCH1OelUbf1UuVrR53pI8u+8wB0qJr9Zg5H0zSiaOKsQkikd5Ex6RFw36zFiQyIz+YktUC9A+//OpFMKdMX/c7+AXBj5PJ/flvm1b6zjx/+Rm82jCzGuz7LaAH+5oXLaNmywYqC+DaBnVL4Dm4qlKrV/55VpzEXiK1ypXZQ1rdfT5c8Fj4uyPQAAAA",
    "player-stats":
      "data:image/webp;base64,UklGRoYFAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSG0BAAABkGrbtrI3535fWEZxXoCjohgfg1ufEV1Q3Cpmy8ytTPICZZT/iGKG75yzVb/sW9IRMQHyf9swPHXl7af5dQWg6/Mf316ZGmrghdoXK2CuvKgNJHkMuKqZ/8LNVB14LOTKBTUwTRcqSR0GtnWQRmAkwwjpGJSkOEa6FeEWaQZGMsyQPkf4TCrASY4CaTHCImktwhppG/xt0iqc5FghLURYJBUiFEhfYCTDF9JchDnSfShJcZ90OsIZ0sEIB0ldDrZ3kapWzCluK1UkmYVSFLNCDu3vzAlu79oDKZGbUILipiQkuQIFU3FFyC0wp7ihhdQJfiep4rMrRf1TBUkGkTnBMwwKOZWjyHRfmuGopKSQylkwz0gaSBISGbzknsv90qAkQfjF0gPNpeiRYolZlE4jy5VhOi2KI+f2dU7ipHJb93Lt6W1JI00C6oCbA67AZCRJkmMbyLtxLEkkcpDGMx+28fPQT2x/ONMoQf57AQBWUDgg8gMAADAVAJ0BKjAAMAA+MRaJQ6IhIROUACADBLYAWI+L5MiT3BvenJV+enqA7AG2i8xn7OdSDydOsQ9AD9VfTF9ir9svR9uYHg/3te9ntJlEPrP5Z5+b8buC5xr/fPyw/o3OB9RPKV4waLv/aem5/peZ76h9gX+V/03/Z/mpxmf61pKfvYqTvakp7AG7ZEvgCOjj0Kr5N4RRu2WgttxRGfO3Fz7xHWwysCSkiQGquh/t/KNt5MAA/v/+tdD0J2HL8doa/ZX1JFiuQ7GNExx59TpWvi6M+KFlilM0HHmP/7D/iK74el/xRadehB5k1LqpIdQRirO9hRFPugoAJwAJPkSs0HDvvZdbLwKv/HFf74Agu+adUfF/+PPeOOydRYU3yEkZkRKt7z/+BJZ7jL0VDBdVzP5bu0MYpQb6JTdWnE2zVlVbj/WkTRIPxqbIMnsp3So9FxluYTcALypD0jKTLf1B9NceeWtyR/0StPD8nDf/o37CLjxyUwN1E5FSspQP+cRoD1p2KsGO+VS1wf6Rcs/90lEwCrs/PinocbS4xKUkxTG4qw6P3UFtVjf2/EEn7yhkMk1PZFAcRB8cAvI7BTJKfzuBjxfJvfFS/S/MHM/eTdXZuO10mCJaoX9QQ+Nr3PkBY/PIY2QJ3iGxNf/Q6dc659JP/If+XILvVvKvtuX3e710Mj36RzKGIrNNTXAfjpm76M7/9kYZxJN+vNBR82ckpicJa/4JkBdhaFqOyV/NaY/5mftfNcfn91ftAZuweXufNTbeOyXDq7zfZKb17NVBHINFwQcpGW1yBBhO+C9p0u2dwdGXaCNJY9pQA6GZ43fm89X63mucBafLRi0uO9oLYIzULftRalqfr2mSuN0LO4CETiJu8Mw/dr58fN7aA9R5/kb2XpeIevI61DwDRYCfR/YpmBSr//y37qT4dpBNS4740NojlMyMuc9/t1VBNwxlqk5ktPAP0ndIP+uvDZm3C7ymOfaNq8QgCkd8ecrJg8S3mjDzj/yQNSO8JqMH6XYXH6UfYe7U71WNsh+9cN7wlR8/ROSu237lfjQrMIsLeJeP4z65F7AtPCxwt/cERG540PiRTLz5Zt5qdj9olK2k1lW7/v5vSs1JcLtXFsQ1h5MjRw0gj9v7QusoEGe2GCsTdaPtBvMD8eJtn5cVIIF9JF+/ewos25jSa0ww9Vrn0CUEpzc5wXfRYCXhf47fGY7lZVaMPj+DXjluoKL9nFKh9C+wTfJdHcq8HAzf+H94rbT5uxeHt7JYExQSR0WTkuKbFtLp8e92LQsVapM4OjJxbn2AXE86d1t9tqb7Xgdp5JiEGz5AkTRrZmexPOmSJuWRgAAA",
    "rune-target":
      "data:image/webp;base64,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",
    "rolling-sim":
      "data:image/webp;base64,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",
    "rune-pool":
      "data:image/webp;base64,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",
    "rune-sacrifice":
      "data:image/webp;base64,UklGRgYFAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSK4BAAABkLNtm2k738ysg9g2K+sPpDI7205l27Zt207ac7rYtjX43nhmojoiJoD+fyWNePt5dSrJ30VRXYBxMAfJ3yShaaxhcCEXyd9lHgygcSEXyd9k43cwOJtFyt9B0ilYANDYTUrEE5R6A+47aMykJF4iy34G/wAarUnFkkRNYPFjdm/KChlHUKXqS2B+AoujpGIIRQscGL9q0IKSCAmNhGP8suMbWROhRCBFDaAZngadKLiUhR6zg6/jq9sypmWRIoSibTAIvJVUAEWNYBCSrfuMDqT8ZOpFtkEAOPcop/CjFrAIbtCX/MUZjmA5Q/lV1ohqa/sNhI1hMcRvX6w9ftfAMRhX/d4i8hs/jsV+iO6nY330ew6OwbjnlwkXw+G03zK2MSwm+zUHx2DU8ct+m104x1fS/Wg0TDiDYeQvCrxwHIrdy4LCT1EP6FAaAyjxI0X7ocMYnJZKBBAyz0WYEAZ3iwlJISWVvAzNXhoPKpGksIqKngYM/wpbRmZFUhRaUjJBA87yd+wcwHOzk6LwkqjS8mf4xVfraxNJiikUUcmumy6+BT7d3N23PJES9J8LVlA4IDIDAAAwEQCdASowADAAPjEUiEKiISEVXVaoIAMEtgBi+0A4uDZvvNkkfLL+F/IrdMf7x1APMB+wHmAdYB+rnWYegB5Xf7K/BF+v3/Q/wHs70vz8HwGmXG4IM4VcjMPHp9RejMvPrN0QG34S4vKG8tnOp4lFAuvsWFm4lQ9SnnsinTUgCy+EooFQTocFq83k/D7DqkebkAD+//7om8+c9tsbV69LCxi7vcicYSuiPhvnwg69Rc/H3C+D2OfWeRLfv+qMUmH/8pgZ2xOVhIWCY6DU884PC9N+/7G+r8h2oD1Gd9E69l36FYtZVI4WDJZSeWp+cn9j7yBbGMWLhyPYT+IxYrbGHS4PNE6J7f+w4yKPa+JiaG165U2jA+f8m/hWvm/CoeCTcL8FjqKrvZeEkqNucr/P+1PxOT1G1XS1K3fGZGEV8Qu52Az79SFpm2x4pPVtLDF/ipTd58COt6fpYhu0vmWf/rl4OLDjmRCDh/5bwrBZ1T1Ot8bbil5H6HmL66vUFN9IV5buAxbaBn9r1cAb42J8SAc/UecvYBMlR5VEDbAqQ2awGg7Tf+dSdowOeXPje9mDKxclN17y2hZ/5EGx73+Kt59acxMw6rgu+qsWSWAMXzIqf+Wj5s27b28Gzbq4nFAUWWYKpPYvpMK3u/dOe0s2OaBcgi1AdpyN++rZDJjjbDNgW9ujv6n3DvUzf2MWjVdOOVyi2DG4DuxGokraVYX6jg/cuLlQDV3sXjqLfg7lvLa6+sacsvE5bxlKNBEpAdOG0xOiikAS2UlMSuSA7F4GJsK/F+Yoh1b5ykp9dDGGS/d6DvJ9pje9lSLctD7svT3Xkqe6NYoAoSgPQcvVyGEw6mhMPOPjjVVMRlQJynehIGIEo33BNGjygw2HJsWn5b9GC5b7laA4FizcdLq/ebA+bUj0y+IhrnPu0v/XwiqnAjrrxcS/4wh803/mYFvP+01DAXGWb//xFLjMXjP/+UJx8OYQBq/EDPPIxpN43w/eswccOshKs5qj5q9nBu60FMHdbjjHGY1iREwm1MI90U7HdKy3ZnS9b1SBkBObhtMOEtLDoC0dDi1WEIKz3kkGlZEAAA==",
    "prism-income":
      "data:image/webp;base64,UklGRn4FAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSMgBAAABoENru2k7e9daO7ZtJ51tW5VtO6lc2enS2ratzrZtLbzB3mcjP9qImAD8v0xXosnw5YfuG/353cvH925cvHDq8O4NlZAmEiGyLj1w4yOjfNIAXhQKC0jSGWMdSfen/VPzR3eocEpU+v5DW8corWN/qHDYT8OojXudU4oQCl1oGL3mLHipCZnpjrMxOPc2v5ApKcygYZyaC6FSkaLUF+ticfZTcSFTUNhMw3g1V0AFKbSkYczOfisvZFC6a87GRc01UAEYT834rakslF+Rt9YlwHAHArbTMomWdeD/wblEGO4P2E6TCFq29RuXnCt+1QwT65fhLm1CnB/WUyeEAaMT4wKq0yWEAZme0SbB8aufwk6aJBh29fMwhToBmrPhr1CPNj7D49LzE8j2ztm4rHtRBNIPCmOpY3KaraAQrLCaOh7NGfCQopCZLtHGYbgXnkgFChU/WReddY/zCYnUPXSljsxaNoRCWA8LqCOy5BAohBZKHqGJxPBTJ3iIUIoCT52JQPN+NXiIVKGRozVaa2OdC9A8VxQeIvYwXjPYWWOsNdycCQqRS5So0WnU7JVHrrz4Tv95gESMAv4qV8XGvaeu2Ht1EqTE/0xWUDggkAMAANASAJ0BKjAAMAA+MRaJQyIhIRHG/CADBLYATpl7Mq8Sjqt2n/G7MMOQ/8b51fUB4ju4A/YrfAP6T/ZusW9ADysP2U+EH9y/SYzQD+O6MEfrxJjmYh3J6Z5npL/r+4V+s3+39ZnoM21AZAJ8b9CAeVPSnjcqmMgjX6GWzLXG7n0J2vIuK1bO6Y2myV0n2PxgMguS6WzHr/O2cV5naIH8AAD+/610Kh+9GoganeLw5kr/jv/Pn1j+vXqQFNGGta0lmZHvRdDxf7oJ/UNHvdmlv8mtB/eAGObkTUNkjDAaaTWB878r/jfIZjh/3/u1wdoOSbAKxf3qXFOXqDYt/oO02h1qwPnfhu3CLV1J1vvBcFcfBoYwiXznFSyx7uP/hlsEH3SmaJmZnpgQuZGrzy6tsRGO/mcqd6dZAAW/n4OwcbPTFeBRHRzR0JNwmZ/idyLE30sF2ze5s2VR9Fr/nMftjRxu1MUprp5z8WUbrdpxodoqb5J+QSVQ2fDFo/sC3lpB1B49+Ecb0mU96qXZUK+sJrb6YGTal4qxRvXwhaPwypRb7bjLVM+I+7D98NaY7eFl23i1CedS6r/QtJl04C9DNanqM5m7sHF8JWGmJoaBNcb2gN/Sw9/mdzPM3/glRH4v79+V/+xY2gqnyiYFueAKqqHjsH+NGvGK3Xo0p/+h1PGB/GgEcU4SdlTZ/R6tu7lxp38xX1lk3rfxqnD/k1SF4DgXg48S3nVo9r9wSiautvVv4g+tkqNw/PrJQFZe9GLw/z/9W6nEXFCd7+7eoGin//2xhc6kBq8bX7eHcQxMeAwsqhmIfnpwkIfT9zyHkzwuIpgxOXP6kP7YgDiszMauUVnDUUu23pUitS+Y4u+Iz+yPSZyp0ZDiobhxS+mpOSf/sdBV3C6pMFDyl2z2jZjt/y3/A1nztE0Iq2YQhW7+hfkZJp/+XUsGsjOilvIDVrufiKs7XcQ8xPPsHonjzCZzriNiUlP9K4yrgP4lVC0ydzAOCyv+YvcsUWWDv5ekLKCRcn4mOnMniJbPpIEieY6ly5Nsfs+DFO8O/pRb+p75cSqNXPBlyALZarj7t2IlY3rB1VuejHwXWENLukdBIWG9dZyKxkoLHjO6N4DaXXOI2hzjW7PbCjCLeNJHPmmg4yDlH/ml1UrlDOmxBkrN+B8iqkJtTByC/SmOtm/q+EeFtPw9/iZNq++e7pcrqmq8KAAAAA==",
    "capsule-opening":
      "data:image/webp;base64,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",
    "chest-estimator":
      "data:image/webp;base64,UklGRhQGAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSJwBAAABkAPZtmlb6+Dbtm3/3EZm24hsG5ER2bZt27b9/91rrRncfU+9t6MXRsQEUAq178dlypUjTaTsTWaeev0v9unUnPoBeV6kgKh0n1UXXnz+8HD/lDZdhk9avHbX2SuvEfFyJyI/QkDlt8WQlMqigAorsDMX+QkCav8TMCyqKmzYxDOLIqIY3C5Ivo3qAAbJHsO1TIEt4yMwHIxhAdkHgeGiyr8KtrMqToCx0PYT6obqYxvcZZu4A9tPqGNP3GHbVYgrX217wW4onthWu3PfNssVwXXbKHcO2bpA3GBstLWCOqLzbNVE3BB0tqW5DXGBcSy9jao8EnHAYBDZU9FkGCc6eLbQH+cEoyUloO5OKGpHaO0EUDFBQHUgyaf6J1+EqqrJo8LmPx6l8mwe5fyDmBFNEmVjBPHvG5BvI58GMwCIYdFEKmwY1n8Pdk5tl488SuxRhYGrbv5FvLCoMCusH86tGFq/WEhE5FNUn4ioUJNx2x7FkPDH3W1T21TJQlY/DD2K7ochxaer0mvlja831g5rWjQVxXthGPgepWADVlA4IFIEAABQGACdASowADAAPjEYiUMiIaEVWqwAIAMEtgBOmXYkB69dt/3O/u2W78gf3v7gO0t4iv9O/MDtAeYD+M/zf/R/27sAegB+kfWMegB+yXpR/tF8HP6zfsz8Av8r/tOaAfyXqieD/hd8RexuVKe9cKuwB+O/A2Y9/yH5JeWpqiKm0dHoc/5fmG+kPUl/qH+04FVP3yxHLLiG8ptbbgAEkqU5GE44wc9TtYu6n3ksvNPF0MyrhI7j5GM1Kz7WunvqUNSfGzot8AE3//7wAAD+/610M1IJcBOsUb0MLGTfCtcrdBSbmJOz7zKJH/4uOPkJQO0BP3zDDU913J+i6AyvCdnD2cPhHy61tv4XlaVRXACPO/xHx/THNx8c059fqxJlMkjTXVVn1cvMK/SnQv+6i8KKWeHcPOq4LWTN3lJbCYLO4LOVs5fGglIDve86lT5BvxcoFUYUc7PM/EJsQwtih8guT9PwznZjPPJB4M4UUc71u2OZUcF2v6VKXVsmYZNauU8LV/5AJp7kY12UYTOFCeXp+JKxN9iQpY9WaaoDkPPUNlo3VPlM7nOLRX+j/8nduX+OVVsaUKNhZfk+xe0Nnvtb0ihqzbrG8Nf4PsojGG2WNVN/8nKQ4JtDeRoCZOtnPg1lxGZIaTdjDeQPJC//kdUGjDMDL8VI1/rwz/b41l/z73gyaydmf1JjqVt8rKJ9ShTw55u0EcpTnJvy0Y1dHApyOTODvqlf/47/SEps0u5XkM/qYzuxLqeqAU9rFpk49ZC+X6n0tMoD2VSzVDgijq+58lq7rybdNRwP0k/FYiK1rPLhaIF/nShfKWXao8AVxZKLbojxKlebrwqx3T5/kIvcr0YFf3SzeIO0Rb071jM8yYPS6zGePlGdKgGKR2dXJ4SYIpd+7h7u57FGtoKH5xf8vY/QHX+LWPqDGS3jROQHr2DIpy72w5Du+IjermwM1K8R8+WU7A/9Itj6fXRlGXrlSXsSVgqrQkn1UKTqcBCrL5o9RsnJ8Z7B8or1wL+HFOZpaYXVRpZnGI0fR/Wz9jx+/tkmI4miOUi9DHEvfxTPTTJa5twNkfVsE6vEjY+HXoOrbhTkib9bwTlKWv727hnPDORmw3A+Hc+r1ZdMES+pgPuZnnrDMQ8MAn5oKaaOjEqLVV6E43TEdWUV+rtWZCai9GFhgdYWcxsWBlxljCZJzURc9V156JIhCBl9JBWdeHRzlD6EvlBTPbTha1aIZEaHBeHxkQfR+1VWKXvZ14j8Q0mWFNbs+XsefB4HuldGGvX37Zw85PqVZkfSRVANwwAiSGMeVSRwtTvq3Xs7jQXJgKzKjK/vyPaOlCy+mv2lxOgDjT/xozJKwQ2vIwdczBX0CbSOLRW4kW+tmsTmHKZ1lcpbv3xtY6MXGM7gvPjhvyVO5R1IH/6RKPfYjOI1zuyvHD/qIgGBZEv/j3vwwUeuWum9GYHt192pAvt+KMXwmbAAAA==",
    "passive-prism":
      "data:image/webp;base64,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",
    "expedition-prism":
      "data:image/webp;base64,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",
  };
  document.querySelectorAll("img[data-title-icon]").forEach((img) => {
    const uri = PANEL_TITLE_ICONS[img.getAttribute("data-title-icon")];
    if (uri) img.src = uri;
  });

  // =====================================================================
  // 14. BOX SIZE SCALER (10% - 200%, FLOW-SAFE ZOOM + PERSISTENCE)
  // =====================================================================
  function initBoxSizeScaler() {
    const STORAGE_KEY = "noob_rune_sim_box_sizes";
    const BOX_DEFS = [
      {
        id: "rune-selection",
        label: "Rune Selection",
        selector: '[data-collapsible-panel="rune-selection"]',
      },
      {
        id: "player-stats",
        label: "Player Stats",
        selector: '[data-box-size-id="player-stats"]',
      },
      {
        id: "target-level",
        label: "Rune Target Level",
        selector: '[data-collapsible-panel="target-level"]',
      },
      {
        id: "rolling-simulator",
        label: "Rolling Simulator",
        selector: '[data-collapsible-panel="rolling-simulator"]',
      },
      {
        id: "rune-pool",
        label: "Rune Pool",
        selector: '[data-collapsible-panel="rune-pool"]',
      },
      {
        id: "rune-sacrifice",
        label: "Rune Sacrifice",
        selector: '[data-collapsible-panel="rune-sacrifice"]',
      },
      {
        id: "prism-income",
        label: "Prism Income (Prism)",
        selector: '[data-box-size-id="prism-income"]',
      },
      {
        id: "capsule-opening",
        label: "Capsule Opening (Prism)",
        selector: '[data-collapsible-panel="capsule-opening"]',
      },
      {
        id: "chest-estimator",
        label: "Chest Estimator (Prism)",
        selector: '[data-collapsible-panel="chest-estimator"]',
      },
      {
        id: "passive-prism-income",
        label: "Passive Prism Income (Prism)",
        selector: '[data-collapsible-panel="passive-prism-income"]',
      },
      {
        id: "expedition-prism-estimation",
        label: "Expedition Prism Estimation (Prism)",
        selector: '[data-collapsible-panel="expedition-prism-estimation"]',
      },
      {
        id: "other-tier",
        label: "Tier Boosts (Other)",
        selector: '[data-box-size-id="other-tier"]',
      },
      {
        id: "other-factory",
        label: "Factory Calculator (Other)",
        selector: '[data-box-size-id="other-factory"]',
      },
      {
        id: "other-yinyang",
        label: "Yin / Yang Ascension (Other)",
        selector: '[data-box-size-id="other-yinyang"]',
      },
      {
        id: "other-mastery",
        label: "Mastery (Other)",
        selector: '[data-box-size-id="other-mastery"]',
      },
    ];

    let savedSizes = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) savedSizes = JSON.parse(raw) || {};
    } catch (e) {}

    const saveSizes = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSizes));
      } catch (e) {}
    };

    const applyBoxSize = (def, pct) => {
      const clamped = Math.min(200, Math.max(10, parseInt(pct, 10) || 100));
      const el = document.querySelector(def.selector);
      if (el) {
        el.style.zoom = clamped === 100 ? "" : String(clamped / 100);
        if (clamped > 100) {
          el.setAttribute("data-box-zoomed", "true");
        } else {
          el.removeAttribute("data-box-zoomed");
        }
      }
      savedSizes[def.id] = clamped;
    };

    // Apply all saved sizes on load
    BOX_DEFS.forEach((def) => {
      if (savedSizes[def.id] != null) {
        applyBoxSize(def, savedSizes[def.id]);
      }
    });

    // Create single shared floating slider popover (fixed on body so box zoom never distorts it)
    const popover = document.createElement("div");
    popover.id = "boxSizePopover";
    popover.className = "box-size-popover hidden";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "Resize box");
    popover.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span id="boxSizePopoverTitle" class="text-[11px] font-semibold text-[#e5e7eb] truncate"></span>
        <div class="flex items-center gap-1.5 shrink-0">
          <span id="boxSizePopoverVal" class="text-[11px] font-mono font-semibold text-amber-400 w-9 text-right tabular-nums">100%</span>
          <button id="boxSizePopoverReset" type="button" class="px-1.5 py-0.5 rounded text-[10px] font-mono btn-secondary cursor-pointer" title="Reset to 100%">100%</button>
        </div>
      </div>
      <input
        id="boxSizePopoverSlider"
        type="range"
        min="10"
        max="200"
        step="5"
        value="100"
        class="w-full accent-amber-500 cursor-pointer"
      />
    `;
    document.body.appendChild(popover);

    const popTitle = popover.querySelector("#boxSizePopoverTitle");
    const popVal = popover.querySelector("#boxSizePopoverVal");
    const popReset = popover.querySelector("#boxSizePopoverReset");
    const popSlider = popover.querySelector("#boxSizePopoverSlider");

    let activeDef = null;
    let activeBtn = null;
    const btnById = new Map();

    const syncBtnIndicator = (id) => {
      const btn = btnById.get(id);
      if (!btn) return;
      const pct = savedSizes[id] != null ? savedSizes[id] : 100;
      btn.classList.toggle("is-scaled", pct !== 100);
      btn.title = `Resize (${pct}%)`;
    };

    const closePopover = () => {
      popover.classList.add("hidden");
      if (activeBtn) activeBtn.classList.remove("is-open");
      activeDef = null;
      activeBtn = null;
    };

    const positionPopoverAbove = (btn) => {
      const rect = btn.getBoundingClientRect();
      const pw = popover.offsetWidth || 220;
      const ph = popover.offsetHeight || 74;
      let left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(8, Math.min(window.innerWidth - pw - 8, left));
      let top = rect.top - ph - 8;
      if (top < 8) {
        top = Math.min(window.innerHeight - ph - 8, rect.bottom + 8);
      }
      popover.style.left = `${Math.round(left)}px`;
      popover.style.top = `${Math.round(top)}px`;
    };

    const openPopoverFor = (def, btn) => {
      if (
        activeDef &&
        activeDef.id === def.id &&
        !popover.classList.contains("hidden")
      ) {
        closePopover();
        return;
      }
      if (activeBtn) activeBtn.classList.remove("is-open");
      activeDef = def;
      activeBtn = btn;
      btn.classList.add("is-open");

      const pct = savedSizes[def.id] != null ? savedSizes[def.id] : 100;
      if (popTitle)
        popTitle.textContent = def.label.replace(/\s*\((?:Prism|Other)\)$/, "");
      if (popVal) popVal.textContent = `${pct}%`;
      if (popSlider) popSlider.value = String(pct);

      popover.classList.remove("hidden");
      positionPopoverAbove(btn);
    };

    if (popSlider) {
      popSlider.addEventListener("input", () => {
        if (!activeDef) return;
        const pct = parseInt(popSlider.value, 10) || 100;
        applyBoxSize(activeDef, pct);
        if (popVal) popVal.textContent = `${pct}%`;
        syncBtnIndicator(activeDef.id);
        saveSizes();
      });
    }

    if (popReset) {
      popReset.addEventListener("click", () => {
        if (!activeDef) return;
        applyBoxSize(activeDef, 100);
        if (popSlider) popSlider.value = "100";
        if (popVal) popVal.textContent = "100%";
        syncBtnIndicator(activeDef.id);
        saveSizes();
      });
    }

    // Inject a compact size icon button into each box's header bar
    BOX_DEFS.forEach((def) => {
      const panel = document.querySelector(def.selector);
      if (!panel) return;
      const header = panel.firstElementChild;
      if (!header) return;

      const sizeBtn = document.createElement("button");
      sizeBtn.type = "button";
      sizeBtn.className = "panel-size-btn";
      sizeBtn.setAttribute("aria-label", `Resize ${def.label}`);
      sizeBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';

      sizeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openPopoverFor(def, sizeBtn);
      });

      const collapseBtn = header.querySelector(".panel-collapse-btn");
      if (collapseBtn && collapseBtn.parentElement) {
        collapseBtn.parentElement.insertBefore(sizeBtn, collapseBtn);
      } else if (header.classList.contains("justify-center")) {
        header.style.position = "relative";
        sizeBtn.style.position = "absolute";
        sizeBtn.style.right = "0";
        sizeBtn.style.top = "50%";
        sizeBtn.style.transform = "translateY(-50%)";
        header.appendChild(sizeBtn);
      } else {
        header.appendChild(sizeBtn);
      }

      btnById.set(def.id, sizeBtn);
      syncBtnIndicator(def.id);
    });

    document.addEventListener("click", (e) => {
      if (popover.classList.contains("hidden")) return;
      if (popover.contains(e.target)) return;
      if (e.target.closest && e.target.closest(".panel-size-btn")) return;
      closePopover();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !popover.classList.contains("hidden")) {
        closePopover();
      }
    });

    window.addEventListener("resize", () => {
      if (!popover.classList.contains("hidden") && activeBtn) {
        positionPopoverAbove(activeBtn);
      }
    });
  }

  // =====================================================================
  // 13. VERSION HISTORY MODAL
  // =====================================================================
  function initVersionLabel() {
    const footerLabel = document.getElementById("footerVersionLabel");
    const modal = document.getElementById("versionHistoryModal");
    const backdrop = document.getElementById("versionHistoryBackdrop");
    const closeBtn = document.getElementById("btnCloseVersionHistory");
    const bodyEl = document.getElementById("versionHistoryBody");
    const countEl = document.getElementById("versionHistoryCount");
    const latest = VERSION_HISTORY[0];

    if (latest && footerLabel) {
      footerLabel.textContent = latest.version;
    }
    if (!footerLabel || !modal || !bodyEl) return;

    function renderVersionHistory() {
      if (countEl) {
        countEl.textContent = `${VERSION_HISTORY.length} releases`;
      }
      bodyEl.innerHTML = VERSION_HISTORY.map((entry, idx) => {
        const isCurrent = idx === 0 || entry.tag === "Current";
        const tagBadge = entry.tag
          ? `<span class="text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              isCurrent
                ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                : "bg-[#101114] text-[#9ca3af] border-[#282b33]"
            }">${escapeHtmlText(entry.tag)}</span>`
          : "";
        const items = (entry.changes || [])
          .map(
            (c) =>
              `<li class="text-xs text-[#d1d5db] leading-snug">${escapeHtmlText(c)}</li>`,
          )
          .join("");
        return `
          <div class="rounded-md bg-[#101114] border border-[#282b33] p-2.5 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-mono font-semibold text-[#f3f4f6]">${escapeHtmlText(entry.version)}</span>
              ${tagBadge}
            </div>
            <ul class="list-disc pl-4 space-y-0.5">${items}</ul>
          </div>
        `;
      }).join("");
    }

    function openVersionModal() {
      renderVersionHistory();
      modal.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    }

    function closeVersionModal() {
      modal.classList.add("hidden");
      document.body.style.overflow = "";
    }

    footerLabel.addEventListener("click", openVersionModal);
    if (closeBtn) closeBtn.addEventListener("click", closeVersionModal);
    if (backdrop) backdrop.addEventListener("click", closeVersionModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeVersionModal();
      }
    });
  }

  // =====================================================================
  // 11. COLLAPSIBLE PANELS (ARROW TOGGLE + LOCALSTORAGE PERSISTENCE)
  // =====================================================================
  // =====================================================================
  // 11B. PANEL HELP (?) GUIDES MODAL
  // =====================================================================
  const PANEL_HELP_GUIDES = {
    "player-stats": {
      title: "Player Stats — Friend Boost (FB)",
      steps: [
        {
          text: "Enter your current in-game <strong>Normal Rune Bulk</strong> and <strong>Rune Speed</strong>, then slide <strong>Current Friend Boost</strong> to match your current in-game Friend Boost %.",
          img: "https://images4.imgbox.com/0e/3d/HakbmFPN_o.png",
          alt: "Player Stats with Bulk, Speed, and Current Friend Boost slider set",
        },
        {
          text: "Click <strong>Set</strong> to lock your current Bulk and Friend Boost as your baseline (it will show <strong>Set ✓</strong> along with your Raw RPS and FB Boosted RPS).",
          img: "https://images4.imgbox.com/5b/79/Wrohs8fe_o.png",
          alt: "Friend Boost baseline locked with Set checkmark",
        },
        {
          text: "Slide <strong>Current Friend Boost</strong> to any other percentage (for example, <strong>25%</strong>) to see your <strong>FB Boosted RPS</strong> rescale automatically.",
          img: "https://images4.imgbox.com/62/e8/3OMQYIPn_o.png",
          alt: "Friend Boost slider moved to 25% showing updated FB Boosted RPS",
        },
      ],
    },
    "target-level": {
      title: "Rune Target Level — Level & Copies Modes",
      steps: [
        {
          text: "Pick a rune and stay on <strong>Level</strong> mode to enter your <strong>Current Level</strong> and <strong>Target Level</strong> (or press <strong>MAX</strong> to fill the cap).",
          img: "https://images4.imgbox.com/34/eb/7qgl7KsK_o.png",
          alt: "Rune Target Level panel in Level mode",
        },
        {
          text: "Switch to <strong>Copies</strong> mode to calculate directly by copy counts instead of levels (supports shorthand like <code>10K</code>, <code>500M</code>, or <code>2.5Qd</code>).",
          img: "https://images4.imgbox.com/6e/af/9GTJrgo3_o.png",
          alt: "Rune Target Level panel in Copies mode",
        },
        {
          text: "Tick <strong>View Rune</strong> to preview the rune card on the right with its stats at your target level and the <strong>0 / next-level copies</strong> bar.",
          img: "https://images4.imgbox.com/23/66/nPvpQedN_o.png",
          alt: "Rune Target Level panel with View Rune enabled showing Rookie stats and copies bar",
        },
      ],
    },
    "chest-estimator": {
      title: "Chest Estimator",
      steps: [
        {
          text: "Enter how many of each chest type you plan to open, tick <strong>Claimed in Weekend boost</strong> if opening during a weekend event, and press <strong>Open</strong>.",
          img: "https://images4.imgbox.com/85/af/oWxBHPRk_o.png",
          alt: "Chest Estimator inputs with Weekend Boost checked",
        },
        {
          text: "Check the <strong>Reward / Expected Total</strong> breakdown below to see your expected Prisms, Enchant Shards, Dice, and other drops across all entered chests.",
          img: "https://images4.imgbox.com/b6/1c/wKfadNml_o.png",
          alt: "Chest Estimator expected rewards breakdown",
        },
      ],
    },
    "rune-sacrifice": {
      title: "Rune Sacrifice",
      steps: [
        {
          text: "Click the <strong>Sacrifice Rune</strong> selector to choose your rune, enter your <strong>Current Level</strong> and <strong>Wanted Level</strong>, and read the estimated farming time and copies needed below.",
          img: "https://images4.imgbox.com/79/72/fR30qMYy_o.png",
          alt: "Rune Sacrifice panel with rune selector, levels, and ETA output",
        },
      ],
    },
    "passive-prism-income": {
      title: "Passive Prism Income",
      steps: [
        {
          text: "Enter your farming <strong>Time Duration</strong> (or click a preset), optionally tick <strong>Include Weekend Boost</strong> and set your <strong>Weekend Boost Time</strong> (up to 52h), and read your total <strong>Prism Generated</strong> below.",
          img: "https://images4.imgbox.com/96/dd/kn2hI4YF_o.png",
          alt: "Passive Prism Income panel with Time Duration, Weekend Boost, and generated Prism output",
        },
      ],
    },
  };

  function openPanelHelpModal(key) {
    const guide = PANEL_HELP_GUIDES[key];
    const modal = document.getElementById("panelHelpModal");
    const titleEl = document.getElementById("panelHelpTitle");
    const bodyEl = document.getElementById("panelHelpBody");
    if (!guide || !modal || !bodyEl) return;

    if (titleEl) titleEl.textContent = guide.title;
    const stepsHtml = guide.steps
      .map(
        (step, idx) => `
          <li class="help-step-item">
            <div class="help-step-header">
              <span class="help-step-num">${idx + 1}</span>
              <span class="help-step-text">${step.text}</span>
            </div>
            ${
              step.img
                ? `<div class="help-step-img-wrap"><img class="help-step-img" src="${step.img}" alt="${step.alt || ""}" loading="lazy" /></div>`
                : ""
            }
          </li>
        `,
      )
      .join("");
    bodyEl.innerHTML = `<ol class="help-steps-list">${stepsHtml}</ol>`;
    modal.classList.remove("hidden");
  }

  function initPanelHelpModal() {
    const modal = document.getElementById("panelHelpModal");
    const backdrop = document.getElementById("panelHelpBackdrop");
    const btnClose = document.getElementById("btnClosePanelHelp");
    const close = () => {
      if (modal) modal.classList.add("hidden");
    };
    if (btnClose) btnClose.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        close();
      }
    });
  }
  initPanelHelpModal();

  function initCollapsiblePanels() {
    const STORAGE_KEY = "noob_rune_sim_collapsed_panels";
    let savedState = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) savedState = JSON.parse(raw) || {};
    } catch (e) {}

    const saveCollapsedState = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
      } catch (e) {}
    };

    document.querySelectorAll("[data-collapsible-panel]").forEach((section) => {
      const key = section.getAttribute("data-collapsible-panel");
      const header = section.firstElementChild;
      if (!key || !header) return;

      // Wrap non-header children into a lightweight CSS Grid container for smooth animated collapse
      if (!section.querySelector(":scope > .panel-body-wrap")) {
        const bodyWrap = document.createElement("div");
        bodyWrap.className = "panel-body-wrap";
        const bodyInner = document.createElement("div");
        bodyInner.className = "panel-body-inner";
        const spaceClasses = [...section.classList].filter((c) =>
          /^space-y-/.test(c),
        );
        if (spaceClasses.length) {
          bodyWrap.classList.add("panel-body-spaced");
          spaceClasses.forEach((c) => {
            section.classList.remove(c);
            bodyInner.classList.add(c);
          });
        }
        while (header.nextSibling) {
          bodyInner.appendChild(header.nextSibling);
        }
        bodyWrap.appendChild(bodyInner);
        section.appendChild(bodyWrap);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "panel-collapse-btn";
      btn.innerHTML =
        '<svg class="panel-collapse-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5L10 7.5L15 12.5"/></svg>';

      // Place toggle cleanly on the right side of the header alongside any existing right-side controls
      const rightGroup = document.createElement("div");
      rightGroup.className = "flex items-center justify-center gap-2 shrink-0";
      let helpBtn = null;
      if (PANEL_HELP_GUIDES[key]) {
        helpBtn = document.createElement("button");
        helpBtn.type = "button";
        helpBtn.className = "panel-help-btn";
        helpBtn.title = `How to use ${PANEL_HELP_GUIDES[key].title}`;
        helpBtn.setAttribute(
          "aria-label",
          `How to use ${PANEL_HELP_GUIDES[key].title}`,
        );
        helpBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
        helpBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openPanelHelpModal(key);
        });
      }

      if (header.children.length >= 2) {
        const lastChild = header.lastElementChild;
        header.replaceChild(rightGroup, lastChild);
        rightGroup.appendChild(lastChild);
        if (helpBtn) rightGroup.appendChild(helpBtn);
        rightGroup.appendChild(btn);
      } else {
        if (helpBtn) rightGroup.appendChild(helpBtn);
        rightGroup.appendChild(btn);
        header.appendChild(rightGroup);
      }

      const applyCollapsed = (collapsed) => {
        section.classList.toggle("panel-collapsed", collapsed);
        btn.setAttribute("aria-expanded", String(!collapsed));
        btn.title = collapsed ? "Expand section" : "Collapse section";
        btn.setAttribute(
          "aria-label",
          collapsed ? "Expand section" : "Collapse section",
        );
      };

      applyCollapsed(Boolean(savedState[key]));

      const toggle = () => {
        const next = !section.classList.contains("panel-collapsed");
        applyCollapsed(next);
        savedState[key] = next;
        saveCollapsedState();
      };

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggle();
      });

      header.addEventListener("click", (e) => {
        if (e.target.closest("button, input, select, a, label")) return;
        toggle();
      });
    });
  }

  initCollapsiblePanels();

  // =====================================================================
  // 12. DARK / LIGHT THEME TOGGLE (PERSISTED IN LOCALSTORAGE)
  // =====================================================================
  function initThemeToggle() {
    const THEME_KEY = "noob_rune_sim_theme";
    const btn = document.getElementById("btnToggleTheme");
    const sunIcon = document.getElementById("themeIconSun");
    const moonIcon = document.getElementById("themeIconMoon");

    const applyTheme = (mode) => {
      const isLight = mode === "light";
      document.documentElement.classList.toggle("light", isLight);
      document.documentElement.classList.toggle("dark", !isLight);
      if (sunIcon) sunIcon.classList.toggle("hidden", isLight);
      if (moonIcon) moonIcon.classList.toggle("hidden", !isLight);
      if (btn) {
        btn.title = isLight ? "Switch to Dark Mode" : "Switch to Light Mode";
        btn.setAttribute(
          "aria-label",
          isLight ? "Switch to Dark Mode" : "Switch to Light Mode",
        );
      }
    };

    let savedTheme = "dark";
    try {
      if (localStorage.getItem(THEME_KEY) === "light") savedTheme = "light";
    } catch (e) {}
    applyTheme(savedTheme);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.classList.contains("light")
          ? "dark"
          : "light";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
      });
    }

    // Light Mode Brightness Slider (50% - 100%, default 80%)
    const BRIGHTNESS_KEY = "noob_rune_sim_light_brightness";
    const slider = document.getElementById("lightBrightnessSlider");
    const valLabel = document.getElementById("lightBrightnessValue");

    const applyBrightness = (pct) => {
      const clamped = Math.min(100, Math.max(30, parseInt(pct, 10) || 80));
      document.documentElement.style.setProperty(
        "--light-brightness",
        (clamped / 100).toFixed(2),
      );
      if (slider) slider.value = String(clamped);
      if (valLabel) valLabel.textContent = `${clamped}%`;
    };

    let savedBrightness = 80;
    try {
      const rawB = parseInt(localStorage.getItem(BRIGHTNESS_KEY), 10);
      if (!isNaN(rawB) && rawB >= 30 && rawB <= 100) savedBrightness = rawB;
    } catch (e) {}
    applyBrightness(savedBrightness);

    if (slider) {
      slider.addEventListener("input", () => {
        const pct = parseInt(slider.value, 10) || 80;
        applyBrightness(pct);
        try {
          localStorage.setItem(BRIGHTNESS_KEY, String(pct));
        } catch (e) {}
      });
    }
  }

  initThemeToggle();
  initBoxSizeScaler();
  initVersionLabel();
});
