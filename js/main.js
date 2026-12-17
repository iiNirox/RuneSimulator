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

function formatShortNumber(val, limit = 303) {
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
  if (pair.e >= limit) {
    return formatFixedEven(pair.m, 1) + "e" + formatExponentPart(pair.e);
  }
  const m = roundHalfAway(pair.m * 100) / 100;
  const group = Math.floor(pair.e / 3) - 1;
  const left = pair.e % 3;
  if (group <= -1) {
    return formatCleanFloat(Math.floor(Number(m + "e" + pair.e) * 100) / 100);
  }
  return (
    formatCleanFloat(Math.floor(m * Math.pow(10, left) * 100) / 100) +
    getSuffixForGroup(group)
  );
}

function formatShortLog10(L, limit = 303) {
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
    return formatFixedEven(m, 1) + "e" + formatExponentPart(e);
  }
  const mr = roundHalfAway(m * 100) / 100;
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

function hexToRgbTriplet(hex) {
  const m = /#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})/i.exec(String(hex || ""));
  if (!m) return "255, 255, 255";
  return `${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}`;
}

const DARK_AVG_LUMINANCE = 88;
const DARK_MAX_LUMINANCE = 105;

function getStopColorMetrics(stops) {
  let best = [255, 255, 255];
  let maxLum = -1;
  let sumLum = 0;
  let count = 0;
  let bestSat = -1;
  let hueRgb = [215, 222, 234];
  for (let i = 0; i < stops.length; i++) {
    const m = /#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})/i.exec(String(stops[i]));
    if (!m) continue;
    const r = parseInt(m[1], 16);
    const g = parseInt(m[2], 16);
    const b = parseInt(m[3], 16);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    sumLum += lum;
    count++;
    if (lum > maxLum) {
      maxLum = lum;
      best = [r, g, b];
    }
    if (sat > bestSat) {
      bestSat = sat;
      hueRgb = [r, g, b];
    }
  }
  const bestRgb = `${best[0]}, ${best[1]}, ${best[2]}`;
  let rimRgb = "215, 222, 234";
  if (bestSat >= 25) {
    const peak = Math.max(hueRgb[0], hueRgb[1], hueRgb[2]) || 1;
    const scale = 255 / peak;
    const lr = Math.round(hueRgb[0] * scale * 0.65 + 255 * 0.35);
    const lg = Math.round(hueRgb[1] * scale * 0.65 + 255 * 0.35);
    const lb = Math.round(hueRgb[2] * scale * 0.65 + 255 * 0.35);
    rimRgb = `${lr}, ${lg}, ${lb}`;
  }
  return {
    bestRgb,
    rimRgb,
    maxLum: maxLum < 0 ? 255 : maxLum,
    avgLum: count > 0 ? sumLum / count : 255,
  };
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
    version: "v7.9.4",
    tag: "Current",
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

// =========================================================================
// 3. STATE
// =========================================================================
const state = {
  realm: "Realm 1",
  pack: "Basic",
  etaMode: "math",
  autoOpenTimer: null,
  isAutoOpening: false,
  forceLuckOne: false,
  sacrificeRune: "Chronos Core",
  chanceCalcMode: "level", // "level" | "copies"
  chanceCalcSubrune: null,
  viewRune: false,
  chanceCalcCurrentLevelValue: "0",
  chanceCalcLevelValue: "",
  chanceCalcCurrentCopiesValue: "0",
  chanceCalcCopiesValue: "1",
  currentFriendBoost: 0, // 0, 5, 10, 15, 20, 25 (%) — Normal RPS only
  fbBaseNeedsReset: false,
  targetLevelByRune: {}, // { "pack::runeName": { currLvl, targetLvl, currCopies, targetCopies } }
  selectedSubruneByPack: {}, // { "realm::pack": "runeName" }
  sacrificeLevelsByRune: {}, // { "runeKey": { curr, want } }
  rpsProfiles: {
    "Normal RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
    "Football RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
    "Halloween RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
    "Prism RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
    "Thanksgiving RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
    "Christmas RPS": {
      bulk: "1",
      luck: "1",
      speed: "0.05",
      baseBulk: null,
      baseFb: null,
    },
  },
  sim: {
    runesOpened: 0,
    timeElapsed: 0,
    noobinialsPulled: 0,
    rarestDropName: null,
    rarestDropBaseOdds: new BigNumber(0),
    inventory: {},
    pity: {},
    firstRoll: {},
    latestRoll: {},
  },
};

function getRpsCategory(packName) {
  if (packName === "Football") return "Football RPS";

  if (packName === "Spooky" || packName === "Pumpkin" || packName === "Witch")
    return "Halloween RPS";

  if (packName === "Thanksgiving" || packName === "Turkey")
    return "Thanksgiving RPS";

  if (packName === "Snow" || packName === "Jingle" || packName === "Gift")
    return "Christmas RPS";

  if (
    packName === "Cosmic Prism" ||
    packName === "Sunstorm Prism" ||
    packName === "Aquatic Prism"
  )
    return "Prism RPS";

  return "Normal RPS";
}

function getCategoryPrefix(packName) {
  const cat = getRpsCategory(packName);
  return cat.replace(" RPS", "");
}

function applyRpsProfileForCurrentPack() {
  const cat = getRpsCategory(state.pack);
  const profile = state.rpsProfiles[cat] || {
    bulk: "1",
    luck: "1",
    speed: "0.05",
  };

  const bulkInput = document.getElementById("runeBulkInput");
  const luckInput = document.getElementById("runeLuckInput");
  const speedInput = document.getElementById("runeSpeedInput");

  if (bulkInput)
    bulkInput.value = profile.bulk !== undefined ? profile.bulk : "1";
  if (luckInput)
    luckInput.value = profile.luck !== undefined ? profile.luck : "1";
  if (speedInput)
    speedInput.value = profile.speed !== undefined ? profile.speed : "0.05";
}

function syncCurrentInputsToRpsProfile() {
  const cat = getRpsCategory(state.pack);
  const prev = state.rpsProfiles[cat] || {};
  state.rpsProfiles[cat] = {
    bulk: document.getElementById("runeBulkInput").value,
    luck: document.getElementById("runeLuckInput").value,
    speed: document.getElementById("runeSpeedInput").value,
    baseBulk: prev.baseBulk !== undefined ? prev.baseBulk : null,
    baseFb: prev.baseFb !== undefined ? prev.baseFb : null,
  };
}

// =========================================================================
// LOCALSTORAGE PERSISTENCE FUNCTIONS
// =========================================================================
function saveSettings() {
  try {
    syncCurrentInputsToRpsProfile();
    const settings = {
      realm: state.realm,
      pack: state.pack,
      etaMode: state.etaMode,
      forceLuckOne: state.forceLuckOne,
      currentFriendBoost: state.currentFriendBoost,
      rpsProfiles: state.rpsProfiles,
      sacrificeRune: state.sacrificeRune,
      sacrificeLevelsByRune: state.sacrificeLevelsByRune,
      chanceCalcMode: state.chanceCalcMode,
      chanceCalcSubrune: state.chanceCalcSubrune,
      viewRune: state.viewRune,
      selectedSubruneByPack: state.selectedSubruneByPack,
      targetLevelByRune: state.targetLevelByRune,
    };
    localStorage.setItem("noob_rune_sim_settings", JSON.stringify(settings));
  } catch (e) {}
}

function loadSettings() {
  try {
    const saved = localStorage.getItem("noob_rune_sim_settings");
    if (saved) {
      const settings = JSON.parse(saved);
      if (settings.realm && RUNE_DATABASE[settings.realm]) {
        state.realm = settings.realm;
      }
      const savedPack =
        settings.pack === "Altantis" ? "Atlantis" : settings.pack;
      if (savedPack && RUNE_DATABASE[state.realm].packs[savedPack]) {
        state.pack = savedPack;
      }
      if (settings.etaMode === "math" || settings.etaMode === "luck")
        state.etaMode = settings.etaMode;
      if (typeof settings.forceLuckOne === "boolean")
        state.forceLuckOne = settings.forceLuckOne;
      if (
        typeof settings.currentFriendBoost === "number" &&
        [0, 5, 10, 15, 20, 25].includes(settings.currentFriendBoost)
      ) {
        state.currentFriendBoost = settings.currentFriendBoost;
      }

      if (
        settings.sacrificeRune &&
        typeof SACRIFICE_RUNE_DATABASE !== "undefined" &&
        SACRIFICE_RUNE_DATABASE[settings.sacrificeRune]
      ) {
        state.sacrificeRune = settings.sacrificeRune;
      }
      if (
        settings.sacrificeLevelsByRune &&
        typeof settings.sacrificeLevelsByRune === "object"
      ) {
        state.sacrificeLevelsByRune = settings.sacrificeLevelsByRune;
      }
      if (
        settings.chanceCalcMode === "level" ||
        settings.chanceCalcMode === "copies"
      ) {
        state.chanceCalcMode = settings.chanceCalcMode;
      }
      if (typeof settings.chanceCalcSubrune === "string") {
        state.chanceCalcSubrune = settings.chanceCalcSubrune;
      }
      if (typeof settings.viewRune === "boolean") {
        state.viewRune = settings.viewRune;
      }
      if (
        settings.selectedSubruneByPack &&
        typeof settings.selectedSubruneByPack === "object"
      ) {
        state.selectedSubruneByPack = settings.selectedSubruneByPack;
      }
      if (
        settings.targetLevelByRune &&
        typeof settings.targetLevelByRune === "object"
      ) {
        state.targetLevelByRune = settings.targetLevelByRune;
      }
      if (settings.rpsProfiles && typeof settings.rpsProfiles === "object") {
        [
          "Normal RPS",
          "Football RPS",
          "Halloween RPS",
          "Prism RPS",
          "Thanksgiving RPS",
          "Christmas RPS",
        ].forEach((cat) => {
          if (settings.rpsProfiles[cat]) {
            const p = settings.rpsProfiles[cat];
            state.rpsProfiles[cat] = {
              bulk: p.bulk !== undefined ? String(p.bulk) : "1",
              luck: p.luck !== undefined ? String(p.luck) : "1",
              speed: p.speed !== undefined ? String(p.speed) : "0.05",
              baseBulk: p.baseBulk != null ? String(p.baseBulk) : null,
              baseFb:
                typeof p.baseFb === "number" &&
                [0, 5, 10, 15, 20, 25].includes(p.baseFb)
                  ? p.baseFb
                  : null,
            };
          }
        });
      }
      applyRpsProfileForCurrentPack();
    }
  } catch (e) {}
}

// =========================================================================
// 4. RUNE ENGINE (LUCK, CAPS, SHARED ROLL CONTENTION, PITY, CLONES, VARIANCE)
// =========================================================================
const COPIES_PER_SUCCESS = 2;
const NOOBINIAL_PITY_MULT = 2;
const MIN_SPEED_SECONDS = 0.001;

function formatBulkInputValue(bn) {
  if (!bn || bn.lte(1)) return "1";
  if (bn.lt(1000)) return String(Math.round(bn.toNumber()));
  return formatGameNumber(bn, 2);
}

function getRawBulkFromCurrentFb(bulkVal) {
  const currFb = Math.max(0, Number(state.currentFriendBoost) || 0);
  const divisor = 1 + currFb / 100;
  return BigNumber.max(1, BigNumber.from(bulkVal).div(divisor));
}

function recalculateProfilesForNewFriendBoost(newFb) {
  const profile = state.rpsProfiles["Normal RPS"];
  if (!profile || profile.baseBulk == null || profile.baseFb == null) return;
  const nextMult = 1 + newFb / 100;
  if (newFb === profile.baseFb) {
    profile.bulk = profile.baseBulk;
  } else {
    const baseBn = BigNumber.max(1, parseBigGameNumber(profile.baseBulk, 1));
    const baseDivisor = 1 + profile.baseFb / 100;
    const newBulkBn = BigNumber.max(1, baseBn.div(baseDivisor).times(nextMult));
    profile.bulk = formatBulkInputValue(newBulkBn);
  }
  if (getRpsCategory(state.pack) === "Normal RPS") {
    const bulkInput = document.getElementById("runeBulkInput");
    if (bulkInput) bulkInput.value = profile.bulk;
  }
}

function getPlayerStats() {
  const isNormalRps = getRpsCategory(state.pack) === "Normal RPS";
  const rawLuck = BigNumber.max(
    1,
    parseBigGameNumber(document.getElementById("runeLuckInput").value, 1),
  );
  const luck = isNormalRps && state.forceLuckOne ? new BigNumber(1) : rawLuck;
  const bulk = BigNumber.max(
    1,
    parseBigGameNumber(
      document.getElementById("runeBulkInput").value,
      1,
    ).floor(),
  );
  const rawBulk = isNormalRps ? getRawBulkFromCurrentFb(bulk) : bulk;
  const speed = Math.max(
    MIN_SPEED_SECONDS,
    parseFloat(document.getElementById("runeSpeedInput").value) || 0.05,
  );
  return { luck, rawLuck, bulk, rawBulk, speed };
}

function isLuckAffectedDrop(drop) {
  if (!drop) return false;
  if (drop.type === "NOOBINIAL") return false;
  return drop.luck !== false;
}

function getLuckLog10(luckValue) {
  const luck = BigNumber.max(1, BigNumber.from(luckValue));
  const L = luck.log10();
  return isFinite(L) && L > 0 ? L : 0;
}

function getDropBaseChance(drop) {
  if (drop && typeof drop.chance === "number" && drop.chance > 0) {
    return drop.chance;
  }
  const denom = parseBigGameNumber(drop ? drop.odds : 1, 1);
  return denom.gt(0) ? new BigNumber(100).div(denom).toNumber() : 0;
}

function getDropBaseChanceLog(drop) {
  if (drop && typeof drop.chance === "number" && drop.chance > 0) {
    return Math.log10(drop.chance);
  }
  const denom = parseBigGameNumber(drop ? drop.odds : 1, 1);
  return denom.gt(0) ? 2 - denom.log10() : null;
}

function getDropWeightLog(drop, luckValue) {
  const baseL = getDropBaseChanceLog(drop);
  if (baseL === null) return null;
  const luckL = getLuckLog10(luckValue);
  let L = baseL + (isLuckAffectedDrop(drop) ? luckL : 0);
  const oneInL = 2 - baseL;
  const capL = 2 - 0.1 * oneInL;
  if (L > capL) L = capL;
  if (L > 1) L = 1;
  if (L < baseL) L = baseL;
  return L;
}

function getCopiesPerSuccess(packObj) {
  if (packObj && packObj.clones === false) return 1;
  return COPIES_PER_SUCCESS >= 1 ? Math.floor(COPIES_PER_SUCCESS) : 1;
}

function getSuccessesNeeded(copies, packObj) {
  const bigCopies = BigNumber.from(copies);
  const per = getCopiesPerSuccess(packObj);
  return per === 1 ? bigCopies : bigCopies.div(per).ceil();
}

function getExpectedCopies(successes, packObj) {
  return BigNumber.from(successes).times(getCopiesPerSuccess(packObj));
}

function getDropCap(drop) {
  if (!isLuckAffectedDrop(drop)) return null;
  const baseL = getDropBaseChanceLog(drop);
  if (baseL === null) return null;
  const oneInL = 2 - baseL;
  let capW = 2 - 0.1 * oneInL;
  if (capW > 1) capW = 1;
  if (capW < baseL) capW = baseL;
  return BigNumber.fromLog10(2 - capW);
}

function hasDropCap(drop) {
  return isLuckAffectedDrop(drop);
}

function getEffectiveDenominator(drop, luckValue) {
  const wL = getDropWeightLog(drop, luckValue);
  if (wL === null) return new BigNumber(Infinity);
  return BigNumber.fromLog10(2 - wL);
}

function getEffectiveChance(drop, luckValue) {
  const wL = getDropWeightLog(drop, luckValue);
  if (wL === null) return new BigNumber(0);
  return BigNumber.fromLog10(wL - 2);
}

function isDropAtCap(drop, luckValue) {
  if (!isLuckAffectedDrop(drop)) return false;
  const luckL = getLuckLog10(luckValue);
  if (!(luckL > 0)) return false;
  const baseL = getDropBaseChanceLog(drop);
  const wL = getDropWeightLog(drop, luckValue);
  if (baseL === null || wL === null) return false;
  return baseL + luckL > wL + 1e-9;
}

// Weighted roll pool normalization:
// Every drop in the pack contributes its effective weight to the total pool.
function isPooledDrop(drop) {
  return Boolean(drop);
}

function getTotalPoolWeightLog(packObj, luckValue) {
  if (!packObj || !Array.isArray(packObj.drops)) return null;
  let totalL = null;
  for (let i = 0; i < packObj.drops.length; i++) {
    const w = getDropWeightLog(packObj.drops[i], luckValue);
    if (w !== null) totalL = logAdd10(totalL, w);
  }
  return totalL;
}

function getTotalPoolWeight(packObj, luckValue) {
  const totalL = getTotalPoolWeightLog(packObj, luckValue);
  if (totalL === null) return new BigNumber(0);
  return BigNumber.fromLog10(totalL - 2);
}

function isDropContended(drop, luckValue, packObj) {
  if (!packObj || !isPooledDrop(drop)) return false;
  const totalL = getTotalPoolWeightLog(packObj, luckValue);
  if (totalL === null) return false;
  return Math.abs(totalL - 2) > 1e-6;
}

function getNormalizedChanceLog(drop, luckValue, packObj) {
  const targetL = getDropWeightLog(drop, luckValue);
  if (targetL === null) return null;
  if (!packObj) return targetL - 2;
  const totalL = getTotalPoolWeightLog(packObj, luckValue);
  if (totalL === null) return targetL - 2;
  return targetL - totalL;
}

function getNormalizedChance(drop, luckValue, packObj) {
  const pL = getNormalizedChanceLog(drop, luckValue, packObj);
  if (pL === null) return new BigNumber(0);
  return BigNumber.fromLog10(pL);
}

function getNormalizedDenominator(drop, luckValue, packObj) {
  const pL = getNormalizedChanceLog(drop, luckValue, packObj);
  if (pL === null) return new BigNumber(Infinity);
  return BigNumber.fromLog10(-pL);
}

// Exact expected batches to collect `h` hits (log10) under bulk + pity
function expectedBatchesLog(h, bulk, p, lambda, S, qK, rate) {
  if (h <= 0) return null;
  const approxL = Math.log10(h) - Math.log10(rate);
  if (h > 4000 || approxL > 6.5) return approxL;
  const pmf = new Float64Array(h);
  let k;
  if (bulk <= 100) {
    const odds = p / (1 - p);
    let cur = Math.exp(bulk * Math.log1p(-p));
    for (k = 1; k < h && k <= bulk; k++) {
      cur *= ((bulk - k + 1) / k) * odds;
      pmf[k] = cur;
    }
  } else {
    const lnLam = Math.log(lambda);
    let lnFact = 0;
    for (k = 1; k < h; k++) {
      lnFact += Math.log(k);
      pmf[k] = Math.exp(-lambda + k * lnLam - lnFact);
    }
  }
  const E = new Float64Array(h + 1);
  for (let hh = 1; hh <= h; hh++) {
    let R = 0;
    for (k = 1; k < hh; k++) {
      if (pmf[k] > 1e-300) R += pmf[k] * E[hh - k];
    }
    E[hh] = (1 + R) * S + qK * E[hh - 1];
  }
  return Math.log10(E[h]);
}

// Bulk + Noobinial pity roll model (pity after 200 / baseChance empty opens)
function getRollModel(drop, luckValue, packObj, bulk) {
  const pL = getNormalizedChanceLog(drop, luckValue, packObj);
  const pBN =
    pL === null ? new BigNumber(0) : BigNumber.min(1, BigNumber.fromLog10(pL));
  const B = BigNumber.max(1, BigNumber.from(bulk || 1).floor());
  const baseChance = getDropBaseChance(drop);
  const baseChanceL = getDropBaseChanceLog(drop);
  const isNoob = drop.type === "NOOBINIAL" && baseChanceL !== null;

  let pityOpensBN = new BigNumber(Infinity);
  let K_BN = new BigNumber(Infinity);
  if (isNoob) {
    const T_log = Math.log10(200) - baseChanceL;
    pityOpensBN = BigNumber.fromLog10(T_log);
    const bNum = B.toNumber();
    const T_num = baseChance > 0 ? 200 / baseChance : Infinity;
    if (isFinite(T_num) && isFinite(bNum) && bNum > 0) {
      let K = Math.max(1, Math.ceil(T_num / bNum));
      if (K > 1 && (K - 1) * bNum >= T_num) K -= 1;
      if (K * bNum < T_num) K += 1;
      K_BN = new BigNumber(K);
    } else {
      K_BN = BigNumber.max(1, pityOpensBN.div(B).ceil());
    }
  }

  const lnqBN = B.times(log1pNegative(pBN));
  const lnqNum = lnqBN.toNumber();
  const lambdaBN = B.times(pBN);
  const lambdaNum = lambdaBN.toNumber();

  let qK = 0;
  let S_BN;
  if (!pBN.gt(0)) {
    qK = isNoob ? 1 : 0;
    S_BN = K_BN;
  } else if (lnqNum <= -700) {
    qK = 0;
    S_BN = new BigNumber(1);
  } else if (lnqNum < -1e-12) {
    const oneMinusQ = -Math.expm1(lnqNum);
    if (!isNoob || !K_BN.isFinite()) {
      qK = 0;
      S_BN = new BigNumber(1 / oneMinusQ);
    } else {
      const kLnq = K_BN.times(lnqBN).toNumber();
      qK = kLnq <= -700 ? 0 : Math.exp(kLnq);
      S_BN = new BigNumber(-Math.expm1(kLnq) / oneMinusQ);
    }
  } else {
    const negLnqBN = lnqBN.neg();
    if (!isNoob || !K_BN.isFinite()) {
      qK = 0;
      S_BN = negLnqBN.gt(0)
        ? new BigNumber(1).div(negLnqBN)
        : new BigNumber(Infinity);
    } else {
      const kLnq = K_BN.times(lnqBN).toNumber();
      qK = kLnq <= -700 ? 0 : Math.exp(kLnq);
      const num = -Math.expm1(kLnq);
      S_BN = negLnqBN.gt(0) ? new BigNumber(num).div(negLnqBN) : K_BN;
    }
  }

  const pityRateBN =
    qK > 0 && S_BN.gt(0) ? new BigNumber(qK).div(S_BN) : new BigNumber(0);
  const hitsPerRollBN = lambdaBN.plus(pityRateBN);
  const copiesPerSuccess = getCopiesPerSuccess(packObj);

  return {
    pBN,
    B,
    isNoob,
    pityOpensBN,
    K_BN,
    lnqBN,
    lambdaNum,
    qK,
    S_BN,
    hitsPerRollBN,
    copiesPerSuccess,
  };
}

function getExpectedBatchesForHits(model, hitsNeededBN) {
  const hBN = BigNumber.from(hitsNeededBN);
  if (!hBN.gt(0)) return new BigNumber(0);
  const hNum = hBN.toNumber();
  const bNum = model.B.toNumber();
  const pNum = model.pBN.toNumber();
  const SNum = model.S_BN.toNumber();
  const rateNum = model.hitsPerRollBN.toNumber();

  if (
    isFinite(hNum) &&
    hNum >= 1 &&
    Math.floor(hNum) === hNum &&
    isFinite(bNum) &&
    bNum >= 1 &&
    isFinite(pNum) &&
    pNum > 0 &&
    pNum < 1 &&
    isFinite(SNum) &&
    SNum > 0 &&
    isFinite(rateNum) &&
    rateNum > 0
  ) {
    const rollsL = expectedBatchesLog(
      hNum,
      bNum,
      pNum,
      model.lambdaNum,
      SNum,
      model.qK,
      rateNum,
    );
    if (rollsL !== null && isFinite(rollsL)) {
      return BigNumber.fromLog10(rollsL);
    }
  }
  if (hBN.eq(1)) return model.S_BN;
  return model.hitsPerRollBN.gt(0)
    ? hBN.div(model.hitsPerRollBN)
    : new BigNumber(Infinity);
}

function getPityThreshold(drop) {
  const baseL = getDropBaseChanceLog(drop);
  if (!drop || drop.type !== "NOOBINIAL" || baseL === null) {
    return new BigNumber(Infinity);
  }
  return BigNumber.fromLog10(Math.log10(200) - baseL);
}

function expectedTrialsPerSuccess(drop, luckValue, packObj, bulk) {
  const model = getRollModel(drop, luckValue, packObj, bulk || 1);
  return getExpectedBatchesForHits(model, 1).times(model.B);
}

// Exact u-th quantile (0 < u < 1) of opens for ONE hit under bulk + pity
function singleCopyQuantile(drop, luckValue, u, packObj, bulk) {
  const model = getRollModel(drop, luckValue, packObj, bulk || 1);
  if (!model.pBN.gt(0)) {
    return model.K_BN.isFinite()
      ? model.K_BN.times(model.B)
      : new BigNumber(Infinity);
  }
  if (model.pBN.gte(1)) return model.B;
  const negLnqBN = model.lnqBN.neg();
  if (!negLnqBN.gt(0)) {
    return model.K_BN.isFinite()
      ? model.K_BN.times(model.B)
      : new BigNumber(Infinity);
  }
  const ratio = new BigNumber(-Math.log(1 - u)).div(negLnqBN);
  let rolls = BigNumber.max(1, ratio.times(1 - 1e-12).ceil());
  if (model.K_BN.isFinite()) {
    rolls = BigNumber.min(rolls, model.K_BN);
  }
  return rolls.times(model.B);
}

// Standalone Rune Luck recommendation engine:
// Dynamically evaluates any pack from its drops & caps using the current rune system.
function getRuneLuckRecommendation(
  packObj,
  rawLuck,
  isLuckOneForced,
  rpsCategory,
) {
  if (!packObj || !Array.isArray(packObj.drops) || packObj.drops.length === 0) {
    return { recommended: null, warning: null };
  }

  // Only Normal RPS packs support the Luck = 1 cap toggle
  if (rpsCategory !== undefined && rpsCategory !== "Normal RPS") {
    return { recommended: null, warning: null };
  }

  const uncappedLuck = BigNumber.max(1, BigNumber.from(rawLuck));
  if (uncappedLuck.lte(1)) {
    return { recommended: null, warning: null };
  }

  const one = new BigNumber(1);
  const eps = 1 + 1e-12;
  const hasNoobinial = packObj.drops.some((d) => d.type === "NOOBINIAL");
  const divisorAtOne = getTotalPoolWeight(packObj, one);
  const divisorAtUncapped = getTotalPoolWeight(packObj, uncappedLuck);

  let recommended = null;
  if (hasNoobinial && divisorAtUncapped.gte(divisorAtOne.times(1.5))) {
    recommended = "luck_one";
  } else {
    const uncappedImprovesBasic = packObj.drops.some(
      (d) =>
        d.type !== "NOOBINIAL" &&
        getNormalizedChance(d, uncappedLuck, packObj).gt(
          getNormalizedChance(d, one, packObj).times(eps),
        ),
    );
    if (uncappedImprovesBasic) {
      recommended = "uncap";
    }
  }

  let warning = null;
  if (recommended === "luck_one" && !isLuckOneForced) {
    warning = "Set Rune Luck to be 1";
  } else if (recommended === "uncap" && isLuckOneForced) {
    warning = "Uncap Rune luck";
  }

  return { recommended, warning };
}

function updateRuneLuckWarning(packObj, rawLuck, isLuckOneForced, rpsCategory) {
  const warningEl = document.getElementById("runeLuckWarning");
  if (!warningEl) return;
  const { warning } = getRuneLuckRecommendation(
    packObj,
    rawLuck,
    isLuckOneForced,
    rpsCategory,
  );
  if (warning) {
    warningEl.textContent = warning;
    warningEl.classList.remove("hidden");
  } else {
    warningEl.textContent = "";
    warningEl.classList.add("hidden");
  }
}

function formatBaseOddsText(drop, baseOddsBN) {
  if (drop && typeof drop.chance === "number" && drop.chance > 0) {
    const oneIn = (1 / drop.chance) * 100;
    return isFinite(oneIn)
      ? formatShortNumber(oneIn)
      : formatShortLog10(2 - Math.log10(drop.chance));
  }
  return formatGameNumber(baseOddsBN);
}

function computeRuneChance(drop, luck, packObj, bulk) {
  const baseL = getDropBaseChanceLog(drop);
  const baseOdds =
    baseL !== null
      ? BigNumber.fromLog10(2 - baseL)
      : parseBigGameNumber(drop.odds, 1);
  const baseOddsText = formatBaseOddsText(drop, baseOdds);
  const model = getRollModel(drop, luck, packObj, bulk || 1);
  const isNoobinial = drop.type === "NOOBINIAL";
  const rawChance = getEffectiveDenominator(drop, luck);
  const chance = packObj
    ? getNormalizedDenominator(drop, luck, packObj)
    : rawChance;
  const capped = isDropAtCap(drop, luck);
  const contended = isDropContended(drop, luck, packObj);
  const pityCap = model.pityOpensBN;
  const pityRolls = model.K_BN;
  const expectedBatchesForOne = getExpectedBatchesForHits(model, 1);
  const expectedRolls = expectedBatchesForOne.times(model.B);
  const hitsPerRoll = model.hitsPerRollBN;
  const copiesPerSuccess = model.copiesPerSuccess;
  return {
    baseOdds,
    baseOddsText,
    rawChance,
    chance,
    capped,
    contended,
    isNoobinial,
    pityCap,
    pityRolls,
    expectedBatchesForOne,
    expectedRolls,
    hitsPerRoll,
    copiesPerSuccess,
    model,
  };
}

// Lookup helper for Rune Sacrifice (matches pack and drop even if pack spelling differs)
const PACK_NAME_ALIASES = {
  awakened: "Awakend",
  awaekened: "Awakend",
  lumberjack: "Lumber Jack",
  altantis: "Atlantis",
  atlantis: "Atlantis",
  colosseum: "Colloseum",
  tori: "Torii",
};

function normalizeLookupName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[‘’']/g, "'")
    .replace(/\s+/g, "");
}

function findPackAndDropInDatabase(packName, dropName) {
  if (typeof RUNE_DATABASE === "undefined")
    return { packObj: null, drop: null };
  const targetPackLower = String(packName || "")
    .toLowerCase()
    .trim();
  const aliasPack = PACK_NAME_ALIASES[targetPackLower];
  const targetDropNorm = normalizeLookupName(dropName);

  const matchDrop = (d) => normalizeLookupName(d.name) === targetDropNorm;

  for (const realmName of Object.keys(RUNE_DATABASE)) {
    const packs = RUNE_DATABASE[realmName].packs;
    for (const pName of Object.keys(packs)) {
      if (
        pName.toLowerCase() === targetPackLower ||
        (aliasPack && pName === aliasPack)
      ) {
        const packObj = packs[pName];
        const drop = packObj.drops.find(matchDrop);
        if (drop) return { packObj, drop };
      }
    }
  }

  for (const realmName of Object.keys(RUNE_DATABASE)) {
    const packs = RUNE_DATABASE[realmName].packs;
    for (const pName of Object.keys(packs)) {
      const packObj = packs[pName];
      const drop = packObj.drops.find(matchDrop);
      if (drop) return { packObj, drop };
    }
  }

  return { packObj: null, drop: null };
}

// =========================================================================
// 5. STOCHASTIC SIMULATOR ENGINE
// =========================================================================
function randomStandardNormal() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function sampleBinomialOrPoisson(trials, prob) {
  if (trials <= 0 || prob <= 0) return 0;
  if (prob >= 1) return trials;

  const lambda = trials * prob;
  if (!isFinite(lambda)) return trials * prob;

  if (lambda < 0.05) {
    const pAtLeastOne = -Math.expm1(-lambda);
    if (Math.random() < pAtLeastOne) {
      if (lambda > 0.001 && Math.random() < lambda * 0.5) return 2;
      return 1;
    }
    return 0;
  }

  if (lambda < 45) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1.0;
    do {
      k++;
      p *= Math.random();
    } while (p > L);
    return Math.min(trials, k - 1);
  }

  const std = Math.sqrt(lambda * Math.max(0, 1 - prob));
  const sample = Math.round(lambda + std * randomStandardNormal());
  return Math.max(0, Math.min(trials, sample));
}

function executeSimulatedBatches(batchCount) {
  if (batchCount <= 0) return;
  const { luck, bulk, speed } = getPlayerStats();
  const packObj = RUNE_DATABASE[state.realm].packs[state.pack];

  const bulkNum = bulk.toNumber();
  const runesOpenedThisStep = batchCount * bulkNum;
  state.sim.runesOpened += runesOpenedThisStep;
  state.sim.timeElapsed += batchCount * speed;

  if (!state.sim.pity) state.sim.pity = {};

  const pool = packObj.drops.map((drop) => {
    const info = computeRuneChance(drop, luck, packObj, bulk);
    const prob = BigNumber.min(
      1,
      getNormalizedChance(drop, luck, packObj),
    ).toNumber();
    return { drop, info, prob, successes: 0 };
  });

  if (batchCount === 1 && isFinite(bulkNum) && bulkNum <= 100) {
    for (let i = 0; i < bulkNum; i++) {
      const u = Math.random();
      let acc = 0;
      for (let j = 0; j < pool.length; j++) {
        acc += pool[j].prob;
        if (u < acc || j === pool.length - 1) {
          pool[j].successes++;
          break;
        }
      }
    }
  } else {
    pool.forEach((entry) => {
      entry.successes = sampleBinomialOrPoisson(
        runesOpenedThisStep,
        entry.prob,
      );
    });
  }

  pool.forEach(({ drop, info, successes }) => {
    if (info.isNoobinial && info.pityCap.isFinite() && info.pityCap.gt(0)) {
      const pityCapNum = info.pityCap.toNumber();
      if (isFinite(pityCapNum) && pityCapNum > 0) {
        if (batchCount === 1) {
          if (successes > 0) {
            state.sim.pity[drop.name] = 0;
          } else {
            const nextCounter = (state.sim.pity[drop.name] || 0) + bulkNum;
            if (nextCounter >= pityCapNum) {
              successes = 1;
              state.sim.pity[drop.name] = 0;
            } else {
              state.sim.pity[drop.name] = nextCounter;
            }
          }
        } else {
          const counter = state.sim.pity[drop.name] || 0;
          const totalRolls = counter + runesOpenedThisStep;
          const maxForcedByActions = Math.min(
            batchCount,
            Math.floor(totalRolls / pityCapNum),
          );
          if (maxForcedByActions > successes) {
            successes = maxForcedByActions;
            state.sim.pity[drop.name] = Math.max(
              0,
              totalRolls - maxForcedByActions * pityCapNum,
            );
          } else if (successes > 0) {
            state.sim.pity[drop.name] = Math.floor(
              Math.random() * Math.min(runesOpenedThisStep, pityCapNum),
            );
          } else {
            state.sim.pity[drop.name] = totalRolls;
          }
        }
      }
    }

    const copiesGained = successes * info.copiesPerSuccess;
    if (copiesGained > 0) {
      state.sim.inventory[drop.name] =
        (state.sim.inventory[drop.name] || 0) + copiesGained;

      if (!state.sim.firstRoll) state.sim.firstRoll = {};
      if (!state.sim.latestRoll) state.sim.latestRoll = {};
      const milestone = {
        rolls: state.sim.runesOpened,
        time: state.sim.timeElapsed,
      };
      if (!state.sim.firstRoll[drop.name]) {
        state.sim.firstRoll[drop.name] = milestone;
      }
      state.sim.latestRoll[drop.name] = milestone;

      if (drop.type === "NOOBINIAL") {
        state.sim.noobinialsPulled += copiesGained;
      }

      if (info.baseOdds.gt(state.sim.rarestDropBaseOdds)) {
        state.sim.rarestDropBaseOdds = info.baseOdds;
        state.sim.rarestDropName = `${drop.name} (1/${info.baseOddsText})`;
      }
    }
  });

  renderAll();
}

function executeSimulatedExactRolls(rollsInput) {
  const rollsBn = BigNumber.max(0, BigNumber.from(rollsInput).floor());
  if (rollsBn.lte(0)) return;
  const { luck, bulk, speed } = getPlayerStats();
  const packObj = RUNE_DATABASE[state.realm].packs[state.pack];
  if (!packObj) return;

  const rollsNum = rollsBn.toNumber();
  const rpsNum = bulk.div(speed).toNumber();
  const elapsedThisStep =
    rpsNum > 0 && isFinite(rpsNum) ? rollsNum / rpsNum : 0;

  state.sim.runesOpened += rollsNum;
  state.sim.timeElapsed += elapsedThisStep;

  if (!state.sim.pity) state.sim.pity = {};
  if (!state.sim.firstRoll) state.sim.firstRoll = {};
  if (!state.sim.latestRoll) state.sim.latestRoll = {};

  const pool = packObj.drops.map((drop) => {
    const info = computeRuneChance(drop, luck, packObj, bulk);
    const prob = BigNumber.min(
      1,
      getNormalizedChance(drop, luck, packObj),
    ).toNumber();
    return { drop, info, prob, successes: 0 };
  });

  if (isFinite(rollsNum) && rollsNum <= 100) {
    for (let i = 0; i < rollsNum; i++) {
      const u = Math.random();
      let acc = 0;
      for (let j = 0; j < pool.length; j++) {
        acc += pool[j].prob;
        if (u < acc || j === pool.length - 1) {
          pool[j].successes++;
          break;
        }
      }
    }
  } else {
    pool.forEach((entry) => {
      entry.successes = sampleBinomialOrPoisson(rollsNum, entry.prob);
    });
  }

  const bulkNum = Math.max(1, bulk.toNumber());
  const approxBatches = Math.max(1, Math.ceil(rollsNum / bulkNum));

  pool.forEach(({ drop, info, successes }) => {
    if (info.isNoobinial && info.pityCap.isFinite() && info.pityCap.gt(0)) {
      const pityCapNum = info.pityCap.toNumber();
      if (isFinite(pityCapNum) && pityCapNum > 0) {
        const counter = state.sim.pity[drop.name] || 0;
        const totalRolls = counter + rollsNum;
        const maxForced = Math.min(
          approxBatches,
          Math.floor(totalRolls / pityCapNum),
        );
        if (maxForced > successes) {
          successes = maxForced;
          state.sim.pity[drop.name] = Math.max(
            0,
            totalRolls - maxForced * pityCapNum,
          );
        } else if (successes > 0) {
          state.sim.pity[drop.name] = Math.floor(
            Math.random() * Math.min(rollsNum, pityCapNum),
          );
        } else {
          state.sim.pity[drop.name] = totalRolls;
        }
      }
    }

    const copiesGained = successes * info.copiesPerSuccess;
    if (copiesGained > 0) {
      state.sim.inventory[drop.name] =
        (state.sim.inventory[drop.name] || 0) + copiesGained;

      const milestone = {
        rolls: state.sim.runesOpened,
        time: state.sim.timeElapsed,
      };
      if (!state.sim.firstRoll[drop.name]) {
        state.sim.firstRoll[drop.name] = milestone;
      }
      state.sim.latestRoll[drop.name] = milestone;

      if (drop.type === "NOOBINIAL") {
        state.sim.noobinialsPulled += copiesGained;
      }

      if (info.baseOdds.gt(state.sim.rarestDropBaseOdds)) {
        state.sim.rarestDropBaseOdds = info.baseOdds;
        state.sim.rarestDropName = `${drop.name} (1/${info.baseOddsText})`;
      }
    }
  });

  renderAll();
}

// =========================================================================
// 6. UI RENDERING
// =========================================================================
function selectRealm(rName) {
  if (!RUNE_DATABASE[rName] || rName === state.realm) return;
  syncCurrentInputsToRpsProfile();
  state.realm = rName;
  const realmSelect = document.getElementById("realmSelect");
  if (realmSelect) realmSelect.value = state.realm;
  populatePackDropdown();
  const packSelect = document.getElementById("runePackSelect");
  if (packSelect) state.pack = packSelect.value;
  renderRealmPills();
  applyRpsProfileForCurrentPack();
  resetSession();
}

function selectPack(pName) {
  const packs = RUNE_DATABASE[state.realm].packs;
  if (!packs[pName] || pName === state.pack) return;
  syncCurrentInputsToRpsProfile();
  state.pack = pName;
  const packSelect = document.getElementById("runePackSelect");
  if (packSelect) packSelect.value = state.pack;
  renderPackPills();
  applyRpsProfileForCurrentPack();
  resetSession();
}

function renderRealmPills() {
  const container = document.getElementById("realmPills");
  if (!container) return;
  container.innerHTML = "";
  Object.keys(RUNE_DATABASE).forEach((rName) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "option");
    const isActive = rName === state.realm;
    btn.setAttribute("aria-selected", String(isActive));
    btn.className = isActive ? "picker-pill picker-pill-active" : "picker-pill";
    btn.textContent = rName;
    btn.addEventListener("click", () => selectRealm(rName));
    container.appendChild(btn);
  });
  const activeBtn = container.querySelector(".picker-pill-active");
  if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
    activeBtn.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }
}

function renderPackPills() {
  const container = document.getElementById("runePackPills");
  if (!container) return;
  const packs = RUNE_DATABASE[state.realm].packs;
  container.innerHTML = "";
  Object.keys(packs).forEach((pName) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "option");
    const isActive = pName === state.pack;
    btn.setAttribute("aria-selected", String(isActive));
    btn.className = isActive ? "picker-pill picker-pill-active" : "picker-pill";
    btn.textContent = pName;
    btn.addEventListener("click", () => selectPack(pName));
    container.appendChild(btn);
  });
  const activeBtn = container.querySelector(".picker-pill-active");
  if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
    activeBtn.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }
}

function populateRealmAndPackDropdowns() {
  const realmSelect = document.getElementById("realmSelect");
  realmSelect.innerHTML = "";
  Object.keys(RUNE_DATABASE).forEach((rName) => {
    const opt = document.createElement("option");
    opt.value = rName;
    opt.textContent = rName;
    if (rName === state.realm) opt.selected = true;
    realmSelect.appendChild(opt);
  });
  renderRealmPills();
  populatePackDropdown();
}

function populatePackDropdown() {
  const packSelect = document.getElementById("runePackSelect");
  const packs = RUNE_DATABASE[state.realm].packs;
  packSelect.innerHTML = "";
  const packNames = Object.keys(packs);
  if (!packs[state.pack]) {
    state.pack = packNames[0];
  }
  packNames.forEach((pName) => {
    const opt = document.createElement("option");
    opt.value = pName;
    opt.textContent = pName;
    if (pName === state.pack) opt.selected = true;
    packSelect.appendChild(opt);
  });
  renderPackPills();
}

function renderRuneRow(drop, luck, runesPerSec, packObj, bulk) {
  const info = computeRuneChance(drop, luck, packObj, bulk);
  const isNoob = info.isNoobinial;

  const etaSeconds = runesPerSec.gt(0)
    ? info.expectedRolls.div(runesPerSec)
    : new BigNumber(Infinity);
  const etaText = etaSeconds.lt(0.5) ? "Instant" : formatEta(etaSeconds);

  let etaColorClass = "text-emerald-400";
  if (etaSeconds.lt(3600)) {
    etaColorClass = "text-emerald-400";
  } else if (etaSeconds.lt(86400)) {
    etaColorClass = "text-amber-300";
  } else if (etaSeconds.lt(604800)) {
    etaColorClass = "text-orange-400";
  } else {
    etaColorClass = "text-red-400";
  }
  if (etaSeconds.lt(0.5)) {
    etaColorClass = "text-emerald-400";
  }

  const isLuckMode = state.etaMode === "luck";
  const gridTemplate = isLuckMode
    ? "minmax(0, 1.2fr) minmax(0, 0.75fr) minmax(0, 0.9fr) minmax(0, 2.35fr) minmax(0, 0.95fr)"
    : "minmax(0, 1.45fr) minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 1.05fr) minmax(0, 1.1fr)";

  let etaCellHtml = "";
  if (!isLuckMode) {
    let etaTitle = etaText;
    if (isNoob && info.pityCap.isFinite()) {
      etaTitle += ` (Pity at ${formatGameNumber(info.pityCap)} opens)`;
    }
    etaCellHtml = `
      <div class="text-center font-mono text-xs font-medium ${etaColorClass} truncate tabular-nums" title="${etaTitle}">
        ${etaText}
      </div>
    `;
  } else {
    const p1Trials = singleCopyQuantile(drop, luck, 0.01, packObj, bulk);
    const p50Trials = singleCopyQuantile(drop, luck, 0.5, packObj, bulk);
    const p99Trials = singleCopyQuantile(drop, luck, 0.99, packObj, bulk);

    const p1Sec = runesPerSec.gt(0)
      ? p1Trials.div(runesPerSec)
      : new BigNumber(Infinity);
    const p50Sec = runesPerSec.gt(0)
      ? p50Trials.div(runesPerSec)
      : new BigNumber(Infinity);
    const p99Sec = runesPerSec.gt(0)
      ? p99Trials.div(runesPerSec)
      : new BigNumber(Infinity);

    const p1Text = p1Sec.lt(0.5) ? "Instant" : formatEta(p1Sec);
    const p50Text = p50Sec.lt(0.5) ? "Instant" : formatEta(p50Sec);
    const p99Text = p99Sec.lt(0.5) ? "Instant" : formatEta(p99Sec);

    etaCellHtml = `
      <div class="grid grid-cols-3 gap-1 text-center font-mono">
        <div class="rounded bg-[#101114] border border-[#282b33] px-1.5 py-0.5 min-w-0 flex flex-col items-center justify-center text-center" title="1% Lucky: ${p1Text}">
          <div class="text-[9px] text-[#6b7280] font-sans leading-tight">1%</div>
          <div class="text-[11px] font-medium text-emerald-400 whitespace-nowrap">${p1Text}</div>
        </div>
        <div class="rounded bg-[#101114] border border-[#282b33] px-1.5 py-0.5 min-w-0 flex flex-col items-center justify-center text-center" title="50% Median: ${p50Text}">
          <div class="text-[9px] text-[#6b7280] font-sans leading-tight">50%</div>
          <div class="text-[11px] font-medium text-amber-300 whitespace-nowrap">${p50Text}</div>
        </div>
        <div class="rounded bg-[#101114] border border-[#282b33] px-1.5 py-0.5 min-w-0 flex flex-col items-center justify-center text-center" title="99% Unlucky: ${p99Text}${isNoob ? " (2× Pity Cap)" : ""}">
          <div class="text-[9px] text-[#6b7280] font-sans leading-tight">99%</div>
          <div class="text-[11px] font-medium text-red-400 whitespace-nowrap">${p99Text}</div>
        </div>
      </div>
    `;
  }

  const showRawNote =
    info.contended &&
    info.chance.isFinite() &&
    info.rawChance.gt(0) &&
    info.chance.div(info.rawChance).minus(1).abs().gt(0.0005);

  const dropsPerSec =
    bulk && bulk.gt(0) && info.hitsPerRoll
      ? info.hitsPerRoll
          .times(info.copiesPerSuccess)
          .times(runesPerSec)
          .div(bulk)
      : info.expectedRolls.gt(0)
        ? runesPerSec.div(info.expectedRolls).times(info.copiesPerSuccess)
        : new BigNumber(0);

  const rawCurrMax =
    drop.currmax != null
      ? Number(drop.currmax)
      : drop.currMax != null
        ? Number(drop.currMax)
        : NaN;
  const hasCurrMax = Number.isFinite(rawCurrMax) && rawCurrMax > 0;
  const maxLvlText =
    typeof drop.maxLevel === "number" && drop.maxLevel > 0
      ? formatGameNumber(drop.maxLevel, 0)
      : drop.maxLevel !== undefined &&
          drop.maxLevel !== null &&
          String(drop.maxLevel).trim() !== ""
        ? String(drop.maxLevel).trim()
        : "???";
  const unlockedDropMax =
    maxLvlText === "???" && runeStatsRuntime.unlockToken
      ? getUnlockedTrueMaxLevel(state.pack, drop.name)
      : null;
  const maxLvlLabel =
    unlockedDropMax && unlockedDropMax > 0
      ? `Max Lv. ${formatGameNumber(Math.floor(unlockedDropMax), 0)}`
      : maxLvlText === "???" && hasCurrMax
        ? `Max Lv. ??? (Curr ${formatGameNumber(Math.floor(rawCurrMax), 0)})`
        : `Max Lv. ${maxLvlText}`;
  const maxLvlHtml =
    (!isNoob || maxLvlText === "???") && maxLvlText
      ? `<span class="text-[10px] font-mono text-[#6b7280] leading-tight">${maxLvlLabel}</span>`
      : "";

  return `
    <div class="grid items-center px-2.5 py-2 gap-2 text-center ${isNoob ? "noobinial-row" : "hover:bg-[#1b1d24]"} transition" style="grid-template-columns: ${gridTemplate}">
      <div class="flex flex-col items-center justify-center min-w-0 text-center">
        <span class="rune-name-text text-base font-bold truncate max-w-full text-center" style="${getRuneColorStyle(drop)}" title="${drop.name}${!isNoob && maxLvlText ? ` (Max Lv. ${maxLvlText})` : ""}">${drop.name}</span>
        ${maxLvlHtml}
      </div>
      <div class="text-center font-mono text-xs ${isNoob ? "text-amber-200/70" : "text-[#6b7280]"} truncate tabular-nums" title="1/${info.baseOddsText}">
        1/${info.baseOddsText}
      </div>
      <div class="flex flex-col items-center justify-center font-mono text-xs min-w-0 tabular-nums text-center" title="1/${formatGameNumber(info.chance)}${info.capped ? " [CAP]" : ""}${showRawNote ? ` (raw 1/${formatGameNumber(info.rawChance)})` : ""}">
        <div class="flex items-center justify-center gap-1 min-w-0 max-w-full">
          <span class="truncate ${isNoob ? "noobinial-text font-semibold" : "text-[#d1d5db]"}">1/${formatGameNumber(info.chance)}</span>
          ${info.capped ? '<span class="text-[9px] font-medium px-1 rounded bg-[#252830] text-[#9ca3af] border border-[#323640] shrink-0">CAP</span>' : ""}
        </div>
        ${showRawNote ? `<span class="text-[10px] text-[#6b7280] leading-tight truncate max-w-full">raw 1/${formatGameNumber(info.rawChance)}</span>` : ""}
      </div>
      ${etaCellHtml}
      <div class="text-center font-mono text-xs min-w-0 tabular-nums" title="${dropsPerSec.gte(1) ? `${formatGameNumber(dropsPerSec)} /s` : "Less than 1/s"}">
        ${
          dropsPerSec.gte(1)
            ? `<span class="text-[#d1d5db]">${formatGameNumber(dropsPerSec)}/s</span>`
            : `<span class="text-[#6b7280]/50 select-none">—</span>`
        }
      </div>
    </div>
  `;
}

// =========================================================================
// TARGET LEVEL & COPIES CALCULATOR (uses active Realm/Pack & category RPS)
// =========================================================================
function xceilRuneCopies(v) {
  const adj = v - 1e-6;
  const f = Math.floor(adj);
  return f === adj ? f : f + 1;
}

// Exact game formula (Runes.rarityCountForLevel)
function getCopiesForRuneLevel(drop, level) {
  const e = Number(drop && drop.levelScale);
  const start =
    drop && drop.startAt !== undefined && drop.startAt !== null
      ? Number(drop.startAt)
      : 1;
  const lvl = Number(level);
  if (!(lvl > 0) || !(e > 0)) return new BigNumber(0);

  if (start <= 1) {
    const L1 = Math.log10(lvl) / e;
    return L1 > 15
      ? BigNumber.fromLog10(L1)
      : new BigNumber(xceilRuneCopies(Math.pow(lvl, 1 / e)));
  }
  if (lvl <= 1) return new BigNumber(1);
  if (lvl <= 2) return new BigNumber(start);
  const L2 = Math.log10(lvl - 1) / e + Math.log10(start);
  return L2 > 15
    ? BigNumber.fromLog10(L2)
    : new BigNumber(xceilRuneCopies(Math.pow(lvl - 1, 1 / e) * start));
}

// Exact game formula (Runes.rarityLevelFromCount)
function getRuneLevelFromCopies(drop, copiesBN) {
  const c = BigNumber.from(copiesBN);
  if (!c.gt(0)) return 0;
  const e = Number(drop && drop.levelScale);
  const effectiveMax = getEffectiveRuneMaxLevel(drop);
  const maxLvl = effectiveMax.maxLevel || Infinity;
  if (!(e > 0)) return 0;
  const start =
    drop && drop.startAt !== undefined && drop.startAt !== null
      ? Number(drop.startAt)
      : 1;

  let lvl;
  if (start <= 1) {
    const L = c.log10() * e;
    lvl = L > 15 ? maxLvl : Math.floor(Math.pow(10, L) * (1 + 1e-12) + 1e-6);
  } else if (c.lt(1)) {
    lvl = 0;
  } else if (c.lt(start)) {
    lvl = 1;
  } else {
    const L = (c.log10() - Math.log10(start)) * e;
    lvl =
      L > 15 ? maxLvl : Math.floor(Math.pow(10, L) * (1 + 1e-12) + 1e-6) + 1;
  }
  return Math.min(lvl, maxLvl);
}

// =========================================================================
// RUNE VIEWER — EXTERNAL STATS HOOK & UNSET MAX-LEVEL RULE
// =========================================================================
// Keep raw rune stat/boost data OUT of the public GitHub repository.
// Point `endpoint` to your own private/proxied API (e.g. a Cloudflare Worker
// or serverless function) that returns either:
//   1) Full dataset: { runes: { [pack]: { rarities: { [name]: { boosts, maxLevel?, maxHidden? } } } }, colors?: { cur?: {...} } }
//   2) Per-rune response (when perRuneQuery: true): { boosts: [[cur, op, perLevel, cap?], ...], maxLevel?, maxHidden?, colors?: { cur?: {...} } }
const RUNE_STATS_CONFIG = {
  endpoint: "https://rune-stats-api.niroxed.workers.dev/",
  perRuneQuery: true,
};

const RV_KEY_DIGEST =
  "7458ed49462c3f92fb16788e67be644712c519993bccb26bbf06dbce3fa0f454";
const RV_SESSION_TOKEN_KEY = "nrs_ext_tok";
const RV_SESSION_MAP_KEY = "nrs_ext_map";

const runeStatsRuntime = {
  data: null,
  perRuneCache: {},
  status: "idle", // "idle" | "loading" | "ready" | "unconfigured" | "error"
  inFlightFull: null,
  inFlightKeys: {},
  unlockToken: (() => {
    try {
      return sessionStorage.getItem(RV_SESSION_TOKEN_KEY) || "";
    } catch (e) {
      return "";
    }
  })(),
  unlockedMaxLevels: (() => {
    try {
      const raw = sessionStorage.getItem(RV_SESSION_MAP_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  })(),
};

function getUnlockedTrueMaxLevel(packName, dropName) {
  const map = runeStatsRuntime.unlockedMaxLevels;
  if (!runeStatsRuntime.unlockToken || !map || !dropName) return null;
  const packAliases = {
    awakend: "awakened",
    colloseum: "colosseum",
    altantis: "atlantis",
  };
  let packObj = map[packName];
  if (!packObj && packName) {
    const tp =
      packAliases[normalizeLookupKey(packName)] || normalizeLookupKey(packName);
    for (const [k, v] of Object.entries(map)) {
      const nk = packAliases[normalizeLookupKey(k)] || normalizeLookupKey(k);
      if (nk === tp) {
        packObj = v;
        break;
      }
    }
  }
  if (!packObj) return null;
  if (packObj[dropName] != null) return Number(packObj[dropName]);
  const tr = normalizeLookupKey(dropName);
  for (const [k, v] of Object.entries(packObj)) {
    if (normalizeLookupKey(k) === tr) return Number(v);
  }
  return null;
}

const UNSET_MAX_PRIORITY_CURRENCIES = new Set([
  "runebulk",
  "runeluck",
  "prism",
]);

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
  chariotnoobpower: "ffff00,0189f7",
  chariotstrength: "55557f,ff0000",
  chips: "dfe1e4,929298",
  christmasrunebulk: "ffaa00,ad7300",
  christmasruneluck: "00ff00,00aa00",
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
  gem: "ff01ff,ab00be",
  ghost: "37b9ff,96dbff",
  gifts: "ff557f,ffaa00",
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
  souls: "245de3,368cff",
  spacepoints: "bf22ff,7016ff",
  spellbulk: "00ff00@0.000,ac7300@0.607,763b00@1.000",
  spellluck: "00ff00@0.000,005500@0.600,004c00@1.000",
  spells: "10d504,16af11",
  spiritorbs: "6ffdc4,00c474",
  spookyoof: "e9f2f9,acdaee",
  starlight: "fb831d,f99e06",
  stars: "ffe70d,ff5000",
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

function getActiveRuneStatsEndpoint() {
  if (RUNE_STATS_CONFIG.endpoint && RUNE_STATS_CONFIG.endpoint.trim()) {
    return RUNE_STATS_CONFIG.endpoint.trim();
  }
  try {
    const override = localStorage.getItem("noob_rune_sim_stats_endpoint");
    if (override && override.trim()) return override.trim();
  } catch (e) {}
  return "";
}

function getBoostCapLevel(boost) {
  if (!Array.isArray(boost)) return null;
  const per = Number(boost[2]);
  const cap = boost[3] != null ? Number(boost[3]) : null;
  if (!(per > 0) || !(cap > 0) || !isFinite(cap)) return null;
  return Math.max(1, Math.ceil(cap / per - 1e-9));
}

function findInRuneStatsDataset(dataset, packName, dropName) {
  if (!dataset || !dataset.runes || typeof dataset.runes !== "object") {
    return null;
  }
  const packAliases = {
    awakened: "awakend",
    awakend: "awakened",
    colosseum: "colloseum",
    colloseum: "colosseum",
    atlantis: "altantis",
  };
  const dropAliases = {
    expliot: "exploit",
    exploit: "expliot",
  };

  const targetPackNorm = normalizeLookupKey(packName);
  const targetDropNorm = normalizeLookupKey(dropName);

  let packEntry = dataset.runes[packName] || null;
  if (!packEntry) {
    const altPack = packAliases[targetPackNorm];
    for (const [k, v] of Object.entries(dataset.runes)) {
      const kn = normalizeLookupKey(k);
      if (kn === targetPackNorm || (altPack && kn === altPack)) {
        packEntry = v;
        break;
      }
    }
  }
  if (!packEntry || !packEntry.rarities) return null;

  let rarityEntry = packEntry.rarities[dropName] || null;
  if (!rarityEntry) {
    const altDrop = dropAliases[targetDropNorm];
    for (const [k, v] of Object.entries(packEntry.rarities)) {
      const kn = normalizeLookupKey(k);
      if (kn === targetDropNorm || (altDrop && kn === altDrop)) {
        rarityEntry = v;
        break;
      }
    }
  }
  if (!rarityEntry) return null;
  return {
    boosts: Array.isArray(rarityEntry.boosts) ? rarityEntry.boosts : [],
    maxLevel: rarityEntry.maxLevel,
    maxHidden: Boolean(rarityEntry.maxHidden),
    colors: dataset.colors || null,
  };
}

function getRuneStatsEntry(packName, drop) {
  if (!drop) return null;
  if (Array.isArray(drop.boosts)) {
    return {
      boosts: drop.boosts,
      maxLevel: drop.maxLevel,
      maxHidden: Boolean(drop.maxHidden),
      colors: null,
    };
  }
  const cacheKey = `${packName}::${drop.name}`;
  if (runeStatsRuntime.perRuneCache[cacheKey]) {
    return runeStatsRuntime.perRuneCache[cacheKey];
  }
  const dataset =
    runeStatsRuntime.data ||
    (typeof window !== "undefined" && window.RUNE_STATS_DATA) ||
    null;
  if (dataset) {
    return findInRuneStatsDataset(dataset, packName, drop.name);
  }
  return null;
}

function ensureRuneStatsLoaded(packName, drop) {
  if (!drop) return;
  if (getRuneStatsEntry(packName, drop)) {
    runeStatsRuntime.status = "ready";
    return;
  }
  const endpoint = getActiveRuneStatsEndpoint();
  if (!endpoint) {
    runeStatsRuntime.status = "unconfigured";
    return;
  }

  if (RUNE_STATS_CONFIG.perRuneQuery) {
    const cacheKey = `${packName}::${drop.name}`;
    if (runeStatsRuntime.inFlightKeys[cacheKey]) return;
    runeStatsRuntime.status = "loading";
    const sep = endpoint.includes("?") ? "&" : "?";
    const url = `${endpoint}${sep}pack=${encodeURIComponent(packName)}&rune=${encodeURIComponent(drop.name)}`;
    const fetchHeaders = runeStatsRuntime.unlockToken
      ? { "X-Unlock-Token": runeStatsRuntime.unlockToken }
      : undefined;
    runeStatsRuntime.inFlightKeys[cacheKey] = fetch(
      url,
      fetchHeaders ? { headers: fetchHeaders } : undefined,
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        runeStatsRuntime.perRuneCache[cacheKey] = {
          boosts: Array.isArray(json && json.boosts) ? json.boosts : [],
          maxLevel: json && json.maxLevel,
          maxHidden: Boolean(json && json.maxHidden),
          colors: (json && json.colors) || null,
        };
        runeStatsRuntime.status = "ready";
        updateChanceCalculator();
      })
      .catch(() => {
        runeStatsRuntime.status = "error";
        updateChanceCalculator();
      })
      .finally(() => {
        delete runeStatsRuntime.inFlightKeys[cacheKey];
      });
    return;
  }

  if (runeStatsRuntime.inFlightFull || runeStatsRuntime.data) return;
  runeStatsRuntime.status = "loading";
  runeStatsRuntime.inFlightFull = fetch(endpoint)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((json) => {
      runeStatsRuntime.data = json;
      runeStatsRuntime.status = "ready";
      updateChanceCalculator();
    })
    .catch(() => {
      runeStatsRuntime.status = "error";
      updateChanceCalculator();
    })
    .finally(() => {
      runeStatsRuntime.inFlightFull = null;
    });
}

/**
 * Rule for all current and future runes:
 * If a rune's maxLevel has NOT been set (null/undefined/<=0 or maxHidden),
 * only allow/show levels from 1 up to whichever stat maxes LAST among
 * "Rune Bulk", "Rune Luck", or "Prism".
 */
function getEffectiveRuneMaxLevel(drop, statsInfo) {
  const info = statsInfo || getRuneStatsEntry(state.pack, drop);
  if (drop && runeStatsRuntime.unlockToken) {
    const unlockedMax =
      getUnlockedTrueMaxLevel(state.pack, drop.name) ||
      (info && !info.maxHidden && info.maxLevel != null
        ? Number(info.maxLevel)
        : NaN);
    if (Number.isFinite(unlockedMax) && unlockedMax > 0) {
      return {
        maxLevel: Math.floor(unlockedMax),
        isUnsetMax: false,
        currMax: null,
        derivedFrom: "unlocked",
      };
    }
  }
  const isUnknownMax =
    drop && typeof drop.maxLevel === "string" && drop.maxLevel.trim() === "???";
  const rawMax =
    !isUnknownMax && drop && drop.maxLevel != null
      ? Number(drop.maxLevel)
      : NaN;
  const isExplicitHidden =
    isUnknownMax ||
    Boolean(drop && drop.maxHidden) ||
    Boolean(info && info.maxHidden);
  const hasExplicitMax =
    !isExplicitHidden && Number.isFinite(rawMax) && rawMax > 0;

  if (hasExplicitMax) {
    return {
      maxLevel: Math.floor(rawMax),
      isUnsetMax: false,
      currMax: null,
      derivedFrom: null,
    };
  }

  // If maxLevel is unset or "???", honor currmax (highest level reached by players)
  // while keeping isUnsetMax: true so uncapped stats don't falsely show [MAX]
  const rawCurrMax =
    drop &&
    (drop.currmax != null
      ? Number(drop.currmax)
      : drop.currMax != null
        ? Number(drop.currMax)
        : NaN);
  if (Number.isFinite(rawCurrMax) && rawCurrMax > 0) {
    return {
      maxLevel: Math.floor(rawCurrMax),
      isUnsetMax: true,
      currMax: Math.floor(rawCurrMax),
      derivedFrom: "currmax",
    };
  }

  const boosts =
    (info && Array.isArray(info.boosts) && info.boosts) ||
    (drop && Array.isArray(drop.boosts) && drop.boosts) ||
    [];

  let lastCapLvl = 0;
  let lastCapCur = null;
  boosts.forEach((b) => {
    const normCur = normalizeLookupKey(b && b[0]);
    if (!UNSET_MAX_PRIORITY_CURRENCIES.has(normCur)) return;
    const capLvl = getBoostCapLevel(b);
    if (capLvl != null && capLvl > lastCapLvl) {
      lastCapLvl = capLvl;
      lastCapCur = b[0];
    }
  });

  if (lastCapLvl > 0) {
    return {
      maxLevel: lastCapLvl,
      isUnsetMax: true,
      currMax: null,
      derivedFrom: lastCapCur,
    };
  }

  return {
    maxLevel: 1,
    isUnsetMax: true,
    currMax: null,
    derivedFrom: null,
  };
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

function buildRuneViewerGtext(text, stopStr, extraClass = "") {
  const { grad, outline } = parseHexStopsToGradient(stopStr, 1);
  const safe = escapeHtmlText(text);
  return `<span class="rv-gtext${extraClass ? " " + extraClass : ""}" data-t="${safe}" style="--rv-g:${grad};--rv-go:${outline}"><span>${safe}</span></span>`;
}

function buildRuneCardBgGradient(drop) {
  const CARD_TINT = 79 / 255; // Matches the game's #4f4f4f card image tint
  const custom = drop && drop.color;
  if (Array.isArray(custom) && custom.length >= 1) {
    const stops = custom.map((entry, idx) => {
      const parts = String(entry).trim().split(/\s+/);
      const hex = parts[0].replace(/^#/, "");
      const pct =
        parts[1] ||
        (custom.length > 1
          ? `${Math.round((idx / (custom.length - 1)) * 1000) / 10}%`
          : "0%");
      const v = parseInt(hex, 16);
      const r = Number.isNaN(v)
        ? 79
        : Math.round(((v >> 16) & 255) * CARD_TINT);
      const g = Number.isNaN(v) ? 79 : Math.round(((v >> 8) & 255) * CARD_TINT);
      const b = Number.isNaN(v) ? 79 : Math.round((v & 255) * CARD_TINT);
      return `rgb(${r},${g},${b}) ${pct}`;
    });
    if (stops.length === 1) {
      const rgbOnly = stops[0].split(" ")[0];
      return `linear-gradient(180deg, ${rgbOnly} 0%, ${rgbOnly} 100%)`;
    }
    return `linear-gradient(180deg, ${stops.join(", ")})`;
  }
  return "linear-gradient(180deg, #4f4f4f, #343434)";
}

function formatRuneViewerBoost(boost, level) {
  const cur = boost[0];
  const op = boost[1];
  const per = Number(boost[2]);
  const cap = boost[3] != null ? Number(boost[3]) : null;
  const lvl = Math.max(1, Math.floor(Number(level) || 1));

  let rawVal = lvl * per;
  const capped = cap != null && isFinite(cap) && rawVal >= cap;
  if (capped) rawVal = cap;

  let text;
  if (op === "x") {
    const mult = 1 + rawVal;
    if (rawVal > 0 && rawVal < 0.01 && isFinite(rawVal)) {
      const d = Math.min(Math.max(Math.ceil(-Math.log10(rawVal)) + 1, 2), 4);
      text = "x" + mult.toFixed(d).replace(/0+$/, "").replace(/\.$/, "");
    } else if (mult < 1000) {
      text = "x" + mult.toFixed(2).replace(/\.?0+$/, "");
    } else {
      text = "x" + formatGameNumber(new BigNumber(mult), 2);
    }
  } else if (op === "+") {
    if (rawVal > 0 && rawVal < 0.01 && isFinite(rawVal)) {
      const d = Math.min(Math.max(Math.ceil(-Math.log10(rawVal)) + 1, 2), 4);
      text = "+" + rawVal.toFixed(d).replace(/0+$/, "").replace(/\.$/, "");
    } else if (rawVal < 1000) {
      text = "+" + rawVal.toFixed(2).replace(/\.?0+$/, "");
    } else {
      text = "+" + formatGameNumber(new BigNumber(rawVal), 2);
    }
  } else {
    text =
      rawVal < 1000
        ? rawVal.toFixed(2).replace(/\.?0+$/, "")
        : formatGameNumber(new BigNumber(rawVal), 2);
  }

  return { cur, op, text, capped };
}

function fitRuneViewerCard(cardEl) {
  if (!cardEl) return;
  const innerEl = cardEl.querySelector(".rune-viewer-inner");
  const boostsEl = cardEl.querySelector(".rune-viewer-boosts");
  const barEl = cardEl.querySelector(".rune-viewer-bar");
  if (!innerEl) return;

  cardEl.style.setProperty("--rv-fit", "1");
  const maxH = cardEl.clientHeight;
  if (!maxH) return;

  const items = boostsEl
    ? Array.from(boostsEl.querySelectorAll(".rune-viewer-boost"))
    : [];

  if (items.length > 0 && boostsEl) {
    // Match the exact horizontal width of the level bar
    const barW = barEl ? barEl.clientWidth : innerEl.clientWidth - 22;
    const targetW = Math.max(80, barW - 4);

    // Compute vertical budget available for the stat list below the level bar
    const innerStyle = window.getComputedStyle(innerEl);
    const padTop = parseFloat(innerStyle.paddingTop) || 12;
    const padBot = parseFloat(innerStyle.paddingBottom) || 12;
    const boostsRect = boostsEl.getBoundingClientRect();
    const innerRect = innerEl.getBoundingClientRect();
    const usedAbove = Math.max(0, boostsRect.top - innerRect.top);
    const availH = Math.max(60, maxH - usedAbove - padBot - 2);

    const gapPx = items.length >= 7 ? 2 : items.length >= 5 ? 3 : 4.5;
    cardEl.style.setProperty("--rv-gap", `${gapPx}px`);

    const perRowH =
      (availH - gapPx * Math.max(0, items.length - 1)) / items.length;
    const maxFontByH = Math.min(44, Math.max(9.5, perRowH / 1.18));
    const refSize = 24;

    // Fit each stat line individually to 1 line as wide as the level bar (up to maxFontByH)
    items.forEach((li) => {
      const lineEl = li.querySelector(".rune-viewer-boost-line") || li;
      li.style.fontSize = `${refSize}px`;
      const measuredW =
        lineEl.scrollWidth || lineEl.getBoundingClientRect().width;
      let nextSize = maxFontByH;
      if (measuredW > 0) {
        nextSize = Math.min(maxFontByH, refSize * (targetW / measuredW));
      }
      nextSize = Math.max(8.5, Math.floor(nextSize * 10) / 10);
      li.style.fontSize = `${nextSize}px`;

      // Fine-tune if text-stroke or font hinting still nudges past bar width
      const afterW = lineEl.scrollWidth || lineEl.getBoundingClientRect().width;
      if (afterW > targetW && nextSize > 8.5) {
        const adjusted = Math.max(
          8.5,
          Math.floor(nextSize * (targetW / afterW) * 10) / 10,
        );
        li.style.fontSize = `${adjusted}px`;
      }
    });
  }

  // Final vertical guard in case header + stats still overflow card height
  let fit = 1;
  while (innerEl.scrollHeight > maxH && fit > 0.65) {
    fit = Math.round((fit - 0.03) * 100) / 100;
    cardEl.style.setProperty("--rv-fit", String(fit));
    items.forEach((li) => {
      const cur = parseFloat(li.style.fontSize);
      if (cur > 8.5) {
        li.style.fontSize = `${Math.max(8.5, Math.round(cur * 0.96 * 10) / 10)}px`;
      }
    });
  }
}

function renderChanceCalcRuneViewer(drop, displayLevel, effectiveMaxInfo) {
  const outputRow = document.getElementById("chanceCalcOutputRow");
  const viewerWrap = document.getElementById("chanceCalcRuneViewerWrap");
  const cardEl = document.getElementById("chanceCalcRuneCard");
  const nameEl = document.getElementById("runeViewerName");
  const tierEl = document.getElementById("runeViewerTier");
  const oddsEl = document.getElementById("runeViewerOdds");
  const lvlTextEl = document.getElementById("runeViewerLvlText");
  const barFillEl = document.getElementById("runeViewerBarFill");
  const barTextEl = document.getElementById("runeViewerBarText");
  const boostsEl = document.getElementById("runeViewerBoosts");
  const statusEl = document.getElementById("runeViewerStatus");

  if (!outputRow || !viewerWrap || !cardEl) return;

  if (!state.viewRune || !drop) {
    outputRow.classList.remove("has-rune-viewer");
    viewerWrap.classList.add("hidden");
    return;
  }

  outputRow.classList.add("has-rune-viewer");
  viewerWrap.classList.remove("hidden");

  ensureRuneStatsLoaded(state.pack, drop);
  const statsInfo = getRuneStatsEntry(state.pack, drop);
  const maxInfo = effectiveMaxInfo || getEffectiveRuneMaxLevel(drop, statsInfo);
  const maxLvl = maxInfo.maxLevel || 1;
  const lvl = Math.max(
    1,
    Math.min(maxLvl, Math.floor(Number(displayLevel) || 1)),
  );

  cardEl.style.setProperty("--rv-bg", buildRuneCardBgGradient(drop));

  if (nameEl) nameEl.textContent = drop.name;

  const isNoob = drop.type === "NOOBINIAL";
  if (tierEl) {
    tierEl.innerHTML = buildRuneViewerGtext(
      isNoob ? "Noobinial" : "Basic",
      isNoob ? "ffff00,ffaa00,ffff00" : "ffffff,adadad",
    );
  }

  if (oddsEl) {
    oddsEl.innerHTML = buildRuneViewerGtext(`1/${drop.odds}`, "aaff00,aaff7f");
  }

  if (lvlTextEl) {
    lvlTextEl.textContent = `LVL ${lvl.toLocaleString("en-US")}`;
  }
  const isAtMaxLvl = lvl >= maxLvl;
  const copiesToNextBN = !isAtMaxLvl
    ? getCopiesForRuneLevel(drop, lvl + 1).minus(
        getCopiesForRuneLevel(drop, lvl),
      )
    : new BigNumber(0);
  if (barTextEl) {
    if (isAtMaxLvl) {
      barTextEl.textContent = maxInfo.isUnsetMax ? "0/???" : "MAX";
    } else {
      barTextEl.textContent = copiesToNextBN.gt(0)
        ? `0/${formatCopiesExactOrGame(copiesToNextBN)}`
        : "0/???";
    }
  }
  if (barFillEl) {
    const fillRatio = isAtMaxLvl && !maxInfo.isUnsetMax ? 1 : 0;
    barFillEl.style.setProperty("--rv-fill", String(fillRatio));
  }

  const boosts =
    statsInfo && Array.isArray(statsInfo.boosts) ? statsInfo.boosts : [];
  const curColorMap =
    (statsInfo && statsInfo.colors && statsInfo.colors.cur) || {};

  // Scale card vertical padding and gap gently based on stat count; fitRuneViewerCard sizes each 1-line stat to match the level bar
  const nStats = boosts.length;
  const boostGap = nStats >= 7 ? "2px" : nStats >= 5 ? "3px" : "4.5px";
  const padY = nStats >= 7 ? "9px" : nStats >= 5 ? "11px" : "14px";
  cardEl.style.setProperty("--rv-boost-base", "1rem");
  cardEl.style.setProperty("--rv-gap", boostGap);
  cardEl.style.setProperty("--rv-pad-y", padY);

  if (boostsEl) {
    if (boosts.length > 0) {
      boostsEl.innerHTML = boosts
        .map((b) => {
          const formatted = formatRuneViewerBoost(b, lvl);
          const done =
            formatted.capped || (!maxInfo.isUnsetMax && lvl >= maxLvl);
          const normCur = normalizeLookupKey(formatted.cur);
          const stopStr =
            curColorMap[formatted.cur] ||
            DEFAULT_CURRENCY_COLORS[normCur] ||
            "ffffff,d1d5db";
          const curSpan = buildRuneViewerGtext(
            formatRuneCurrencyLabel(formatted.cur),
            stopStr,
          );
          const maxTag = done ? '<i class="rune-viewer-max-tag">[MAX]</i>' : "";
          return `<li class="rune-viewer-boost"><span class="rune-viewer-boost-line">${escapeHtmlText(formatted.text)} ${curSpan}${maxTag}</span></li>`;
        })
        .join("");
    } else {
      boostsEl.innerHTML = "";
    }
  }

  if (statusEl) {
    if (boosts.length === 0) {
      if (runeStatsRuntime.status === "loading") {
        statusEl.textContent = "Loading rune stats…";
      } else if (runeStatsRuntime.status === "error") {
        statusEl.textContent = "Unable to load external rune stats.";
      } else if (runeStatsRuntime.status === "unconfigured") {
        statusEl.textContent =
          "Stats hidden from repo — set RUNE_STATS_CONFIG.endpoint to load.";
      } else {
        statusEl.textContent = "No stat data available for this rune.";
      }
      statusEl.classList.remove("hidden");
    } else {
      statusEl.textContent = "";
      statusEl.classList.add("hidden");
    }
  }

  fitRuneViewerCard(cardEl);
}

function getOrderedDropsForPack(packObj) {
  if (!packObj || !Array.isArray(packObj.drops)) return [];
  const basic = packObj.drops.filter((d) => d.type !== "NOOBINIAL");
  const noob = packObj.drops.filter((d) => d.type === "NOOBINIAL");
  return [...basic, ...noob];
}

function getTargetRuneStorageKey(packName, dropName) {
  return `${packName}::${dropName}`;
}

function loadSavedTargetInputsForDrop(drop) {
  if (!drop) return;
  const key = getTargetRuneStorageKey(state.pack, drop.name);
  const saved = state.targetLevelByRune[key] || {};
  state.chanceCalcCurrentLevelValue =
    saved.currLvl !== undefined ? String(saved.currLvl) : "0";
  const effectiveMaxInfo = getEffectiveRuneMaxLevel(drop);
  state.chanceCalcLevelValue =
    saved.targetLvl !== undefined
      ? String(saved.targetLvl)
      : effectiveMaxInfo.currMax
        ? String(effectiveMaxInfo.currMax)
        : effectiveMaxInfo.isUnsetMax
          ? "1"
          : String(effectiveMaxInfo.maxLevel);
  state.chanceCalcCurrentCopiesValue =
    saved.currCopies !== undefined ? String(saved.currCopies) : "0";
  state.chanceCalcCopiesValue =
    saved.targetCopies !== undefined ? String(saved.targetCopies) : "1";

  const currInp = document.getElementById("chanceCalcCurrentInput");
  const targetInp = document.getElementById("chanceCalcTargetInput");
  if (state.chanceCalcMode === "level") {
    if (currInp) currInp.value = state.chanceCalcCurrentLevelValue;
    if (targetInp) targetInp.value = state.chanceCalcLevelValue;
  } else {
    if (currInp) currInp.value = state.chanceCalcCurrentCopiesValue;
    if (targetInp) targetInp.value = state.chanceCalcCopiesValue;
  }
}

function persistTargetInputsForDrop(drop) {
  if (!drop) return;
  const key = getTargetRuneStorageKey(state.pack, drop.name);
  state.targetLevelByRune[key] = {
    currLvl: state.chanceCalcCurrentLevelValue,
    targetLvl: state.chanceCalcLevelValue,
    currCopies: state.chanceCalcCurrentCopiesValue,
    targetCopies: state.chanceCalcCopiesValue,
  };
  saveSettings();
}

function ensureValidChanceCalcSubrune(packObj) {
  const drops = getOrderedDropsForPack(packObj);
  if (drops.length === 0) {
    state.chanceCalcSubrune = null;
    return null;
  }
  const packKey = `${state.realm}::${state.pack}`;
  let selected = drops.find((d) => d.name === state.chanceCalcSubrune);
  if (!selected) {
    const remembered = state.selectedSubruneByPack[packKey];
    selected = drops.find((d) => d.name === remembered) || drops[0];
    state.chanceCalcSubrune = selected.name;
    state.selectedSubruneByPack[packKey] = selected.name;
    loadSavedTargetInputsForDrop(selected);
  }
  return selected;
}

function setChanceCalcMode(mode) {
  const nextMode = mode === "copies" ? "copies" : "level";
  const currInp = document.getElementById("chanceCalcCurrentInput");
  const targetInp = document.getElementById("chanceCalcTargetInput");
  if (state.chanceCalcMode === "level") {
    if (currInp) state.chanceCalcCurrentLevelValue = currInp.value;
    if (targetInp) state.chanceCalcLevelValue = targetInp.value;
  } else {
    if (currInp) state.chanceCalcCurrentCopiesValue = currInp.value;
    if (targetInp) state.chanceCalcCopiesValue = targetInp.value;
  }
  state.chanceCalcMode = nextMode;

  const packObj =
    RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
  const drop = ensureValidChanceCalcSubrune(packObj);

  if (nextMode === "level") {
    if (currInp) currInp.value = state.chanceCalcCurrentLevelValue || "0";
    if (targetInp) {
      const mInfo = drop
        ? getEffectiveRuneMaxLevel(drop)
        : { maxLevel: 1, isUnsetMax: false };
      targetInp.value =
        state.chanceCalcLevelValue ||
        (mInfo.currMax
          ? String(mInfo.currMax)
          : mInfo.isUnsetMax
            ? "1"
            : String(mInfo.maxLevel));
    }
  } else {
    if (currInp) currInp.value = state.chanceCalcCurrentCopiesValue || "0";
    if (targetInp) targetInp.value = state.chanceCalcCopiesValue || "1";
  }
  updateChanceCalculator();
}

function selectChanceCalcSubrune(dropName) {
  const packObj =
    RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
  const drops = getOrderedDropsForPack(packObj);
  const nextDrop = drops.find((d) => d.name === dropName);
  if (!nextDrop) return;

  state.chanceCalcSubrune = nextDrop.name;
  state.selectedSubruneByPack[`${state.realm}::${state.pack}`] = nextDrop.name;
  loadSavedTargetInputsForDrop(nextDrop);
  saveSettings();
  updateChanceCalculator();
}

function renderChanceCalcSubruneList(packObj, selectedDrop) {
  const listEl = document.getElementById("chanceCalcSubruneList");
  if (!listEl) return;
  const drops = getOrderedDropsForPack(packObj);
  listEl.innerHTML = "";
  drops.forEach((drop) => {
    const isActive = selectedDrop && drop.name === selectedDrop.name;
    const isNoob = drop.type === "NOOBINIAL";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(isActive));
    btn.className = isActive
      ? "px-2.5 py-1 rounded text-sm font-bold border transition cursor-pointer bg-amber-500/15 border-amber-500 shadow-[0_0_0_1px_rgba(245,158,11,0.25)]"
      : isNoob
        ? "px-2.5 py-1 rounded text-sm font-bold border transition cursor-pointer bg-amber-950/15 border-amber-500/30 hover:border-amber-400/60"
        : "px-2.5 py-1 rounded text-sm font-bold border transition cursor-pointer bg-[#101114] border-[#282b33] hover:border-[#434857] hover:bg-[#1b1d24]";
    const span = document.createElement("span");
    span.className = "rune-name-text text-sm";
    span.textContent = drop.name;
    span.setAttribute("style", getRuneColorStyle(drop));
    btn.appendChild(span);
    const tipMax = getEffectiveRuneMaxLevel(drop);
    btn.title =
      isNoob && !tipMax.isUnsetMax
        ? `${drop.name} (1/${drop.odds})`
        : tipMax.currMax
          ? `${drop.name} (1/${drop.odds} • Curr Max Lvl ${tipMax.currMax} / ???)`
          : `${drop.name} (1/${drop.odds} • Max Lvl ${tipMax.isUnsetMax ? "???" : tipMax.maxLevel})`;
    btn.addEventListener("click", () => selectChanceCalcSubrune(drop.name));
    listEl.appendChild(btn);
  });
}

function formatCopiesExactOrGame(bn) {
  return bn.lt(1000)
    ? String(Math.round(bn.toNumber()))
    : formatGameNumber(bn, 2);
}

function updateChanceCalculator() {
  const packObj =
    RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
  if (!packObj) return;

  const drop = ensureValidChanceCalcSubrune(packObj);
  renderChanceCalcSubruneList(packObj, drop);

  const rpsCategory = getRpsCategory(state.pack);
  const rpsBadgeEl = document.getElementById("chanceCalcRpsBadge");
  if (rpsBadgeEl) rpsBadgeEl.textContent = rpsCategory;

  const packLabelEl = document.getElementById("chanceCalcSubrunePackLabel");
  if (packLabelEl) packLabelEl.textContent = `${state.pack} Rune`;

  const isLevelMode = state.chanceCalcMode === "level";
  const btnLevel = document.getElementById("btnChanceModeLevel");
  const btnCopies = document.getElementById("btnChanceModeCopies");
  if (btnLevel && btnCopies) {
    btnLevel.setAttribute("aria-selected", String(isLevelMode));
    btnCopies.setAttribute("aria-selected", String(!isLevelMode));
    btnLevel.className = isLevelMode
      ? "px-2.5 py-1 rounded text-[11px] font-medium transition btn-primary"
      : "px-2.5 py-1 rounded text-[11px] font-medium transition text-[#9ca3af] hover:text-white";
    btnCopies.className = !isLevelMode
      ? "px-2.5 py-1 rounded text-[11px] font-medium transition btn-primary"
      : "px-2.5 py-1 rounded text-[11px] font-medium transition text-[#9ca3af] hover:text-white";
  }

  const currentLabelEl = document.getElementById("chanceCalcCurrentLabel");
  const currentWingEl = document.getElementById("chanceCalcCurrentWing");
  const currentInputEl = document.getElementById("chanceCalcCurrentInput");
  const targetLabelEl = document.getElementById("chanceCalcTargetLabel");
  const targetWingEl = document.getElementById("chanceCalcTargetWing");
  const targetInputEl = document.getElementById("chanceCalcTargetInput");
  const maxBtnEl = document.getElementById("btnChanceCalcMax");
  const titleEl = document.getElementById("chanceCalcTitle");
  const resultEl = document.getElementById("chanceCalcResult");
  const copiesSubEl = document.getElementById("chanceCalcCopiesSub");
  const detailsEl = document.getElementById("chanceCalcDetails");

  if (!drop || !targetInputEl || !currentInputEl) return;

  const effectiveMaxInfo = getEffectiveRuneMaxLevel(drop);
  const maxLvl = effectiveMaxInfo.maxLevel || 1;
  const maxLvlDisplay = effectiveMaxInfo.currMax
    ? `${formatGameNumber(effectiveMaxInfo.currMax, 0)} / ???`
    : effectiveMaxInfo.isUnsetMax
      ? "???"
      : formatGameNumber(maxLvl, 0);
  if (isLevelMode) {
    if (currentLabelEl)
      currentLabelEl.textContent = `Current Level (0–${maxLvlDisplay})`;
    if (currentWingEl) currentWingEl.textContent = "CURR";
    currentInputEl.placeholder = `0–${maxLvlDisplay}`;
    if (targetLabelEl)
      targetLabelEl.textContent = `Target Level (1–${maxLvlDisplay})`;
    if (targetWingEl) targetWingEl.textContent = "LVL";
    targetInputEl.placeholder = `1–${maxLvlDisplay}`;
    if (maxBtnEl) maxBtnEl.classList.remove("hidden");
  } else {
    if (currentLabelEl) currentLabelEl.textContent = "Current Copies";
    if (currentWingEl) currentWingEl.textContent = "CURR";
    currentInputEl.placeholder = "0, 10K, 500Qd";
    if (targetLabelEl) targetLabelEl.textContent = "Target Copies";
    if (targetWingEl) targetWingEl.textContent = "QTY";
    targetInputEl.placeholder = "e.g. 100, 50K, 984Qd";
    if (maxBtnEl) maxBtnEl.classList.add("hidden");
  }

  // Pull the respective RPS profile for the selected pack (Normal, Halloween, Prism, Thanksgiving, Football)
  syncCurrentInputsToRpsProfile();
  const profile = state.rpsProfiles[rpsCategory] || {
    bulk: "1",
    luck: "1",
    speed: "0.05",
  };
  const bulk = BigNumber.max(1, parseBigGameNumber(profile.bulk, 1).floor());
  const speed = Math.max(MIN_SPEED_SECONDS, parseFloat(profile.speed) || 0.05);
  const rawLuck = BigNumber.max(1, parseBigGameNumber(profile.luck, 1));
  const luck =
    rpsCategory === "Normal RPS" && state.forceLuckOne
      ? new BigNumber(1)
      : rawLuck;
  const activeRps = bulk.div(speed);

  const dropInfo = computeRuneChance(drop, luck, packObj, bulk);
  const runeChance = dropInfo.chance;
  const detailsText = `1/${formatGameNumber(runeChance)} chance at ${formatGameNumber(activeRps)} ${rpsCategory}`;

  const rawCurr = currentInputEl.value.trim();
  const rawTarget = targetInputEl.value.trim();
  let remainingCopies;
  let titleSuffix = "";
  let copiesSubText = "";
  let viewerDisplayLevel = 1;

  if (isLevelMode) {
    state.chanceCalcCurrentLevelValue = rawCurr;
    state.chanceCalcLevelValue = rawTarget;
    persistTargetInputsForDrop(drop);

    const parsedCurr =
      rawCurr === "" ? new BigNumber(0) : parseBigGameNumber(rawCurr, NaN);
    const parsedTarget = parseBigGameNumber(rawTarget, NaN);
    const currentLvl = parsedCurr.isFinite()
      ? Math.floor(parsedCurr.toNumber())
      : NaN;
    const targetLvl = parsedTarget.isFinite()
      ? Math.floor(parsedTarget.toNumber())
      : NaN;

    if (
      !rawTarget ||
      isNaN(currentLvl) ||
      isNaN(targetLvl) ||
      currentLvl < 0 ||
      targetLvl < 1
    ) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span>`;
      }
      resultEl.textContent = "Enter valid levels";
      if (copiesSubEl)
        copiesSubEl.textContent = `Current: 0–${maxLvlDisplay} • Target: 1–${maxLvlDisplay}`;
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(drop, 1, effectiveMaxInfo);
      return;
    }

    if (currentLvl > maxLvl || targetLvl > maxLvl) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span>`;
      }
      resultEl.textContent = `Max level is ${maxLvlDisplay}`;
      if (copiesSubEl)
        copiesSubEl.textContent = effectiveMaxInfo.isUnsetMax
          ? `Max level is ???`
          : `Enter levels up to ${maxLvlDisplay} (or click MAX)`;
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(drop, maxLvl, effectiveMaxInfo);
      return;
    }

    if (targetLvl < currentLvl) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span>`;
      }
      resultEl.textContent = "Travel back in time to achieve that";
      if (copiesSubEl)
        copiesSubEl.textContent = `Target level (${formatGameNumber(targetLvl, 0)}) is below current level (${formatGameNumber(currentLvl, 0)})`;
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(drop, targetLvl, effectiveMaxInfo);
      return;
    }

    viewerDisplayLevel = targetLvl;
    titleSuffix = ` • Lvl ${formatGameNumber(currentLvl, 0)} → Lvl ${formatGameNumber(targetLvl, 0)}${!effectiveMaxInfo.isUnsetMax && targetLvl === maxLvl ? " (MAX)" : ""}`;

    if (targetLvl === currentLvl) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span><span class="text-[#9ca3af] font-normal">${titleSuffix}</span>`;
      }
      resultEl.textContent = "0s (Already Reached)";
      if (copiesSubEl)
        copiesSubEl.textContent = `You are already at Level ${formatGameNumber(currentLvl, 0)}.`;
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(drop, targetLvl, effectiveMaxInfo);
      return;
    }

    const currCopies =
      currentLvl > 0
        ? getCopiesForRuneLevel(drop, currentLvl)
        : new BigNumber(0);
    const targetCopies = getCopiesForRuneLevel(drop, targetLvl);
    remainingCopies = BigNumber.max(0, targetCopies.minus(currCopies));

    const remFormatted = formatCopiesExactOrGame(remainingCopies);
    copiesSubText =
      currentLvl > 0
        ? `Needs ${remFormatted} more ${remainingCopies.eq(1) ? "copy" : "copies"} (${formatCopiesExactOrGame(targetCopies)} total)`
        : `Needs ${remFormatted} ${remainingCopies.eq(1) ? "copy" : "copies"}`;
  } else {
    state.chanceCalcCurrentCopiesValue = rawCurr;
    state.chanceCalcCopiesValue = rawTarget;
    persistTargetInputsForDrop(drop);

    const currCopies =
      rawCurr === ""
        ? new BigNumber(0)
        : parseBigGameNumber(rawCurr, NaN).floor();
    const targetCopies = parseBigGameNumber(rawTarget, 0).ceil();

    if (
      !rawTarget ||
      currCopies.isNaN() ||
      currCopies.lt(0) ||
      !targetCopies.gt(0)
    ) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span>`;
      }
      resultEl.textContent = "Enter valid copy amounts";
      if (copiesSubEl)
        copiesSubEl.textContent = "Target copies must be greater than zero.";
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(drop, 1, effectiveMaxInfo);
      return;
    }

    const currFormatted = formatCopiesExactOrGame(currCopies);
    const targetFormatted = formatCopiesExactOrGame(targetCopies);
    const reachedLvl = getRuneLevelFromCopies(drop, targetCopies);
    viewerDisplayLevel = Math.max(1, reachedLvl);
    titleSuffix = currCopies.gt(0)
      ? ` • ${currFormatted} → ${targetFormatted} Copies`
      : ` • ${targetFormatted} ${targetCopies.eq(1) ? "Copy" : "Copies"}`;

    if (targetCopies.lte(currCopies)) {
      if (titleEl) {
        titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span><span class="text-[#9ca3af] font-normal">${titleSuffix}</span>`;
      }
      resultEl.textContent = "0s (Already Reached)";
      const currReached = getRuneLevelFromCopies(drop, currCopies);
      if (copiesSubEl)
        copiesSubEl.textContent = `Already at ${currFormatted} copies (Level ${formatGameNumber(currReached, 0)} / ${maxLvlDisplay})`;
      if (detailsEl) detailsEl.textContent = "";
      renderChanceCalcRuneViewer(
        drop,
        Math.max(1, currReached),
        effectiveMaxInfo,
      );
      return;
    }

    remainingCopies = targetCopies.minus(currCopies);
    const remFormatted = formatCopiesExactOrGame(remainingCopies);
    const lvlInfo = `Reaches Level ${formatGameNumber(reachedLvl, 0)} / ${maxLvlDisplay}${!effectiveMaxInfo.isUnsetMax && reachedLvl >= maxLvl ? " (MAX)" : ""}`;
    copiesSubText = currCopies.gt(0)
      ? `Needs ${remFormatted} more ${remainingCopies.eq(1) ? "copy" : "copies"} • ${lvlInfo}`
      : lvlInfo;
  }

  const successesNeeded = getSuccessesNeeded(remainingCopies, packObj);
  const expectedBatches = getExpectedBatchesForHits(
    dropInfo.model,
    successesNeeded,
  );
  const totalSeconds = expectedBatches.times(speed);
  const primaryEta = totalSeconds.lt(0.5) ? "Instant" : formatEta(totalSeconds);

  if (titleEl) {
    titleEl.innerHTML = `<span class="rune-name-text text-base font-bold" style="${getRuneColorStyle(drop)}">${drop.name}</span><span class="text-[#9ca3af] font-normal">${titleSuffix}</span>`;
  }
  resultEl.textContent =
    primaryEta === "Forever"
      ? `Forever (${formatFullSacrificeTime(totalSeconds)})`
      : primaryEta;
  if (copiesSubEl) copiesSubEl.textContent = copiesSubText;
  if (detailsEl) detailsEl.textContent = "";
  renderChanceCalcRuneViewer(drop, viewerDisplayLevel, effectiveMaxInfo);
}

function populateSacrificeRuneDropdown() {
  const selectEl = document.getElementById("sacrificeRuneSelect");
  if (!selectEl || typeof SACRIFICE_RUNE_DATABASE === "undefined") return;
  selectEl.innerHTML = "";
  Object.keys(SACRIFICE_RUNE_DATABASE).forEach((runeKey) => {
    const entry = SACRIFICE_RUNE_DATABASE[runeKey];
    const opt = document.createElement("option");
    opt.value = runeKey;
    opt.textContent = entry.name;
    if (runeKey === state.sacrificeRune) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function selectSacrificeRune(runeKey) {
  if (
    typeof SACRIFICE_RUNE_DATABASE === "undefined" ||
    !SACRIFICE_RUNE_DATABASE[runeKey]
  )
    return;
  const prevSac = state.sacrificeRune;
  state.sacrificeRune = runeKey;
  const selectEl = document.getElementById("sacrificeRuneSelect");
  if (selectEl) selectEl.value = runeKey;
  syncSacrificeMinLevelOnRuneChange(prevSac, state.sacrificeRune);
  updateRuneSacrificeCalculator();
  closeSacrificePicker();
}

function renderSacrificePickerList(query = "") {
  const listEl = document.getElementById("sacrificePickerList");
  if (!listEl || typeof SACRIFICE_RUNE_DATABASE === "undefined") return;
  const cleanQuery = String(query || "")
    .trim()
    .toLowerCase();
  const keys = Object.keys(SACRIFICE_RUNE_DATABASE).filter((runeKey) => {
    if (!cleanQuery) return true;
    const entry = SACRIFICE_RUNE_DATABASE[runeKey];
    return (
      entry.name.toLowerCase().includes(cleanQuery) ||
      String(entry.pack || "")
        .toLowerCase()
        .includes(cleanQuery)
    );
  });

  if (keys.length === 0) {
    listEl.innerHTML =
      '<div class="text-xs text-[#6b7280] py-6 text-center">No matching sacrifice runes</div>';
    return;
  }

  listEl.innerHTML = "";
  keys.forEach((runeKey) => {
    const entry = SACRIFICE_RUNE_DATABASE[runeKey];
    const isActive = runeKey === state.sacrificeRune;
    const matched = findPackAndDropInDatabase(entry.pack, entry.dropName);
    const sacDrop = matched.drop || {
      name: entry.dropName,
      odds: entry.odds,
      type: entry.type,
    };
    const sacRpsCategory = getRpsCategory(entry.pack);
    const sacProfile = state.rpsProfiles[sacRpsCategory] || {
      bulk: "1",
      luck: "1",
      speed: "0.05",
    };
    const rawLuck = BigNumber.max(1, parseBigGameNumber(sacProfile.luck, 1));
    const luck =
      sacRpsCategory === "Normal RPS" && state.forceLuckOne
        ? new BigNumber(1)
        : rawLuck;
    const bulk = BigNumber.max(
      1,
      parseBigGameNumber(sacProfile.bulk, 1).floor(),
    );
    const dropInfo = computeRuneChance(sacDrop, luck, matched.packObj, bulk);
    const minLvl = entry.minLevel !== undefined ? entry.minLevel : 1;
    const maxLvl = entry.maxLevel || 100;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = isActive
      ? "picker-option-row picker-option-row-active"
      : "picker-option-row";
    btn.innerHTML = `
      <span class="rune-name-text text-lg sm:text-base font-bold truncate max-w-full text-center" style="${getRuneColorStyle(sacDrop)}">${entry.name}</span>
      <span class="text-[11px] text-[#6b7280] font-mono text-center">${entry.pack} • Lvl ${minLvl}–${maxLvl} • <span class="text-[#d1d5db]">1/${formatGameNumber(dropInfo.chance)}</span></span>
      ${isActive ? '<span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-400">✓</span>' : ""}
    `;
    btn.addEventListener("click", () => selectSacrificeRune(runeKey));
    listEl.appendChild(btn);
  });
}

function openSacrificePicker() {
  const modal = document.getElementById("sacrificePickerModal");
  if (!modal) return;
  const searchEl = document.getElementById("sacrificePickerSearch");
  if (searchEl) searchEl.value = "";
  renderSacrificePickerList("");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (searchEl && window.innerWidth >= 640) {
    searchEl.focus();
  }
}

function closeSacrificePicker() {
  const modal = document.getElementById("sacrificePickerModal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function applySavedSacrificeLevels(runeKey) {
  const entry = SACRIFICE_RUNE_DATABASE[runeKey];
  if (!entry) return;
  const currInput = document.getElementById("sacrificeCurrentLvl");
  const wantInput = document.getElementById("sacrificeWantedLvl");
  if (!currInput || !wantInput) return;
  const minLvl = entry.minLevel !== undefined ? entry.minLevel : 0;
  const maxLvl = entry.maxLevel || 100;
  const saved = state.sacrificeLevelsByRune[runeKey];
  if (saved) {
    if (saved.curr !== undefined) currInput.value = String(saved.curr);
    if (saved.want !== undefined) wantInput.value = String(saved.want);
  } else {
    currInput.value = String(minLvl);
    wantInput.value = String(Math.min(100, maxLvl));
  }
}

function syncSacrificeMinLevelOnRuneChange(prevRuneKey, nextRuneKey) {
  const currInput = document.getElementById("sacrificeCurrentLvl");
  const wantInput = document.getElementById("sacrificeWantedLvl");
  if (prevRuneKey && currInput && wantInput) {
    state.sacrificeLevelsByRune[prevRuneKey] = {
      curr: currInput.value,
      want: wantInput.value,
    };
  }
  applySavedSacrificeLevels(nextRuneKey);
  saveSettings();
}

function updateRuneSacrificeCalculator() {
  if (typeof SACRIFICE_RUNE_DATABASE === "undefined") return;
  const entry =
    SACRIFICE_RUNE_DATABASE[state.sacrificeRune] ||
    SACRIFICE_RUNE_DATABASE["Chronos Core"];
  if (!entry) return;

  // Sync current Player Stats inputs to state.rpsProfiles first
  syncCurrentInputsToRpsProfile();

  const minAllowed = entry.minLevel !== undefined ? entry.minLevel : 1;
  const maxAllowed = entry.maxLevel || 100;
  const currInput = document.getElementById("sacrificeCurrentLvl");
  const wantInput = document.getElementById("sacrificeWantedLvl");
  currInput.min = String(minAllowed);
  wantInput.min = String(minAllowed);
  currInput.max = String(maxAllowed);
  wantInput.max = String(maxAllowed);

  document.getElementById("sacrificeCurrLvlLabel").textContent =
    `Current Level (${minAllowed}–${maxAllowed})`;
  document.getElementById("sacrificeWantLvlLabel").textContent =
    `Wanted Level (${minAllowed}–${maxAllowed})`;
  document.getElementById("sacrificeLevelCapBadge").textContent =
    `Lvl ${minAllowed}–${maxAllowed}`;

  // Determine whether this sacrifice rune uses Prism RPS or Normal RPS
  const sacRpsCategory = getRpsCategory(entry.pack);
  const isPrismRune = sacRpsCategory === "Prism RPS";

  document
    .getElementById("sacrificePrismWarning")
    .classList.toggle("hidden", !isPrismRune);

  // Use Prism RPS from state.rpsProfiles['Prism RPS'] if it's a prism rune, otherwise active Player Stats RPS
  const sacProfile = state.rpsProfiles[sacRpsCategory] || {
    bulk: "1",
    luck: "1",
    speed: "0.05",
  };
  const bulk = BigNumber.max(1, parseBigGameNumber(sacProfile.bulk, 1).floor());
  const speed = Math.max(
    MIN_SPEED_SECONDS,
    parseFloat(sacProfile.speed) || 0.05,
  );
  const rawLuck = BigNumber.max(1, parseBigGameNumber(sacProfile.luck, 1));
  const luck =
    sacRpsCategory === "Normal RPS" && state.forceLuckOne
      ? new BigNumber(1)
      : rawLuck;
  const activeRps = bulk.div(speed);

  // Resolve the sacrifice rune in RUNE_DATABASE so shared-roll contention,
  // luck caps, bulk-aware pity, clones, and colors all use the new rune engine
  const matched = findPackAndDropInDatabase(entry.pack, entry.dropName);
  const sacPackObj = matched.packObj;
  const sacDrop = matched.drop || {
    name: entry.dropName,
    odds: entry.odds,
    type: entry.type,
  };

  const dropInfo = computeRuneChance(sacDrop, luck, sacPackObj, bulk);
  const runeChance = dropInfo.chance;

  const sacColorStyle = getRuneColorStyle(sacDrop);
  const headerLabelEl = document.getElementById("sacrificeRuneHeaderLabel");
  headerLabelEl.textContent = entry.name;
  headerLabelEl.className = "rune-name-text text-base font-bold";
  headerLabelEl.setAttribute("style", sacColorStyle);
  const pickerBtnNameEl = document.getElementById("sacrificePickerBtnName");
  if (pickerBtnNameEl) {
    pickerBtnNameEl.textContent = entry.name;
    pickerBtnNameEl.className = "rune-name-text text-base truncate font-bold";
    pickerBtnNameEl.setAttribute("style", sacColorStyle);
  }
  document.getElementById("sacrificeRuneOddsBadge").textContent =
    `1/${formatGameNumber(runeChance)}`;

  state.sacrificeLevelsByRune[state.sacrificeRune] = {
    curr: currInput.value,
    want: wantInput.value,
  };
  const rawCurr = parseInt(currInput.value, 10);
  const rawWant = parseInt(wantInput.value, 10);

  const etaTitleEl = document.getElementById("sacrificeEtaTitle");
  const etaResultEl = document.getElementById("sacrificeEtaResult");
  const etaExactSubEl = document.getElementById("sacrificeEtaExactSub");
  const etaDetailsEl = document.getElementById("sacrificeEtaDetails");

  if (isNaN(rawCurr) || isNaN(rawWant)) {
    etaTitleEl.textContent = "";
    etaResultEl.textContent = "Enter a valid level number";
    etaExactSubEl.textContent = "";
    if (etaDetailsEl) etaDetailsEl.textContent = "";
    return;
  }

  // Check if either level exceeds the rune's max possible level (500 for Chronos Core & Oblivion Sigil, 70 for Dragon Shard, 100 for all others)
  if (rawCurr > maxAllowed || rawWant > maxAllowed) {
    const overLvl = Math.max(rawCurr, rawWant);
    etaTitleEl.textContent = "";
    etaResultEl.textContent = `Hold on, let me open Roblox Studio and code Lvl ${overLvl} into the game first (Max is Lvl ${maxAllowed})`;
    etaExactSubEl.textContent = "";
    if (etaDetailsEl) etaDetailsEl.textContent = "";
    return;
  }

  // Check if wanted level is lower than current level (or < minAllowed)
  if (rawWant < rawCurr || rawCurr < minAllowed || rawWant < minAllowed) {
    etaTitleEl.textContent = "";
    etaResultEl.textContent = "Travel back in time to achieve that";
    etaExactSubEl.textContent = "";
    if (etaDetailsEl) etaDetailsEl.textContent = "";
    return;
  }

  const currentLvl = rawCurr;
  const wantedLvl = rawWant;

  if (wantedLvl === currentLvl) {
    etaTitleEl.textContent = `Level ${currentLvl} → Level ${wantedLvl}`;
    etaResultEl.textContent = "0s (Already Reached)";
    etaExactSubEl.textContent = `You are already at Lvl ${currentLvl}.`;
    if (etaDetailsEl) etaDetailsEl.textContent = "";
    return;
  }

  // Each entry.levels[lvl - minAllowed] is the exact requirement to upgrade from Level lvl to Level (lvl + 1)
  let cumulativeRunes = new BigNumber(0);
  for (let lvl = currentLvl; lvl < wantedLvl; lvl++) {
    const reqStr = entry.levels[lvl - minAllowed] || "0";
    cumulativeRunes = cumulativeRunes.plus(parseBigGameNumber(reqStr, 0));
  }

  const successesNeeded = getSuccessesNeeded(cumulativeRunes, sacPackObj);
  const expectedBatches = getExpectedBatchesForHits(
    dropInfo.model,
    successesNeeded,
  );
  const totalSeconds = expectedBatches.times(speed);
  const primaryEtaText = totalSeconds.lt(0.5)
    ? "Instant"
    : formatEta(totalSeconds);
  const exactTimeText = formatFullSacrificeTime(totalSeconds);
  const rangeDesc = `Lvl ${currentLvl} → Lvl ${wantedLvl}`;

  etaTitleEl.textContent = `Average Time (${rangeDesc})`;
  etaResultEl.textContent =
    primaryEtaText === "Forever"
      ? `Forever (${exactTimeText})`
      : primaryEtaText;
  etaExactSubEl.textContent = `Exact ETA: ${exactTimeText} • Needs ${formatGameNumber(cumulativeRunes)} ${entry.name} runes`;
  if (etaDetailsEl) etaDetailsEl.textContent = "";
}

function syncFriendBoostUI() {
  const isNormalRps = getRpsCategory(state.pack) === "Normal RPS";
  const fbSection = document.getElementById("friendBoostSection");
  const effReadout = document.getElementById("effectiveOutputReadout");
  if (fbSection) fbSection.classList.toggle("hidden", !isNormalRps);
  if (effReadout) effReadout.classList.toggle("hidden", isNormalRps);

  const currBadge = document.getElementById("currentFbBadge");
  if (currBadge) currBadge.textContent = `${state.currentFriendBoost}%`;

  const slider = document.getElementById("fbSliderInput");
  if (slider) slider.value = String(state.currentFriendBoost);

  const statusEl = document.getElementById("fbBaseStatusLabel");
  if (statusEl) {
    const profile = state.rpsProfiles["Normal RPS"];
    if (state.fbBaseNeedsReset) {
      statusEl.textContent = "Bulk changed — adjust FB slider & press Set";
      statusEl.className =
        "text-[10px] font-mono text-amber-400 font-semibold leading-tight";
    } else if (profile && profile.baseBulk != null && profile.baseFb != null) {
      statusEl.textContent = `Base: ${profile.baseBulk} @ ${profile.baseFb}% FB`;
      statusEl.className = "text-[10px] font-mono text-[#6b7280] leading-tight";
    } else {
      statusEl.textContent = "Set slider & press Set to lock base";
      statusEl.className = "text-[10px] font-mono text-[#6b7280] leading-tight";
    }
  }
}

function renderAll() {
  const { luck, rawLuck, bulk, rawBulk, speed } = getPlayerStats();
  const packObj = RUNE_DATABASE[state.realm].packs[state.pack];

  const rawRunesPerSec = rawBulk.div(speed);
  const runesPerSec = bulk.div(speed);
  const totalWeight = getTotalPoolWeight(packObj, luck);

  document.getElementById("parsedLuckLabel").textContent =
    `${formatGameNumber(luck)}×`;
  document.getElementById("btnBulkLabel").textContent = formatGameNumber(
    bulk,
    0,
  );

  const rpsCategory = getRpsCategory(state.pack);
  const catPrefix = getCategoryPrefix(state.pack);
  const isNormalRps = rpsCategory === "Normal RPS";
  const rpsCatLabelEl = document.getElementById("statRpsCategoryLabel");
  if (rpsCatLabelEl) {
    rpsCatLabelEl.textContent = rpsCategory;
  }
  const labelBulkEl = document.getElementById("labelRuneBulk");
  const labelLuckEl = document.getElementById("labelRuneLuck");
  const labelSpeedEl = document.getElementById("labelRuneSpeed");
  if (labelBulkEl) labelBulkEl.textContent = `${catPrefix} Rune Bulk`;
  if (labelLuckEl) labelLuckEl.textContent = `${catPrefix} Rune Luck (×)`;
  if (labelSpeedEl) labelSpeedEl.textContent = `${catPrefix} Rune Speed (s)`;
  const runeLuckRowEl = document.getElementById("runeLuckRow");
  const btnForceLuckOneEl = document.getElementById("btnForceLuckOne");
  if (runeLuckRowEl && btnForceLuckOneEl) {
    if (isNormalRps) {
      runeLuckRowEl.className = "w-full flex flex-col gap-1.5";
      btnForceLuckOneEl.classList.remove("hidden");
      if (state.forceLuckOne) {
        btnForceLuckOneEl.textContent = "Luck = 1: ON";
        btnForceLuckOneEl.className =
          "w-full px-2 py-1 text-[11px] font-mono font-semibold btn-primary text-center";
      } else {
        btnForceLuckOneEl.textContent = "Luck = 1: OFF";
        btnForceLuckOneEl.className =
          "w-full px-2 py-1 text-[11px] font-mono font-medium btn-secondary text-[#9ca3af] text-center";
      }
    } else {
      runeLuckRowEl.className = "w-full flex flex-col";
      btnForceLuckOneEl.classList.add("hidden");
    }
  }
  updateRuneLuckWarning(packObj, rawLuck, state.forceLuckOne, rpsCategory);
  document.getElementById("statRunesPerSec").textContent =
    `${formatGameNumber(runesPerSec)} /s`;
  const rawRpsEl = document.getElementById("statRawRunesPerSec");
  if (rawRpsEl) rawRpsEl.textContent = `${formatGameNumber(rawRunesPerSec)} /s`;
  const fbRpsEl = document.getElementById("statFbBoostedRunesPerSec");
  if (fbRpsEl) fbRpsEl.textContent = `${formatGameNumber(runesPerSec)} /s`;
  syncFriendBoostUI();
  document.getElementById("statBasicLuckMulti").textContent =
    `${formatGameNumber(luck)}×`;

  document.getElementById("simRunesOpened").textContent = formatGameNumber(
    state.sim.runesOpened,
    0,
  );
  document.getElementById("simTimeElapsed").textContent = formatEta(
    state.sim.timeElapsed,
  );
  const simNoobEl = document.getElementById("simNoobinialsPulled");
  if (simNoobEl) {
    simNoobEl.textContent = formatGameNumber(state.sim.noobinialsPulled, 0);
  }
  const simRarestEl = document.getElementById("simRarestDrop");
  if (simRarestEl) {
    simRarestEl.textContent = state.sim.rarestDropName || "None yet";
  }

  // Build cumulative rolled runes list across all rolls in the session
  const allRolledRunes = packObj.drops
    .filter((drop) => (state.sim.inventory[drop.name] || 0) > 0)
    .map((drop) => {
      const info = computeRuneChance(drop, luck, packObj, bulk);
      return {
        drop,
        name: drop.name,
        count: state.sim.inventory[drop.name],
        type: drop.type,
        chance: info.chance,
        capped: info.capped,
      };
    });

  const showcase = document.getElementById("latestDropsShowcase");
  if (allRolledRunes.length > 0) {
    document.getElementById("lastBatchSummary").textContent =
      `${allRolledRunes.length} / ${packObj.drops.length} runes unlocked`;

    // Identify the rarest 3 rolled runes (highest effective odds denominator)
    const rarest3Names = new Set(
      [...allRolledRunes]
        .sort((a, b) =>
          b.chance.gt(a.chance) ? 1 : b.chance.lt(a.chance) ? -1 : 0,
        )
        .slice(0, 3)
        .map((r) => r.name),
    );

    showcase.innerHTML = allRolledRunes
      .map((d) => {
        const isNoob = d.type === "NOOBINIAL";
        const showMilestones = rarest3Names.has(d.name);
        const firstM = state.sim.firstRoll && state.sim.firstRoll[d.name];
        const latestM = state.sim.latestRoll && state.sim.latestRoll[d.name];
        const hasMilestones = Boolean(showMilestones && (firstM || latestM));
        const milestoneHtml = hasMilestones
          ? `
          <div class="w-full pt-1 mt-0.5 border-t border-[#282b33] space-y-0.5 text-[10px] font-mono text-[#9ca3af] leading-tight">
            ${firstM ? `<div class="whitespace-nowrap truncate">First roll at ${formatGameNumber(firstM.rolls, 0)} | ${formatEta(firstM.time)}</div>` : ""}
            ${latestM ? `<div class="whitespace-nowrap truncate">Latest roll at ${formatGameNumber(latestM.rolls, 0)} | ${formatEta(latestM.time)}</div>` : ""}
          </div>
        `
          : "";
        return `
        <div class="${hasMilestones ? "col-span-full px-2.5 py-1.5" : "px-1.5 py-1"} rounded border flex flex-col items-center justify-center text-center gap-0.5 ${
          isNoob
            ? "bg-amber-950/20 border-amber-500/40"
            : "bg-[#181a1f] border-[#282b33]"
        }">
          <div class="flex items-center justify-center gap-1.5 max-w-full">
            <span class="rune-name-text text-base font-bold truncate text-center" style="${getRuneColorStyle(d.drop)}" title="${d.name}">${d.name}</span>
            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#252830] text-[#d1d5db] shrink-0">+${formatGameNumber(d.count, 0)}</span>
          </div>
          ${milestoneHtml}
        </div>
      `;
      })
      .join("");
  } else {
    document.getElementById("lastBatchSummary").textContent = "Ready to roll";
    showcase.innerHTML = `
      <div class="col-span-full flex items-center justify-center text-center text-xs text-[#6b7280] py-3 border border-dashed border-[#282b33] rounded">
        No rolls recorded in this session
      </div>
    `;
  }

  document.getElementById("packHeaderLabel").textContent = `${state.pack} Rune`;
  const basicDrops = packObj.drops.filter((d) => d.type !== "NOOBINIAL");
  const noobinialDrops = packObj.drops.filter((d) => d.type === "NOOBINIAL");
  const orderedDrops = [...basicDrops, ...noobinialDrops];

  const isLuckMode = state.etaMode === "luck";
  const headerEl = document.getElementById("runeTableHeaders");
  if (headerEl) {
    headerEl.style.gridTemplateColumns = isLuckMode
      ? "minmax(0, 1.2fr) minmax(0, 0.75fr) minmax(0, 0.9fr) minmax(0, 2.35fr) minmax(0, 0.95fr)"
      : "minmax(0, 1.45fr) minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 1.05fr) minmax(0, 1.1fr)";
  }
  const modeTextEl = document.getElementById("etaModeBtnText");
  if (modeTextEl) {
    modeTextEl.textContent = isLuckMode ? "Luck" : "Math";
  }

  const combinedListEl = document.getElementById("combinedRunesList");
  combinedListEl.innerHTML = orderedDrops
    .map((d) => renderRuneRow(d, luck, runesPerSec, packObj, bulk))
    .join("");

  updateChanceCalculator();
  updateRuneSacrificeCalculator();
  saveSettings(); // Automatically save settings on state change/render
}

// =========================================================================
// 7. AUTO-OPEN & CONTROLS
// =========================================================================
function stopAutoOpen() {
  if (state.autoOpenTimer) {
    clearInterval(state.autoOpenTimer);
    state.autoOpenTimer = null;
  }
  state.isAutoOpening = false;
  document.getElementById("autoBtnText").textContent = "Start Auto-Open";
  const pill = document.getElementById("simStatusPill");
  pill.textContent = "IDLE";
  pill.className =
    "text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#101114] text-[#9ca3af] border border-[#282b33] text-center";
}

function startAutoOpen() {
  stopAutoOpen();
  state.isAutoOpening = true;
  document.getElementById("autoBtnText").textContent = "Stop Auto-Open";
  const pill = document.getElementById("simStatusPill");
  pill.textContent = "RUNNING";
  pill.className =
    "text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40 text-center";

  let remainderBatches = 0;
  state.autoOpenTimer = setInterval(() => {
    const { speed } = getPlayerStats();
    const batchesThisTick = 0.1 / speed + remainderBatches;
    const wholeBatches = Math.floor(batchesThisTick);
    remainderBatches = batchesThisTick - wholeBatches;
    if (wholeBatches >= 1) {
      executeSimulatedBatches(wholeBatches);
    }
  }, 100);
}

function resetSession() {
  stopAutoOpen();
  state.sim = {
    runesOpened: 0,
    timeElapsed: 0,
    noobinialsPulled: 0,
    rarestDropName: null,
    rarestDropBaseOdds: new BigNumber(0),
    inventory: {},
    pity: {},
    firstRoll: {},
    latestRoll: {},
  };
  renderAll();
}

window.addEventListener("DOMContentLoaded", () => {
  loadSettings(); // Load cached data before initializing UI

  if (typeof RUNE_DATABASE !== "undefined") {
    populateRealmAndPackDropdowns();
    if (typeof SACRIFICE_RUNE_DATABASE !== "undefined") {
      populateSacrificeRuneDropdown();
      applySavedSacrificeLevels(state.sacrificeRune);
    }

    // Ensure UI selection matches loaded state
    document.getElementById("realmSelect").value = state.realm;
    populatePackDropdown();
    document.getElementById("runePackSelect").value = state.pack;
    const initPackObj =
      RUNE_DATABASE[state.realm] &&
      RUNE_DATABASE[state.realm].packs[state.pack];
    const initDrop = ensureValidChanceCalcSubrune(initPackObj);
    if (initDrop) loadSavedTargetInputsForDrop(initDrop);

    renderAll();
  }

  const chanceCurrentInput = document.getElementById("chanceCalcCurrentInput");
  if (chanceCurrentInput) {
    chanceCurrentInput.addEventListener("input", updateChanceCalculator);
  }
  const chanceTargetInput = document.getElementById("chanceCalcTargetInput");
  if (chanceTargetInput) {
    chanceTargetInput.addEventListener("input", updateChanceCalculator);
  }
  const btnChanceModeLevel = document.getElementById("btnChanceModeLevel");
  if (btnChanceModeLevel) {
    btnChanceModeLevel.addEventListener("click", () =>
      setChanceCalcMode("level"),
    );
  }
  const btnChanceModeCopies = document.getElementById("btnChanceModeCopies");
  if (btnChanceModeCopies) {
    btnChanceModeCopies.addEventListener("click", () =>
      setChanceCalcMode("copies"),
    );
  }
  const btnChanceCalcMax = document.getElementById("btnChanceCalcMax");
  if (btnChanceCalcMax) {
    btnChanceCalcMax.addEventListener("click", () => {
      const packObj =
        RUNE_DATABASE[state.realm] &&
        RUNE_DATABASE[state.realm].packs[state.pack];
      const drop = ensureValidChanceCalcSubrune(packObj);
      if (!drop) return;
      state.chanceCalcLevelValue = String(
        getEffectiveRuneMaxLevel(drop).maxLevel,
      );
      if (chanceTargetInput) {
        chanceTargetInput.value = state.chanceCalcLevelValue;
      }
      updateChanceCalculator();
    });
  }
  const viewRuneToggle = document.getElementById("chanceCalcViewRuneToggle");
  if (viewRuneToggle) {
    viewRuneToggle.checked = Boolean(state.viewRune);
    viewRuneToggle.addEventListener("change", () => {
      state.viewRune = Boolean(viewRuneToggle.checked);
      saveSettings();
      updateChanceCalculator();
    });
  }
  updateChanceCalculator();

  document.getElementById("realmSelect").addEventListener("change", (e) => {
    syncCurrentInputsToRpsProfile();
    state.realm = e.target.value;
    populatePackDropdown();
    state.pack = document.getElementById("runePackSelect").value;
    applyRpsProfileForCurrentPack();
    resetSession();
  });

  document.getElementById("runePackSelect").addEventListener("change", (e) => {
    syncCurrentInputsToRpsProfile();
    state.pack = e.target.value;
    applyRpsProfileForCurrentPack();
    resetSession();
  });

  ["runeLuckInput", "runeBulkInput", "runeSpeedInput"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderAll);
  });

  document.getElementById("btnForceLuckOne").addEventListener("click", () => {
    state.forceLuckOne = !state.forceLuckOne;
    renderAll();
  });

  document.getElementById("btnOpenSingle").addEventListener("click", () => {
    executeSimulatedBatches(1);
  });

  document.getElementById("btnToggleAuto").addEventListener("click", () => {
    if (state.isAutoOpening) stopAutoOpen();
    else startAutoOpen();
  });

  document.querySelectorAll(".warp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sec = parseFloat(btn.getAttribute("data-warp-sec")) || 60;
      const { speed } = getPlayerStats();
      const batches = Math.max(1, Math.floor(sec / speed));
      executeSimulatedBatches(batches);
    });
  });

  document
    .getElementById("btnResetSim")
    .addEventListener("click", resetSession);

  document.getElementById("etaModeToggleBtn").addEventListener("click", () => {
    state.etaMode = state.etaMode === "math" ? "luck" : "math";
    renderAll();
  });

  document
    .getElementById("sacrificeRuneSelect")
    .addEventListener("change", (e) => {
      selectSacrificeRune(e.target.value);
    });

  const btnOpenSacPicker = document.getElementById("btnOpenSacrificePicker");
  if (btnOpenSacPicker) {
    btnOpenSacPicker.addEventListener("click", openSacrificePicker);
  }
  const btnCloseSacPicker = document.getElementById("btnCloseSacrificePicker");
  if (btnCloseSacPicker) {
    btnCloseSacPicker.addEventListener("click", closeSacrificePicker);
  }
  const sacBackdrop = document.getElementById("sacrificePickerBackdrop");
  if (sacBackdrop) {
    sacBackdrop.addEventListener("click", closeSacrificePicker);
  }
  const sacSearch = document.getElementById("sacrificePickerSearch");
  if (sacSearch) {
    sacSearch.addEventListener("input", (e) => {
      renderSacrificePickerList(e.target.value);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("sacrificePickerModal");
      if (modal && !modal.classList.contains("hidden")) {
        closeSacrificePicker();
      }
    }
  });

  ["sacrificeCurrentLvl", "sacrificeWantedLvl"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      updateRuneSacrificeCalculator();
      saveSettings();
    });
  });

  // =====================================================================
  // 8. PRISM MODE LOGIC & EVENT LISTENERS
  // =====================================================================
  const runeModeGrid = document.getElementById("runeModeGrid");
  const prismModeGrid = document.getElementById("prismModeGrid");
  const btnModeRune = document.getElementById("btnModeRune");
  const btnModePrism = document.getElementById("btnModePrism");

  function parsePrismNumberAllowZero(str, fallback = 0) {
    if (typeof str === "number")
      return isFinite(str) && str >= 0 ? str : fallback;
    if (str === null || str === undefined) return fallback;
    const clean = String(str).trim().replace(/,/g, "");
    if (!clean) return fallback;
    if (Number(clean) === 0) return 0;
    return parseGameNumber(clean, fallback);
  }

  // Supports s, m, h, d, w and combined strings like "2d 4h" (= 52hrs), "1w 2d", "1h 30m 15s"
  function parsePrismTimeInput(str) {
    if (typeof str === "number") return isFinite(str) && str >= 0 ? str : 0;
    if (!str) return 0;
    const clean = String(str).trim();
    if (!clean) return 0;

    if (/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(clean)) {
      const val = parseFloat(clean);
      return isFinite(val) && val >= 0 ? val : 0;
    }

    const unitMultipliers = {
      s: 1,
      sec: 1,
      secs: 1,
      second: 1,
      seconds: 1,
      m: 60,
      min: 60,
      mins: 60,
      minute: 60,
      minutes: 60,
      h: 3600,
      hr: 3600,
      hrs: 3600,
      hour: 3600,
      hours: 3600,
      d: 86400,
      day: 86400,
      days: 86400,
      w: 604800,
      wk: 604800,
      wks: 604800,
      week: 604800,
      weeks: 604800,
    };

    const regex = /([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([a-zA-Z]+)?/g;
    let match;
    let totalSeconds = 0;
    let matchedAny = false;

    while ((match = regex.exec(clean)) !== null) {
      const val = parseFloat(match[1]);
      if (!isFinite(val) || val < 0) continue;
      const unitRaw = (match[2] || "s").toLowerCase();
      const mult = unitMultipliers[unitRaw];
      if (mult !== undefined) {
        totalSeconds += val * mult;
        matchedAny = true;
      }
    }

    return matchedAny ? totalSeconds : 0;
  }

  function formatParsedTimeLabel(seconds) {
    if (!isFinite(seconds) || seconds <= 0) return "0s";
    if (seconds >= 3600) {
      return `${formatGameNumber(seconds / 3600, 2)}hrs`;
    }
    if (seconds >= 60) {
      return `${formatGameNumber(seconds / 60, 2)}m`;
    }
    return `${formatGameNumber(seconds, 2)}s`;
  }

  function formatPrismDuration(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "∞";
    if (seconds === 0) return "0s";
    if (seconds < 60) {
      return `${seconds < 10 ? stripDecimalZeros(seconds.toFixed(2)) : stripDecimalZeros(seconds.toFixed(1))}s`;
    }
    const weeks = Math.floor(seconds / 604800);
    let rem = seconds % 604800;
    const days = Math.floor(rem / 86400);
    rem %= 86400;
    const hours = Math.floor(rem / 3600);
    rem %= 3600;
    const minutes = Math.floor(rem / 60);
    const secs = Math.floor(rem % 60);

    const parts = [];
    if (weeks > 0) parts.push(`${formatGameNumber(weeks, 0)}w`);
    if (days > 0) parts.push(`${formatGameNumber(days, 0)}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0 && weeks === 0 && days === 0) parts.push(`${secs}s`);
    return parts.slice(0, 3).join(" ");
  }

  function switchAppMode(mode) {
    if (mode === "prism") {
      runeModeGrid.classList.add("hidden");
      prismModeGrid.classList.remove("hidden");
      btnModePrism.className =
        "px-3 py-1 rounded text-xs font-medium text-center transition btn-primary";
      btnModeRune.className =
        "px-3 py-1 rounded text-xs font-medium text-center transition text-[#9ca3af] hover:text-white";
    } else {
      prismModeGrid.classList.add("hidden");
      runeModeGrid.classList.remove("hidden");
      btnModeRune.className =
        "px-3 py-1 rounded text-xs font-medium text-center transition btn-primary";
      btnModePrism.className =
        "px-3 py-1 rounded text-xs font-medium text-center transition text-[#9ca3af] hover:text-white";
    }
    try {
      localStorage.setItem("noob_rune_sim_active_mode", mode);
    } catch (e) {}
  }

  function updatePrismModeCalculators() {
    const prismPerCycle = parsePrismNumberAllowZero(
      document.getElementById("prismPerCycleInput").value,
      0,
    );
    const rawCycleLen = parseFloat(
      document.getElementById("prismCycleLengthInput").value,
    );
    const cycleLength =
      isFinite(rawCycleLen) && rawCycleLen > 0 ? rawCycleLen : 1;

    const prismPerSec = prismPerCycle / cycleLength;

    // Update Box 1: Player Stats labels
    document.getElementById("statPrismPerSec").textContent =
      `${formatGameNumber(prismPerSec)} /s`;
    document.getElementById("statPrismCycle").textContent = `${cycleLength}s`;

    // Update Box 2: Capsule Opening Calculator
    const capsuleCost = parsePrismNumberAllowZero(
      document.getElementById("capsuleCostInput").value,
      0,
    );
    const capsuleBulk = Math.max(
      1,
      Math.floor(
        parseGameNumber(document.getElementById("capsuleBulkInput").value, 1),
      ),
    );
    const reservePrism = parsePrismNumberAllowZero(
      document.getElementById("reservePrismInput").value,
      0,
    );
    const hasGamepass = document.getElementById("minionMasterCheckbox").checked;

    const openInterval = hasGamepass ? 0.94 : 1.175;
    const costPerOpenBatch = capsuleCost * capsuleBulk;
    const costPerSec = costPerOpenBatch / openInterval;
    const netDrainPerSec = costPerSec - prismPerSec;

    document.getElementById("capsuleOpenSpeedPill").textContent =
      `${openInterval}s / open`;
    const badgeEl = document.getElementById("gamepassBadge");
    if (hasGamepass) {
      badgeEl.textContent = `ON (${openInterval}s)`;
      badgeEl.className =
        "text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40 text-center";
    } else {
      badgeEl.textContent = `OFF (${openInterval}s)`;
      badgeEl.className =
        "text-[11px] font-mono px-2 py-0.5 rounded bg-[#181a1f] text-[#9ca3af] border border-[#282b33] text-center";
    }

    document.getElementById("capsuleCostPerSecStat").textContent =
      `${formatGameNumber(costPerSec)} /s`;
    document.getElementById("capsuleGainPerSecStat").textContent =
      `${formatGameNumber(prismPerSec)} /s`;

    const resultEl = document.getElementById("capsuleCalcResult");
    const subtextEl = document.getElementById("capsuleCalcSubtext");
    const totalOpenedEl = document.getElementById("capsuleTotalOpenedStat");

    if (costPerSec <= 0 || prismPerSec >= costPerSec) {
      resultEl.textContent = "You can open for ∞";
      const netSurplus = prismPerSec - costPerSec;
      subtextEl.textContent = `Passive gain (${formatGameNumber(prismPerSec)}/s) ≥ capsule cost (${formatGameNumber(costPerSec)}/s) • +${formatGameNumber(netSurplus)}/s net gain`;
      totalOpenedEl.textContent = "∞";
    } else {
      const secondsLasted = reservePrism / netDrainPerSec;
      const totalOpens = Math.floor(secondsLasted / openInterval);
      resultEl.textContent = formatPrismDuration(secondsLasted);
      subtextEl.textContent = `Net drain: ${formatGameNumber(netDrainPerSec)} Prism/s • Lasts ${formatGameNumber(secondsLasted)}s from ${formatGameNumber(reservePrism)} Reserve Prism`;
      totalOpenedEl.textContent = formatGameNumber(totalOpens, 0);
    }

    // Update Box 3: Passive Prism Income (with optional Weekend Boost up to 52h @ 1.5x)
    const MAX_WEEKEND_SECONDS = 52 * 3600; // 2d 4h = 52h
    const rawTimeStr = document.getElementById("prismCalcTimeInput").value;
    const normalSeconds = parsePrismTimeInput(rawTimeStr);

    document.getElementById("parsedPrismTimeLabel").textContent =
      formatParsedTimeLabel(normalSeconds);

    const weekendCb = document.getElementById("prismWeekendBoostCheckbox");
    const weekendWrap = document.getElementById("prismWeekendTimeWrap");
    const weekendInput = document.getElementById("prismWeekendTimeInput");
    const weekendParsedLbl = document.getElementById(
      "parsedPrismWeekendTimeLabel",
    );
    const includeWeekend = Boolean(weekendCb && weekendCb.checked);

    if (weekendWrap) weekendWrap.classList.toggle("hidden", !includeWeekend);

    let weekendSeconds = 0;
    if (includeWeekend && weekendInput) {
      weekendSeconds = parsePrismTimeInput(weekendInput.value);
      if (weekendSeconds > MAX_WEEKEND_SECONDS) {
        weekendSeconds = MAX_WEEKEND_SECONDS;
        weekendInput.value = "52h";
      }
      if (weekendParsedLbl) {
        weekendParsedLbl.textContent = formatParsedTimeLabel(weekendSeconds);
      }
    }

    const normalPrism = prismPerSec * normalSeconds;
    const weekendPrism = includeWeekend
      ? prismPerSec * 1.5 * weekendSeconds
      : 0;
    const totalPrismGenerated = normalPrism + weekendPrism;

    document.getElementById("prismCalcGeneratedResult").textContent =
      `${formatGameNumber(totalPrismGenerated)} Prism`;
    document.getElementById("prismCalcDetails").textContent =
      includeWeekend && weekendSeconds > 0
        ? `${formatGameNumber(normalPrism)} Normal Prism + ${formatGameNumber(weekendPrism)} Weekend Prism`
        : `${formatGameNumber(normalPrism)} Normal Prism`;

    try {
      localStorage.setItem(
        "noob_prism_sim_settings",
        JSON.stringify({
          prismPerCycle: document.getElementById("prismPerCycleInput").value,
          cycleLength: document.getElementById("prismCycleLengthInput").value,
          capsuleCost: document.getElementById("capsuleCostInput").value,
          capsuleBulk: document.getElementById("capsuleBulkInput").value,
          reservePrism: document.getElementById("reservePrismInput").value,
          hasGamepass: hasGamepass,
          calcTime: document.getElementById("prismCalcTimeInput").value,
          includeWeekendBoost: Boolean(
            document.getElementById("prismWeekendBoostCheckbox")?.checked,
          ),
          weekendBoostTime:
            document.getElementById("prismWeekendTimeInput")?.value ?? "0s",
          expoWeekendBoost: Boolean(
            document.getElementById("expoWeekendBoostCheckbox")?.checked,
          ),
          chestWeekendBoost: Boolean(
            document.getElementById("chestWeekendBoostCheckbox")?.checked,
          ),
          expeditionTime: document.getElementById("expeditionTimeInput")
            ? document.getElementById("expeditionTimeInput").value
            : "30m",
          chests: {
            t1: document.getElementById("t1ChestAmountInput")?.value ?? "0",
            t2: document.getElementById("t2ChestAmountInput")?.value ?? "0",
            t3: document.getElementById("t3ChestAmountInput")?.value ?? "0",
            normal:
              document.getElementById("normalChestAmountInput")?.value ?? "0",
            golden:
              document.getElementById("goldenChestAmountInput")?.value ?? "0",
            diamond:
              document.getElementById("diamondChestAmountInput")?.value ?? "0",
          },
          expeditionEnabled: window.__expeditionEnabledState || {},
        }),
      );
    } catch (e) {}
  }

  // Restore saved Prism settings if available
  try {
    const savedPrism = localStorage.getItem("noob_prism_sim_settings");
    if (savedPrism) {
      const ps = JSON.parse(savedPrism);
      if (ps.prismPerCycle !== undefined)
        document.getElementById("prismPerCycleInput").value = ps.prismPerCycle;
      if (ps.cycleLength !== undefined)
        document.getElementById("prismCycleLengthInput").value = ps.cycleLength;
      if (ps.capsuleCost !== undefined)
        document.getElementById("capsuleCostInput").value = ps.capsuleCost;
      if (ps.capsuleBulk !== undefined)
        document.getElementById("capsuleBulkInput").value = ps.capsuleBulk;
      if (ps.reservePrism !== undefined)
        document.getElementById("reservePrismInput").value = ps.reservePrism;
      if (ps.hasGamepass !== undefined)
        document.getElementById("minionMasterCheckbox").checked = Boolean(
          ps.hasGamepass,
        );
      if (ps.calcTime !== undefined) {
        document.getElementById("prismCalcTimeInput").value = String(
          ps.calcTime,
        ).trim();
      }
      if (ps.includeWeekendBoost !== undefined) {
        const wCb = document.getElementById("prismWeekendBoostCheckbox");
        if (wCb) wCb.checked = Boolean(ps.includeWeekendBoost);
      }
      if (ps.weekendBoostTime !== undefined) {
        const wInp = document.getElementById("prismWeekendTimeInput");
        if (wInp) wInp.value = ps.weekendBoostTime;
      }
      if (ps.expoWeekendBoost !== undefined) {
        const eCb = document.getElementById("expoWeekendBoostCheckbox");
        if (eCb) eCb.checked = Boolean(ps.expoWeekendBoost);
      }
      if (ps.chestWeekendBoost !== undefined) {
        const cCb = document.getElementById("chestWeekendBoostCheckbox");
        if (cCb) cCb.checked = Boolean(ps.chestWeekendBoost);
      }
      if (
        ps.expeditionTime !== undefined &&
        document.getElementById("expeditionTimeInput")
      ) {
        document.getElementById("expeditionTimeInput").value = String(
          ps.expeditionTime,
        ).trim();
      }
      if (ps.chests && typeof ps.chests === "object") {
        const chestIdMap = {
          t1: "t1ChestAmountInput",
          t2: "t2ChestAmountInput",
          t3: "t3ChestAmountInput",
          normal: "normalChestAmountInput",
          golden: "goldenChestAmountInput",
          diamond: "diamondChestAmountInput",
        };
        Object.entries(chestIdMap).forEach(([k, id]) => {
          const el = document.getElementById(id);
          if (el && ps.chests[k] !== undefined) el.value = String(ps.chests[k]);
        });
      }
      if (ps.expeditionEnabled && typeof ps.expeditionEnabled === "object") {
        window.__expeditionEnabledState = ps.expeditionEnabled;
      }
    }
    const savedMode = localStorage.getItem("noob_rune_sim_active_mode");
    if (savedMode === "prism") {
      switchAppMode("prism");
    }
  } catch (e) {}

  btnModeRune.addEventListener("click", () => switchAppMode("rune"));
  btnModePrism.addEventListener("click", () => switchAppMode("prism"));

  const prismWkndCb = document.getElementById("prismWeekendBoostCheckbox");
  if (prismWkndCb) {
    prismWkndCb.addEventListener("change", updatePrismModeCalculators);
  }
  [
    "prismPerCycleInput",
    "prismCycleLengthInput",
    "capsuleCostInput",
    "capsuleBulkInput",
    "reservePrismInput",
    "prismCalcTimeInput",
    "prismWeekendTimeInput",
  ].forEach((id) => {
    document
      .getElementById(id)
      .addEventListener("input", updatePrismModeCalculators);
  });

  document
    .getElementById("minionMasterCheckbox")
    .addEventListener("change", updatePrismModeCalculators);

  document.querySelectorAll(".prism-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("prismCalcTimeInput").value =
        btn.getAttribute("data-prism-time") || "1h";
      updatePrismModeCalculators();
    });
  });

  updatePrismModeCalculators();

  // =====================================================================
  // 9. CHEST ROLLS LOGIC
  // =====================================================================
  const PRISM_ICON_URL = "https://images4.imgbox.com/02/4b/lcKSFFNg_o.png";

  const CHEST_ITEMS = [
    {
      id: "prisms",
      name: "Prisms",
      category: "Currency",
      icon: PRISM_ICON_URL,
      isDynamicPrism: true,
      t1Chance: 20.95,
      t1Amount: 2,
      t2Chance: 21.5,
      t2Amount: 2,
      t3Chance: 30,
      t3Amount: 10,
      normalChance: 75,
      normalAmount: 15,
      normalExtra: [
        { chance: 5, amount: 100 },
        { chance: 1, amount: 300 },
      ],
      goldenChance: 60,
      goldenAmount: 20,
      goldenExtra: [
        { chance: 5, amount: 150 },
        { chance: 1, amount: 400 },
      ],
      diamondChance: 38,
      diamondAmount: 100,
      diamondExtra: [{ chance: 6, amount: 500 }],
    },
    {
      id: "enchant_shards",
      name: "Enchant Shards",
      category: "Enchant Shards",
      icon: "https://images4.imgbox.com/58/5e/EnTV0J0G_o.png",
      t1Chance: 12,
      t1Amount: 20,
      t1Extra: [{ chance: 1.75, amount: 135 }],
      t2Chance: 10,
      t2Amount: 40,
      t2Extra: [{ chance: 2.5, amount: 200 }],
      t3Chance: 15,
      t3Amount: 250,
      normalChance: 10,
      normalAmount: 50,
      normalExtra: [{ chance: 3, amount: 250 }],
      goldenChance: 10,
      goldenAmount: 125,
      goldenExtra: [
        { chance: 3, amount: 375 },
        { chance: 0.5, amount: 2500 },
      ],
      diamondChance: 20,
      diamondAmount: 500,
    },
    {
      id: "dice",
      name: "Dice",
      category: "Items",
      icon: "https://images4.imgbox.com/0e/8e/bPGqpuLq_o.png",
      t1Chance: 57.75,
      t1Amount: 15,
      t2Chance: 51.25,
      t2Amount: 20,
      t3Chance: 38,
      t3Amount: 250,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "golden_dice",
      name: "Golden Dice",
      category: "Items",
      icon: "https://images4.imgbox.com/4c/70/2PGAKBMA_o.png",
      t1Chance: 0.5,
      t1Amount: 1,
      t2Chance: 0.75,
      t2Amount: 1,
      t3Chance: 1.5,
      t3Amount: 5,
      normalChance: 0.45,
      normalAmount: 1,
      goldenChance: 0.75,
      goldenAmount: 1,
      diamondChance: 10,
      diamondAmount: 10,
    },
    {
      id: "tickets",
      name: "Tickets",
      category: "Items",
      icon: "https://images4.imgbox.com/63/f2/Arb1omfg_o.png",
      t1Chance: 0.25,
      t1Amount: 1,
      t2Chance: 0.4,
      t2Amount: 1,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 5,
      normalAmount: 5,
      normalExtra: [{ chance: 1, amount: 25 }],
      goldenChance: 5,
      goldenAmount: 10,
      goldenExtra: [
        { chance: 1, amount: 25 },
        { chance: 0.5, amount: 75 },
      ],
      diamondChance: 6,
      diamondAmount: 10,
      diamondExtra: [{ chance: 3, amount: 50 }],
    },
    {
      id: "ancient_fragments",
      name: "Ancient Fragments",
      category: "Items",
      icon: "https://images4.imgbox.com/9e/5c/Y2CHrxP6_o.png",
      t1Chance: 0.4,
      t1Amount: 1,
      t2Chance: 0.6,
      t2Amount: 1,
      t3Chance: 6,
      t3Amount: 10,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "chi",
      name: "Chi",
      category: "Items",
      icon: "https://images4.imgbox.com/66/33/hWNug0zD_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 5,
      t3Amount: 10,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 3,
      diamondAmount: 50,
    },
    {
      id: "card_token",
      name: "Card Token",
      category: "Items",
      icon: "https://images4.imgbox.com/b5/36/tZWNZsMm_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 6,
      t3Amount: 1,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 10,
      diamondAmount: 10,
      diamondExtra: [{ chance: 3, amount: 50 }],
    },
    {
      id: "extreme_trial_key",
      name: "Extreme Trial Key",
      category: "Items",
      icon: "https://images4.imgbox.com/b9/6f/Uet87VUI_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 1,
      diamondAmount: 5,
    },
    {
      id: "iron_scythe",
      name: "Iron Scythe",
      category: "T1 Weapon",
      icon: "https://images4.imgbox.com/42/ff/KuBg8eZh_o.png",
      t1Chance: 4,
      t1Amount: 1,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "gold_scythe",
      name: "Gold Scythe",
      category: "T1 Weapon",
      icon: "https://images4.imgbox.com/a4/3e/QvbC82tw_o.png",
      t1Chance: 2,
      t1Amount: 1,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "titanium_scythe",
      name: "Titanium Scythe",
      category: "T1 Weapon",
      icon: "https://images4.imgbox.com/d8/4c/3og5Jw8P_o.png",
      t1Chance: 0.5,
      t1Amount: 1,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "emerald_sword",
      name: "Emerald Sword",
      category: "T2 Weapon",
      icon: "https://images4.imgbox.com/f6/f8/kUtgx3B6_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 5,
      t2Amount: 1,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "titanium_spear",
      name: "Titanium Spear",
      category: "T2 Weapon",
      icon: "https://images4.imgbox.com/b1/2b/9iTE8fR6_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 2,
      t2Amount: 1,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "titanium_hammer",
      name: "Titanium Hammer",
      category: "T2 Weapon",
      icon: "https://images4.imgbox.com/46/1a/JZBQq40G_o.png",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 1,
      t2Amount: 1,
      t3Chance: 0,
      t3Amount: 0,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
    {
      id: "voidsteel_sword",
      name: "Voidsteel Sword",
      category: "T3 Weapon",
      icon: "",
      t1Chance: 0,
      t1Amount: 0,
      t2Chance: 0,
      t2Amount: 0,
      t3Chance: 1.5,
      t3Amount: 1,
      normalChance: 0,
      normalAmount: 0,
      goldenChance: 0,
      goldenAmount: 0,
      diamondChance: 0,
      diamondAmount: 0,
    },
  ];

  function getCurrentPrismGainForChests() {
    return parsePrismNumberAllowZero(
      document.getElementById("prismPerCycleInput").value,
      0,
    );
  }

  function getChestCounts() {
    const t1 = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("t1ChestAmountInput")?.value,
          0,
        ),
      ),
    );
    const t2 = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("t2ChestAmountInput")?.value,
          0,
        ),
      ),
    );
    const t3 = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("t3ChestAmountInput")?.value,
          0,
        ),
      ),
    );
    const normal = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("normalChestAmountInput")?.value,
          0,
        ),
      ),
    );
    const golden = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("goldenChestAmountInput")?.value,
          0,
        ),
      ),
    );
    const diamond = Math.max(
      0,
      Math.floor(
        parsePrismNumberAllowZero(
          document.getElementById("diamondChestAmountInput")?.value,
          0,
        ),
      ),
    );
    return { t1, t2, t3, normal, golden, diamond };
  }

  function updateChestSummaryLabel() {
    const counts = getChestCounts();
    const parts = [];
    if (counts.t1 > 0) parts.push(`${formatGameNumber(counts.t1)} T1`);
    if (counts.t2 > 0) parts.push(`${formatGameNumber(counts.t2)} T2`);
    if (counts.t3 > 0) parts.push(`${formatGameNumber(counts.t3)} T3`);
    if (counts.normal > 0)
      parts.push(`${formatGameNumber(counts.normal)} Normal`);
    if (counts.golden > 0)
      parts.push(`${formatGameNumber(counts.golden)} Golden`);
    if (counts.diamond > 0)
      parts.push(`${formatGameNumber(counts.diamond)} Diamond`);
    document.getElementById("chestRollsSummaryLabel").textContent =
      parts.length > 0 ? `${parts.join(" + ")} Chests` : "0 Chests";
  }

  function calcChestExpected(count, chance, amount, extraRolls) {
    if (count <= 0) return 0;
    let total = count * ((Number(chance) || 0) / 100) * (Number(amount) || 0);
    if (Array.isArray(extraRolls)) {
      extraRolls.forEach((r) => {
        total +=
          count * ((Number(r.chance) || 0) / 100) * (Number(r.amount) || 0);
      });
    }
    return total;
  }

  function generateChestRollEstimate() {
    const { t1, t2, t3, normal, golden, diamond } = getChestCounts();
    const prismGain = getCurrentPrismGainForChests();

    updateChestSummaryLabel();

    const listEl = document.getElementById("chestCombinedResultsList");
    if (
      t1 === 0 &&
      t2 === 0 &&
      t3 === 0 &&
      normal === 0 &&
      golden === 0 &&
      diamond === 0
    ) {
      listEl.innerHTML = "";
      return;
    }

    const chestWeekendMult = document.getElementById(
      "chestWeekendBoostCheckbox",
    )?.checked
      ? 1.5
      : 1;
    const results = CHEST_ITEMS.map((item) => {
      const mult = item.isDynamicPrism ? prismGain * chestWeekendMult : 1;

      const t1Base = calcChestExpected(
        t1,
        item.t1Chance,
        item.t1Amount,
        item.t1Extra,
      );
      const t2Base = calcChestExpected(
        t2,
        item.t2Chance,
        item.t2Amount,
        item.t2Extra,
      );
      const t3Base = calcChestExpected(
        t3,
        item.t3Chance,
        item.t3Amount,
        item.t3Extra,
      );
      const normalBase = calcChestExpected(
        normal,
        item.normalChance,
        item.normalAmount,
        item.normalExtra,
      );
      const goldenBase = calcChestExpected(
        golden,
        item.goldenChance,
        item.goldenAmount,
        item.goldenExtra,
      );
      const diamondBase = calcChestExpected(
        diamond,
        item.diamondChance,
        item.diamondAmount,
        item.diamondExtra,
      );

      if (
        t1Base + t2Base + t3Base + normalBase + goldenBase + diamondBase <=
        0
      ) {
        return null;
      }

      const t1Expected = t1Base * mult;
      const t2Expected = t2Base * mult;
      const t3Expected = t3Base * mult;
      const normalExpected = normalBase * mult;
      const goldenExpected = goldenBase * mult;
      const diamondExpected = diamondBase * mult;

      const roundIfNotPrism = (val) =>
        item.isDynamicPrism ? val : Math.round(val);

      const combinedExpectedAmt = roundIfNotPrism(
        t1Expected +
          t2Expected +
          t3Expected +
          normalExpected +
          goldenExpected +
          diamondExpected,
      );

      const detailParts = [];
      if (t1Base > 0)
        detailParts.push(
          `T1: ${formatGameNumber(roundIfNotPrism(t1Expected), 1)}`,
        );
      if (t2Base > 0)
        detailParts.push(
          `T2: ${formatGameNumber(roundIfNotPrism(t2Expected), 1)}`,
        );
      if (t3Base > 0)
        detailParts.push(
          `T3: ${formatGameNumber(roundIfNotPrism(t3Expected), 1)}`,
        );
      if (normalBase > 0)
        detailParts.push(
          `Normal: ${formatGameNumber(roundIfNotPrism(normalExpected), 1)}`,
        );
      if (goldenBase > 0)
        detailParts.push(
          `Golden: ${formatGameNumber(roundIfNotPrism(goldenExpected), 1)}`,
        );
      if (diamondBase > 0)
        detailParts.push(
          `Diamond: ${formatGameNumber(roundIfNotPrism(diamondExpected), 1)}`,
        );
      const detailsText = detailParts.join(" · ");

      return {
        item,
        combinedExpectedAmt,
        detailsText,
      };
    }).filter(Boolean);

    listEl.innerHTML = results
      .map((entry) => {
        const { item, combinedExpectedAmt, detailsText } = entry;
        const iconHtml = item.icon
          ? `<img src="${item.icon}" alt="${item.name}" class="w-8 h-8 object-contain shrink-0 rounded bg-[#101114] p-1 border border-[#282b33]">`
          : `<div class="w-8 h-8 shrink-0 rounded bg-[#101114] p-1 border border-[#282b33]"></div>`;

        const showCategory = ["T1 Weapon", "T2 Weapon", "T3 Weapon"].includes(
          item.category,
        );
        const categoryHtml = showCategory
          ? `<div class="text-[10px] text-[#6b7280] text-center">${item.category}</div>`
          : "";

        return `
        <div class="grid grid-cols-2 items-center px-3 py-2 gap-3 hover:bg-[#1b1d24] transition text-center">
          <div class="flex flex-col sm:flex-row items-center justify-center gap-2 min-w-0 text-center">
            ${iconHtml}
            <div class="min-w-0 text-center">
              <div class="text-base font-medium text-[#e6e8ec] truncate text-center">${item.name}</div>
              ${categoryHtml}
            </div>
          </div>
          <div class="text-center font-mono shrink-0 tabular-nums">
            <div class="text-base font-semibold ${item.isDynamicPrism ? "prism-glow" : "text-amber-400"} text-center">${formatGameNumber(combinedExpectedAmt, 2)}</div>
            <div class="text-[10px] text-[#6b7280] text-center">${detailsText}</div>
          </div>
        </div>
      `;
      })
      .join("");
  }

  const chestWkndCb = document.getElementById("chestWeekendBoostCheckbox");
  if (chestWkndCb) {
    chestWkndCb.addEventListener("change", () => {
      updateChestRollsEstimator();
      updatePrismModeCalculators();
    });
  }

  [
    "t1ChestAmountInput",
    "t2ChestAmountInput",
    "t3ChestAmountInput",
    "normalChestAmountInput",
    "goldenChestAmountInput",
    "diamondChestAmountInput",
  ].forEach((id) => {
    const inp = document.getElementById(id);
    if (inp) {
      inp.addEventListener("input", () => {
        updateChestSummaryLabel();
        updatePrismModeCalculators();
      });
    }
  });

  document.getElementById("btnOpenChests").addEventListener("click", () => {
    generateChestRollEstimate();
  });

  document
    .getElementById("prismPerCycleInput")
    .addEventListener("input", () => {
      generateChestRollEstimate();
    });

  generateChestRollEstimate();

  // =====================================================================
  // 10. EXPEDITION PRISM ESTIMATION LOGIC (1 Roll / Minute)
  // =====================================================================
  const EXPEDITION_REWARD_ICONS = {
    EnchantToken: "https://images4.imgbox.com/58/5e/EnTV0J0G_o.png",
    "2x Rune Bulk": "https://images4.imgbox.com/ff/ee/nmNntds5_o.png",
    "2x Rune Speed": "https://images4.imgbox.com/cd/ee/l1TDEdbu_o.png",
    "2x Rune Luck": "https://images4.imgbox.com/4d/f6/YduB1zuZ_o.png",
    "2x Capsule Luck": "https://images4.imgbox.com/29/4e/YSyvGOWI_o.png",
    "2x Drops Luck": "https://images4.imgbox.com/40/c9/z2Ts3Rco_o.png",
    "2x Expedition Luck": "https://images4.imgbox.com/d2/d6/Lwtkam2m_o.png",
    CardToken: "https://images4.imgbox.com/b5/36/tZWNZsMm_o.png",
    "2x Mastery XP": "https://images4.imgbox.com/87/dd/VKZjxPP0_o.png",
    ExtremeTrialKey: "https://images4.imgbox.com/b9/6f/Uet87VUI_o.png",
    Chi: "https://images4.imgbox.com/66/33/hWNug0zD_o.png",
    Nectar: "https://images4.imgbox.com/66/8b/Xp5704yI_o.png",
    BlessingStones: "https://images4.imgbox.com/d1/2e/YgJVacHn_o.png",
  };

  const EXPEDITIONS = [
    {
      id: "easy",
      name: "Easy",
      styleClass: "expo-easy",
      chance: 97.5,
      multiplier: 0.1111111111111111,
      rewards: [
        { name: "EnchantToken", chance: 0.5, amount: 2 },
        { name: "2x Rune Bulk", chance: 0.125, amount: 1 },
        { name: "2x Rune Speed", chance: 0.125, amount: 1 },
      ],
    },
    {
      id: "medium",
      name: "Medium",
      styleClass: "expo-medium",
      chance: 98,
      multiplier: 0.3333333333333333,
      rewards: [
        { name: "EnchantToken", chance: 1, amount: 3 },
        { name: "2x Rune Luck", chance: 0.25, amount: 1 },
      ],
    },
    {
      id: "hard",
      name: "Hard",
      styleClass: "expo-hard",
      chance: 96.5,
      multiplier: 1,
      rewards: [
        { name: "2x Rune Bulk", chance: 0.25, amount: 1 },
        { name: "EnchantToken", chance: 2, amount: 5 },
        { name: "2x Rune Speed", chance: 0.25, amount: 1 },
        { name: "2x Rune Luck", chance: 0.25, amount: 1 },
      ],
    },
    {
      id: "extreme",
      name: "Extreme",
      styleClass: "expo-extreme",
      chance: 96.55,
      multiplier: 1.25,
      rewards: [
        { name: "2x Capsule Luck", chance: 0.2, amount: 1 },
        { name: "2x Drops Luck", chance: 0.2, amount: 1 },
        { name: "EnchantToken", chance: 3, amount: 450 },
        { name: "2x Expedition Luck", chance: 0.2, amount: 1 },
      ],
    },
    {
      id: "galaxy",
      name: "Galaxy",
      styleClass: "expo-galaxy",
      chance: 94.76,
      multiplier: 1.5,
      rewards: [
        { name: "2x Rune Bulk", chance: 0.12, amount: 1 },
        { name: "EnchantToken", chance: 3, amount: 650 },
        { name: "CardToken", chance: 3, amount: 1 },
        { name: "2x Mastery XP", chance: 0.04, amount: 1 },
        { name: "2x Expedition Luck", chance: 0.12, amount: 1 },
      ],
    },
    {
      id: "yinyang",
      name: "Yin Yang",
      styleClass: "expo-yinyang",
      chance: 89.35,
      multiplier: 2,
      rewards: [
        { name: "ExtremeTrialKey", chance: 0.4, amount: 1 },
        { name: "CardToken", chance: 2, amount: 2 },
        { name: "2x Mastery XP", chance: 0.15, amount: 1 },
        { name: "Chi", chance: 8, amount: 4 },
      ],
    },
    {
      id: "underwater",
      name: "Underwater",
      styleClass: "expo-underwater",
      chance: 92.7,
      multiplier: 2.25,
      rewards: [
        { name: "CardToken", chance: 2.2, amount: 2 },
        { name: "2x Mastery XP", chance: 0.1, amount: 1 },
        { name: "Chi", chance: 5, amount: 7 },
      ],
    },
    {
      id: "godly",
      name: "Godly",
      styleClass: "expo-godly",
      chance: 92.5,
      multiplier: 2.5,
      rewards: [
        { name: "Chi", chance: 4.41, amount: 20 },
        { name: "CardToken", chance: 1.54, amount: 3 },
        { name: "2x Rune Speed", chance: 0.05, amount: 1 },
        { name: "Nectar", chance: 1.5, amount: 3 },
      ],
    },
    {
      id: "dojo",
      name: "Dojo",
      styleClass: "expo-dojo",
      chance: 93,
      multiplier: 2.75,
      rewards: [
        { name: "2x Rune Bulk", chance: 0.01, amount: 8 },
        { name: "2x Rune Speed", chance: 0.005, amount: 8 },
        { name: "2x Expedition Luck", chance: 0.01, amount: 8 },
        { name: "Chi", chance: 4.5, amount: 45 },
        { name: "Nectar", chance: 1.5, amount: 5 },
        { name: "BlessingStones", chance: 0.5, amount: 25 },
      ],
    },
  ];

  const expeditionTimeInputEl = document.getElementById("expeditionTimeInput");
  if (!window.__expeditionEnabledState) {
    window.__expeditionEnabledState = {};
  }
  EXPEDITIONS.forEach((exp) => {
    if (window.__expeditionEnabledState[exp.id] === undefined) {
      window.__expeditionEnabledState[exp.id] = true;
    }
  });

  if (expeditionTimeInputEl) {
    const selectAllExpoEl = document.getElementById(
      "expeditionSelectAllCheckbox",
    );

    function syncExpeditionSelectAllCheckbox() {
      if (!selectAllExpoEl) return;
      const enabledCount = EXPEDITIONS.filter(
        (e) => window.__expeditionEnabledState[e.id] !== false,
      ).length;
      selectAllExpoEl.checked = enabledCount === EXPEDITIONS.length;
      selectAllExpoEl.indeterminate =
        enabledCount > 0 && enabledCount < EXPEDITIONS.length;
    }

    function updateExpeditionEstimator() {
      const currentGain = parsePrismNumberAllowZero(
        document.getElementById("prismPerCycleInput").value,
        0,
      );
      const rawTimeStr = expeditionTimeInputEl.value;
      const totalSeconds = parsePrismTimeInput(rawTimeStr);

      // Expeditions roll once every 1 minute (60 seconds)
      const totalRolls = Math.floor(totalSeconds / 60);

      document.getElementById("parsedExpeditionTimeLabel").textContent =
        formatParsedTimeLabel(totalSeconds);
      document.getElementById("expeditionRollsSummaryLabel").textContent =
        `${formatGameNumber(totalRolls, 0)} ${totalRolls === 1 ? "Roll" : "Rolls"} (1 / min)`;

      let totalExpectedPrism = 0;
      let totalExpectedPerMin = 0;
      let selectedCount = 0;

      const expoWeekendMult = document.getElementById(
        "expoWeekendBoostCheckbox",
      )?.checked
        ? 1.5
        : 1;

      const rowsHtml = EXPEDITIONS.map((exp) => {
        const isEnabled = window.__expeditionEnabledState[exp.id] !== false;
        const prismPerHit = currentGain * exp.multiplier * expoWeekendMult;
        const expectedPerMin = prismPerHit * (exp.chance / 100);
        const expectedPrism = totalRolls * expectedPerMin;

        if (isEnabled) {
          totalExpectedPerMin += expectedPerMin;
          totalExpectedPrism += expectedPrism;
          selectedCount++;
        }

        const getRewardSortGroup = (name) => {
          if (name.startsWith("2x ")) return 0; // Potions
          if (name === "EnchantToken") return 1; // Enchant Shards
          return 2; // Other items
        };

        const rewardsHtml = [...(exp.rewards || [])]
          .sort(
            (a, b) => getRewardSortGroup(a.name) - getRewardSortGroup(b.name),
          )
          .map((reward) => {
            const expectedAmount = Math.round(
              totalRolls * (reward.chance / 100) * reward.amount,
            );
            if (expectedAmount <= 0) return "";
            const formattedAmount = formatGameNumber(expectedAmount, 1);
            const iconUrl = EXPEDITION_REWARD_ICONS[reward.name] || "";
            const imgHtml = iconUrl
              ? `<img src="${iconUrl}" alt="${reward.name}" class="w-full h-full object-contain p-1">`
              : "";
            return `
              <div class="relative w-11 h-11 shrink-0 rounded bg-[#101114] border border-[#282b33] flex items-center justify-center" title="${reward.name} (${reward.chance}% × ${reward.amount})">
                ${imgHtml}
                <span class="absolute bottom-0.5 right-0.5 text-[10px] font-mono font-semibold text-white leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">x${formattedAmount}</span>
              </div>
            `;
          })
          .filter(Boolean)
          .join("");

        const rewardsRowHtml = rewardsHtml
          ? `<div class="flex flex-wrap items-center justify-center gap-1.5 mt-1.5">${rewardsHtml}</div>`
          : "";

        return `
          <div class="grid items-center px-3 py-2 gap-2 hover:bg-[#1b1d24] transition text-center ${isEnabled ? "" : "opacity-45"}" style="grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr) 2.25rem;">
            <div class="flex flex-col items-center justify-center min-w-0 text-center">
              <div class="text-base font-semibold ${exp.styleClass} truncate text-center">${exp.name}</div>
              ${rewardsRowHtml}
            </div>
            <div class="text-center font-mono shrink-0 tabular-nums">
              <div class="text-base font-semibold prism-glow text-center">${formatGameNumber(expectedPrism, 2)}</div>
            </div>
            <div class="flex items-center justify-center">
              <input
                type="checkbox"
                data-expo-toggle="${exp.id}"
                ${isEnabled ? "checked" : ""}
                aria-label="Include ${exp.name} expedition in total"
                class="w-4 h-4 accent-amber-500 cursor-pointer"
              />
            </div>
          </div>
        `;
      }).join("");

      const selectedCardEl = document.getElementById("expeditionSelectedCard");
      if (selectedCardEl) {
        selectedCardEl.innerHTML = `
          <div class="flex items-center justify-center gap-1.5 text-[11px] text-[#6b7280] text-center">
            <img src="${PRISM_ICON_URL}" alt="Prisms" class="w-5 h-5 object-contain">
            <span>Total Prisms (${selectedCount}/${EXPEDITIONS.length} active)</span>
          </div>
          <div class="text-lg font-mono font-bold prism-glow tabular-nums text-center">
            ${formatGameNumber(totalExpectedPrism, 2)} Prism
          </div>
          <div class="text-xs text-[#9ca3af] font-mono text-center">
            ${formatGameNumber(totalRolls, 0)} rolls over ${formatPrismDuration(totalSeconds)} (${formatGameNumber(totalExpectedPerMin, 2)} Prism / min)
          </div>
        `;
      }

      const listEl = document.getElementById("expeditionResultsList");
      if (listEl) {
        listEl.innerHTML = rowsHtml;
        listEl.querySelectorAll("[data-expo-toggle]").forEach((cb) => {
          cb.addEventListener("change", () => {
            const id = cb.getAttribute("data-expo-toggle");
            window.__expeditionEnabledState[id] = cb.checked;
            syncExpeditionSelectAllCheckbox();
            updateExpeditionEstimator();
            updatePrismModeCalculators();
          });
        });
      }
      syncExpeditionSelectAllCheckbox();
    }

    const expoWkndCb = document.getElementById("expoWeekendBoostCheckbox");
    if (expoWkndCb) {
      expoWkndCb.addEventListener("change", () => {
        updateExpeditionEstimator();
        updatePrismModeCalculators();
      });
    }

    if (selectAllExpoEl) {
      selectAllExpoEl.addEventListener("change", () => {
        const next = selectAllExpoEl.checked;
        EXPEDITIONS.forEach((exp) => {
          window.__expeditionEnabledState[exp.id] = next;
        });
        updateExpeditionEstimator();
        updatePrismModeCalculators();
      });
    }

    expeditionTimeInputEl.addEventListener("input", () => {
      updateExpeditionEstimator();
      updatePrismModeCalculators();
    });

    document.querySelectorAll(".expo-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        expeditionTimeInputEl.value =
          btn.getAttribute("data-expo-time") || "30m";
        updateExpeditionEstimator();
        updatePrismModeCalculators();
      });
    });

    document
      .getElementById("prismPerCycleInput")
      .addEventListener("input", () => {
        updateExpeditionEstimator();
      });

    updateExpeditionEstimator();
  }

  // =====================================================================
  // 12. FRIEND BOOST CONTROLS
  // =====================================================================
  function initFriendBoostControls() {
    const slider = document.getElementById("fbSliderInput");
    const bulkInput = document.getElementById("runeBulkInput");

    if (bulkInput) {
      bulkInput.addEventListener("input", () => {
        if (getRpsCategory(state.pack) === "Normal RPS") {
          state.fbBaseNeedsReset = true;
          syncFriendBoostUI();
        }
      });
    }

    if (slider) {
      slider.addEventListener("input", () => {
        const nextVal = parseInt(slider.value, 10) || 0;
        state.currentFriendBoost = nextVal;
        if (!state.fbBaseNeedsReset) {
          recalculateProfilesForNewFriendBoost(nextVal);
        }
        saveSettings();
        renderAll();
      });
    }

    const btnSet = document.getElementById("btnSetFriendBoostBase");
    if (btnSet) {
      btnSet.addEventListener("click", () => {
        syncCurrentInputsToRpsProfile();
        const bulkVal = (
          document.getElementById("runeBulkInput").value || "1"
        ).trim();
        state.rpsProfiles["Normal RPS"].baseBulk = bulkVal || "1";
        state.rpsProfiles["Normal RPS"].baseFb = state.currentFriendBoost;
        state.fbBaseNeedsReset = false;
        saveSettings();
        renderAll();
        btnSet.textContent = "Set ✓";
        setTimeout(() => {
          btnSet.textContent = "Set";
        }, 1200);
      });
    }

    // Rolling Simulator: Custom Roll Amount
    const btnCustomRoll = document.getElementById("btnRollCustomAmount");
    const customRollInput = document.getElementById("simCustomRollInput");
    const triggerCustomRoll = () => {
      if (!customRollInput) return;
      const raw = customRollInput.value.trim();
      if (!raw) return;
      const parsed = parseBigGameNumber(raw, 0);
      if (parsed.gt(0)) {
        executeSimulatedExactRolls(parsed);
      }
    };
    if (btnCustomRoll) {
      btnCustomRoll.addEventListener("click", triggerCustomRoll);
    }
    if (customRollInput) {
      customRollInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerCustomRoll();
        }
      });
    }

    syncFriendBoostUI();
  }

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

    const btnOpen = document.getElementById("btnBoxSizeModal");
    const modal = document.getElementById("boxSizeModal");
    const backdrop = document.getElementById("boxSizeBackdrop");
    const btnClose = document.getElementById("btnCloseBoxSizeModal");
    const btnResetAll = document.getElementById("btnResetAllBoxSizes");
    const listEl = document.getElementById("boxSizeList");

    const renderList = () => {
      if (!listEl) return;
      listEl.innerHTML = BOX_DEFS.map((def) => {
        const pct = savedSizes[def.id] != null ? savedSizes[def.id] : 100;
        return `
          <div class="subpanel p-2.5 flex flex-col gap-1.5" style="flex-shrink: 0;">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-[#e5e7eb]">${def.label}</span>
              <div class="flex items-center gap-1.5">
                <span data-box-size-val="${def.id}" class="text-[11px] font-mono font-semibold text-amber-400 w-10 text-right tabular-nums">${pct}%</span>
                <button type="button" data-box-size-reset="${def.id}" class="px-1.5 py-0.5 rounded text-[10px] font-mono btn-secondary cursor-pointer" title="Reset to 100%">100%</button>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value="${pct}"
              data-box-size-slider="${def.id}"
              class="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        `;
      }).join("");

      listEl.querySelectorAll("[data-box-size-slider]").forEach((slider) => {
        slider.addEventListener("input", () => {
          const id = slider.getAttribute("data-box-size-slider");
          const def = BOX_DEFS.find((d) => d.id === id);
          if (!def) return;
          const pct = parseInt(slider.value, 10) || 100;
          applyBoxSize(def, pct);
          const lbl = listEl.querySelector(`[data-box-size-val="${id}"]`);
          if (lbl) lbl.textContent = `${pct}%`;
          saveSizes();
        });
      });

      listEl.querySelectorAll("[data-box-size-reset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-box-size-reset");
          const def = BOX_DEFS.find((d) => d.id === id);
          if (!def) return;
          applyBoxSize(def, 100);
          const slider = listEl.querySelector(`[data-box-size-slider="${id}"]`);
          if (slider) slider.value = "100";
          const lbl = listEl.querySelector(`[data-box-size-val="${id}"]`);
          if (lbl) lbl.textContent = "100%";
          saveSizes();
        });
      });
    };

    renderList();

    const openModal = () => {
      if (!modal) return;
      renderList();
      modal.classList.remove("hidden");
    };
    const closeModal = () => {
      if (!modal) return;
      modal.classList.add("hidden");
    };

    if (btnOpen) btnOpen.addEventListener("click", openModal);
    if (btnClose) btnClose.addEventListener("click", closeModal);
    if (backdrop) backdrop.addEventListener("click", closeModal);
    if (btnResetAll) {
      btnResetAll.addEventListener("click", () => {
        BOX_DEFS.forEach((def) => applyBoxSize(def, 100));
        saveSizes();
        renderList();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  // =====================================================================
  // 13. VERSION HISTORY MODAL
  // =====================================================================
  function initVersionLabel() {
    const footerLabel = document.getElementById("footerVersionLabel");
    const latest = VERSION_HISTORY[0];
    if (latest && footerLabel) {
      footerLabel.textContent = latest.version;
    }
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
  initFriendBoostControls();
  initBoxSizeScaler();
  initVersionLabel();
  initExtendedAccessHook();
  window.addEventListener("resize", () => {
    const cardEl = document.getElementById("chanceCalcRuneCard");
    if (state.viewRune && cardEl) fitRuneViewerCard(cardEl);
  });
});

function initExtendedAccessHook() {
  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(str),
    );
    return [...new Uint8Array(buf)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function refreshAllViews() {
    runeStatsRuntime.perRuneCache = {};
    runeStatsRuntime.data = null;
    if (typeof updateUI === "function") updateUI();
    if (typeof updateChanceCalculator === "function") updateChanceCalculator();
  }

  function lockSession() {
    runeStatsRuntime.unlockToken = "";
    runeStatsRuntime.unlockedMaxLevels = null;
    try {
      sessionStorage.removeItem(RV_SESSION_TOKEN_KEY);
      sessionStorage.removeItem(RV_SESSION_MAP_KEY);
    } catch (e) {}
    syncHeaderBanner();
    refreshAllViews();
  }

  function syncHeaderBanner() {
    const existing = document.getElementById("nrsHeaderModeBar");
    if (!runeStatsRuntime.unlockToken) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;

    const headerInner = document.querySelector("header > div");
    if (!headerInner) return;

    const bar = document.createElement("div");
    bar.id = "nrsHeaderModeBar";
    bar.style.cssText =
      "display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:8px;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.65);color:#fbbf24;font-size:12px;font-weight:700;letter-spacing:0.01em;";

    const msg = document.createElement("span");
    msg.textContent = "you are in admin mode!!";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Normal Mode";
    btn.style.cssText =
      "padding:2px 8px;border-radius:6px;border:1px solid rgba(245,158,11,0.75);background:#f59e0b;color:#111827;font-size:11px;font-weight:700;cursor:pointer;";
    btn.addEventListener("click", lockSession);

    bar.appendChild(msg);
    bar.appendChild(btn);

    if (headerInner.children.length >= 2) {
      headerInner.insertBefore(bar, headerInner.lastElementChild);
    } else {
      headerInner.appendChild(bar);
    }
  }

  syncHeaderBanner();

  function openAccessPrompt() {
    const existing = document.getElementById("nrsAccessOverlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "nrsAccessOverlay";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;padding:16px;";

    const box = document.createElement("div");
    box.style.cssText =
      "width:100%;max-width:320px;background:#14161a;border:1px solid #282b33;border-radius:10px;padding:16px;color:#e5e7eb;font-family:Inter,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.5);";

    const isUnlocked = Boolean(runeStatsRuntime.unlockToken);
    box.innerHTML = isUnlocked
      ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
           <span style="font-size:13px;font-weight:600;color:#fbbf24;">Access Unlocked</span>
           <button type="button" id="nrsAccessClose" style="background:none;border:none;color:#9ca3af;cursor:pointer;font-size:15px;">✕</button>
         </div>
         <p style="font-size:12px;color:#9ca3af;margin:0 0 12px;">Hidden max levels are active for this browser session.</p>
         <button type="button" id="nrsAccessLockBtn" style="width:100%;padding:7px 10px;border-radius:6px;border:1px solid #434857;background:#1f2229;color:#f3f4f6;font-size:12px;font-weight:600;cursor:pointer;">Lock Session</button>`
      : `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
           <span style="font-size:13px;font-weight:600;">Enter Passcode</span>
           <button type="button" id="nrsAccessClose" style="background:none;border:none;color:#9ca3af;cursor:pointer;font-size:15px;">✕</button>
         </div>
         <form id="nrsAccessForm" style="display:flex;flex-direction:column;gap:8px;">
           <input id="nrsAccessInput" type="password" autocomplete="off" placeholder="Passcode" style="width:100%;padding:7px 10px;border-radius:6px;border:1px solid #323640;background:#101114;color:#f3f4f6;font-size:13px;outline:none;" />
           <div id="nrsAccessMsg" style="font-size:11px;color:#f87171;min-height:14px;"></div>
           <button type="submit" id="nrsAccessSubmit" style="width:100%;padding:7px 10px;border-radius:6px;border:1px solid #d97706;background:#f59e0b;color:#111827;font-size:12px;font-weight:700;cursor:pointer;">Unlock</button>
         </form>`;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) close();
    });
    const closeBtn = box.querySelector("#nrsAccessClose");
    if (closeBtn) closeBtn.addEventListener("click", close);

    if (isUnlocked) {
      const lockBtn = box.querySelector("#nrsAccessLockBtn");
      if (lockBtn) {
        lockBtn.addEventListener("click", () => {
          close();
          lockSession();
        });
      }
      return;
    }

    const inputEl = box.querySelector("#nrsAccessInput");
    const msgEl = box.querySelector("#nrsAccessMsg");
    const formEl = box.querySelector("#nrsAccessForm");
    if (inputEl) inputEl.focus();

    if (formEl) {
      formEl.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const password = inputEl ? inputEl.value : "";
        const endpoint = getActiveRuneStatsEndpoint();
        if (!endpoint) {
          if (msgEl) msgEl.textContent = "Stats endpoint is not configured.";
          return;
        }
        if (msgEl) {
          msgEl.style.color = "#9ca3af";
          msgEl.textContent = "Verifying…";
        }
        try {
          const unlockUrl = `${endpoint.replace(/\/+$/, "")}/unlock`;
          const res = await fetch(unlockUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok || !data.token) {
            if (msgEl) {
              msgEl.style.color = "#f87171";
              msgEl.textContent = data.error || "Invalid passcode.";
            }
            return;
          }
          runeStatsRuntime.unlockToken = data.token;
          runeStatsRuntime.unlockedMaxLevels = data.unlockedMaxLevels || {};
          try {
            sessionStorage.setItem(RV_SESSION_TOKEN_KEY, data.token);
            sessionStorage.setItem(
              RV_SESSION_MAP_KEY,
              JSON.stringify(runeStatsRuntime.unlockedMaxLevels),
            );
          } catch (e) {}
          close();
          syncHeaderBanner();
          refreshAllViews();
        } catch (err) {
          if (msgEl) {
            msgEl.style.color = "#f87171";
            msgEl.textContent = "Verification failed.";
          }
        }
      });
    }
  }

  document.addEventListener("keydown", async (e) => {
    if (e.repeat) return;
    const modCount =
      (e.ctrlKey ? 1 : 0) + (e.altKey ? 1 : 0) + (e.shiftKey ? 1 : 0);
    if (modCount < 3 || !e.code) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!window.crypto || !window.crypto.subtle) return;
    const sig = `${e.ctrlKey ? 1 : 0}:${e.altKey ? 1 : 0}:${e.shiftKey ? 1 : 0}:${String(e.code).toLowerCase()}`;
    const digest = await sha256Hex(sig);
    if (digest === RV_KEY_DIGEST) {
      e.preventDefault();
      openAccessPrompt();
    }
  });
}
