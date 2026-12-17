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
    version: "v7.10.43",
    tag: "Current",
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

function getEffectiveDenominator(drop, luckValue) {
  const wL = getDropWeightLog(drop, luckValue);
  if (wL === null) return new BigNumber(Infinity);
  return BigNumber.fromLog10(2 - wL);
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

  if (isNaN(rawCurr) || isNaN(rawWant)) {
    etaTitleEl.textContent = "";
    etaResultEl.textContent = "Enter a valid level number";
    etaExactSubEl.textContent = "";
    return;
  }

  // Check if either level exceeds the rune's max possible level (500 for Chronos Core & Oblivion Sigil, 70 for Dragon Shard, 100 for all others)
  if (rawCurr > maxAllowed || rawWant > maxAllowed) {
    const overLvl = Math.max(rawCurr, rawWant);
    etaTitleEl.textContent = "";
    etaResultEl.textContent = `Hold on, let me open Roblox Studio and code Lvl ${overLvl} into the game first (Max is Lvl ${maxAllowed})`;
    etaExactSubEl.textContent = "";
    return;
  }

  // Check if wanted level is lower than current level (or < minAllowed)
  if (rawWant < rawCurr || rawCurr < minAllowed || rawWant < minAllowed) {
    etaTitleEl.textContent = "";
    etaResultEl.textContent = "Travel back in time to achieve that";
    etaExactSubEl.textContent = "";
    return;
  }

  const currentLvl = rawCurr;
  const wantedLvl = rawWant;

  if (wantedLvl === currentLvl) {
    etaTitleEl.textContent = `Level ${currentLvl} → Level ${wantedLvl}`;
    etaResultEl.textContent = "0s (Already Reached)";
    etaExactSubEl.textContent = `You are already at Lvl ${currentLvl}.`;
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
    inventory: {},
    pity: {},
    firstRoll: {},
    latestRoll: {},
  };
  renderAll();
}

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
      "data:image/webp;base64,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",
    "passive-prism":
      "data:image/webp;base64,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",
    "expedition-prism":
      "data:image/webp;base64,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",
  };
  document.querySelectorAll("img[data-title-icon]").forEach((img) => {
    const uri = PANEL_TITLE_ICONS[img.getAttribute("data-title-icon")];
    if (uri) img.src = uri;
  });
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
  const otherModeGrid = document.getElementById("otherModeGrid");
  const btnModeOther = document.getElementById("btnModeOther");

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
    const activeCls =
      "px-3 py-1 rounded text-xs font-medium text-center transition btn-primary";
    const idleCls =
      "px-3 py-1 rounded text-xs font-medium text-center transition text-[#9ca3af] hover:text-white";
    if (mode === "prism") {
      runeModeGrid.classList.add("hidden");
      prismModeGrid.classList.remove("hidden");
      if (otherModeGrid) otherModeGrid.classList.add("hidden");
      btnModePrism.className = activeCls;
      btnModeRune.className = idleCls;
      if (btnModeOther) btnModeOther.className = idleCls;
    } else if (mode === "other" && otherModeGrid) {
      runeModeGrid.classList.add("hidden");
      prismModeGrid.classList.add("hidden");
      otherModeGrid.classList.remove("hidden");
      btnModeRune.className = idleCls;
      btnModePrism.className = idleCls;
      if (btnModeOther) btnModeOther.className = activeCls;
      if (
        window.NIOtherPage &&
        typeof window.NIOtherPage.onActivate === "function"
      ) {
        window.NIOtherPage.onActivate();
      }
    } else {
      prismModeGrid.classList.add("hidden");
      if (otherModeGrid) otherModeGrid.classList.add("hidden");
      runeModeGrid.classList.remove("hidden");
      btnModeRune.className = activeCls;
      btnModePrism.className = idleCls;
      if (btnModeOther) btnModeOther.className = idleCls;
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
    } else if (savedMode === "other") {
      switchAppMode("other");
    }
  } catch (e) {}

  btnModeRune.addEventListener("click", () => switchAppMode("rune"));
  btnModePrism.addEventListener("click", () => switchAppMode("prism"));
  if (btnModeOther)
    btnModeOther.addEventListener("click", () => switchAppMode("other"));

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
    EnchantToken:
      "data:image/webp;base64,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",
    "2x Rune Bulk":
      "data:image/webp;base64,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",
    "2x Rune Speed":
      "data:image/webp;base64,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",
    "2x Rune Luck":
      "data:image/webp;base64,UklGRtIGAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSFwCAAABoETbtmnbmRvftm3brLmk2LZt27Ztu2bbtu1k77VmfPfaYTEiJgD/Y4YADD3t/tUDEN1fIHhgzKmfk3xko9ZA8JU5B8y4LJEiSr62Wzcg1AUsvIlkVpKSyQ+PGIiavRtyN6lZ+fuSyW+O9a6egGmUzD+tP/J5V5H3vb6i/jkmvSTEegLwKqUR7gnvanEYctjXqg2IPrF6c7g6XDjlO5Z9bq4LVQTcyh9KSOJs1BGxlFKET8KhSoc2H1ILJB6KWAcCzmUqoJyJUEl0M1QaEz6JgDoDsH8J1Vf6I1YR0e4qCgsKXx2JWEHE2GeYWFT4wQREK++x6pdMLJz5+TxEmwAcTGYWz/xmCaJFROcbmJWGwrQC0QCTXmKirSg3Qiy3yddMtFbhdij/PjPtVbhfuQu0BmZ9stwWrOTochMSaxSuXa7lG5QKmMaXww3Mdsq3WhvszWSXeScMF1DsEo+16PkdtYL1DZx7nGKmnGQQcTaTlfKz9iYb22U+BFcuYKKqVeJZiOUcWr1HMdvSAh63Mxsp5yAYRBzIZKP8ujucQcBSio3wCedg6NHne6pJ4kUIFoB/imK0C6JJwHk5mQgXIJhEbMYf1UD5Q184E+fbnkdKOdHngxEcsPWPTMV+4K0IMHYBM19hKiPK95Y6MyCiy7UUaUwzeVp3OFQYgL3I3EgmH5wPeFTpPBa+x/SnRPjJ9hHBodaIvndR9A80kRf0AwIqjvBHkvl3MvnkIiCibu+x8nMmUjK/3qs5gkftLmLEw5RMXjsMCPgrRjQ/jXx2GRAc/poe2OGkNvAe/2cCVlA4IFAEAADQFwCdASpAAEAAPjEUiEMiISEXCk1UIAMEtABpi9E8W4QzXruN+OGW0cjf5XpAeKB0mvMB+u37Ae+P6APQA/W7rAPQA/Y70vf1w+ED9mfYA/VCmA/hvyVykn6ThB2oN3GuU4z+2G44SLn0HvnXzufTn/Z9wr9Vf9Z2I/Rf/ZZqGJRydP+Aezs6wsfJWxoroK12KGqPu4zbPoyn3S9U+XksaC/pj2wbUBlc32h7scWc46b2OjS1vrpSFrpHanflXifyGtfHPxXgAP7/YCZe69F0pI8UAJS3jiX53tnZhyWFSy2f45++T/0O8RHhPcaou3dB4r7gYFFutLyiDIsPvIWcT/m7qFPHapavHjAEtquO2spNqoOZjWfe6F0pEm+vr14aB+WoKmbL+RKVuRZ3zfWp27ERqPiQ5f+dZHJJocOJuTW/0gMoSYWFVRyoA7Q+qxJfFXkoqdij/efjSTRfwHh55bumRtZyHtpT0xomgcVcLQSZOP5dFYpucIC4Edd+//QAgjr9nr5WyucUZhlbMuFjlufVOBqOxcO4RrfbVvfts0+hiL1jskVOIs93aEMhlU+n1aV5ZGHte5LRH159sKCReo9z5X/4eRGYo/n4m0vO/AkQv1HoenwgvBayhmEeY1SYP1lVkrszKhOgMGwtYx4BxkiQI/9FJyLV2l+4AfPHxnVuv/+/W250rJpZe0iDRO3ipiMQS88wP3fB3MP1vmBhbC5r+v1tQxFv+vcL9BjWdufdPlzrCzJmBO/cgP20KZm1ErFH8+81hp3N+FXAiKI2d2YTPzl6ZlfR2qvsxMx0HQwXzGKCAV5g716bS29B18ZHM2DxoKmc7TOqjspQQFrp8JvniFvfMaPrdakdviqlkSa4acTbRXUM1kPkX8VUf/kWJiYvGqzTOReuuwDKWyQj6/M/jg13C/NVgOErYPiSRARjUdsKcrr12sVnl6dgf/evbZ+kl4cVz6xjx6gTjIu6nt5/mi7q5nh9KIYhduIJqpWaQ2SOEb+sfBV6+B4tmkRr2RihyQBMRZWh4tOsspoGqDuPa1cJkjPJOUqVm4CDnmgIekwfPO8JU0NIvjt1r2x0ltq3UenZbMIOtWBTF+GOZetnmHzeUy+32+CLav3uQ/OfKXCMBn4XZax+jBKahSXXQH/v1RbfNiMfxIStZiE8K76iAEct7IcrkAuYUm+JRuGDvsf/CVEckZsFGlemPT+NI7H0NVdp9Z51HEClO/TeLgbioLLVSHFc2N1ZWtDyCMvyYzOrkUvcj1w0ZucyG6+CQAvrXu8uiT4kqugBwTN8ItZnAase9zpG+qn/T+YmbCUtFm+7vOCXWhejBKIo8Uysmh718YXxrmJB3koGn+HqbicXUTPx66PurD1/7oJSam6IfVR6VCUoqEL53CeAsWWLrriHiVoAtYwhF7uK9+dp+k77Z7R42idL+DNG6DK+Vjm2mLC5mvvVyHUiwf1CAAA=",
    "2x Capsule Luck":
      "data:image/webp;base64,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",
    "2x Drops Luck":
      "data:image/webp;base64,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",
    "2x Expedition Luck":
      "data:image/webp;base64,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",
    CardToken:
      "data:image/webp;base64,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",
    "2x Mastery XP":
      "data:image/webp;base64,UklGRoQIAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSIACAAABoENtu2nb+f455z25tvrYqVjato3OSWfbtlPZqGzbto01////ojX3WnNFZURMAP6vlJBSlD9JHAcsd/xT35PfPXv+euOB2J/EiL+M4xcIAOZf/DPbX9xvCoL0IxHAuOV2O+3Wx199952XH7vx5HdItT+ZOvnmVkDoIwKyylmvslxZaJm8eAJCZ0Ewac8nSDJnVTMz1WwsN+WD8xA6isD2r5Gejb02fHYuQicRi91JqrH3zIfHRxlNIrb/hmqsseHFiCNJwHGkstLMTRFHkIiLmZ21mr83OZRJwiVsWLFyb5QnnMiGNZu/Or4oYic2rNu5bknA4j+qV6Y8vySGB6ms3PhsQcLuzKz/+zaRaR+5DYBtCQdSOSQZ/5bbEH5ow/pU1m98puBqzwNQntQ29UP6ACwv3bYanfUrL0P7odT63N+cK203DSHzRKS2l2j1KW+S2PYlfQiPQ9qUAzS+HNDOYbwzfmjvlvgwXo4FXw/jcUjbq/T6lDcjtt1Oqy/zFKS2o6hD2KFkHXp9tCUR2mZ+Sq/N+EqCtOE6z7Vlno6Ewi2otTlXRiyQyR+51aX+VBAUJhzKXBl3QioRmfWleU3mr40XKUHEAcw1ZW6BiGIJY89R61Heg4gRA5ZX9VrcvltQwiiI2J9NLQ23QcToCZeyqaPhsUjoUGK6mU0NDS9Bki4gMnYzG+/LMy+TIOg2SLqYrv0oeSKCoGsR7Ncwe3eu/H5XBEH3ErHSE2S2biyT9y6NiH4Txvb7mFT1UVyNfHcvQUTfAZh38FskXc39T26mJPnaQTOBgP4lApM2vfZDjvj+lRuMByLqlARg5hqH3fzyV0bqly/dcPBq0wEkwf+SVlA4IN4FAABwHACdASpAAEAAPjEUiEMiISEVCZ7kIAMEtgBmB1m46PebuXlAfM3+b/KP+k9oD7QPUi8wD1AeYD9jf1m7CHoAf1D/G9Yb6AH65emp+wHwY/tN+1vuPf4bNIP6Tt2+Nv1kfkfrOEHaj3QjLH+v4ytIvMu/7v2q+336k/6XuGfy7+lf5z7fvm09lHoe/sg321nBnVT8/o/wWq/G9GaaZmFcb9qXVohnKYcG4gSPEfZwZFXKIOjr2CMpX0GalYh8LrXLZVl1rdRwO91KEY/vVaYPgXicjtI66YJ5jOhe8JeIZ4g43vJzjUB8EkFgAAD+/61nTc0AN82wKKBlcbx8nZV5sGsamMuhjxRm51e+zw0mMhrwr5dvVvuRBai3j3Y8VJXsHxVfB6QOZedPuG3CTn2KI/9Kf7/9vf/6WHsDJOGvLth2vjhH/6c+ZKT+Jj0MfqFzeYVtbpoS/TFfAf5p4nmuHCik8rMWrog5hjvtgCacx1P0KUvqlGMk7zIxHP8n+YquNOxSc85sxXCmav2eZQJVw1z7kGyfhViVMXiZStpqxtGk5vjipHtLmu/rgVitcSFh16ODf4bbCPSe2j4vgvQ1iOSUSIh11C6NP5MRoP5CFEZFfyhvIacjRErz/h5DddRVf+V7BcMM67rGfLJM3zidTtgz9ObCFh0U4C70fDoIsBIMbXL9/NYbT1zjNl1gfIAIj3LtngL4EEUP+5d/xgeF1JGzfc7BLnuBeyGVNdqnRkLm3/+DXFtF3s/m18HDzPnTB3YF0UEgYLluNGOMyqx/l4Na8yjfTnurVCumQ4elZjRi/VP/IOMzb1tJKh0GqpSUb5pGc07TLNbc2lJf5yjYeg5Ef+HXzeGeEsUMucQU1P8tMPI7zyt1FCa+hrJ2gi9/ejPtvTysRbsfrgk+cq7qjxIqdaKwP0atzrRLyVLx1ft5ZX/q3koX0bP4oLOIvTfWtvaUGRAFsq7wQTjP7rHVknFdbculKOhqqJvbFsbs3dgMiv9jxHPASmE1IVH4WeODgZH9C/sjG36Vpy6U4D1La19GNZALfDEbUcr7eUk6gdiA1XUb/oicMRqEB3Xv8VLnMo7WexHt/cltEPzIZfllCB6RCRGbkuaqSnz0hr0KN3KhzcRkdazQPto/yOZ9+vp+eH8ytbtVLF/lhWsMlsCjh4P3Pqf/2EXy32Qkv8MaSAEVtN2D37+jM2X8wUev/m4/IRwhQtgdgq5dPT5p3TwzX++KtlYfYO4c5R5uIlLaMv3QbZSTR1j3/ieuEHwhjBzb0mkIsARoVBSsOT8gybhLo04neC/xfstkF4oKj/T4cLrNghQWLEqytXzGq/JMdSfu/uPnAv0tX2izIyYQMX/l369TLfMQxOgCnOC+XDI1/pGtbPwA/d+nRGy/Z/v8uSIUXZpks+0SmxWFqlf+xD3W+Dqe0SWrPY4Ej/ryQOikOM01BOih5gxr8XQi3NJnZYASZjvkV5zekgwebmjpc4KUFFbanhmd//7r9HPnsLvR/zphIf+0g8mBUQbecX3T33Zud99X/yzR0smzOuj6iTdOTXQXJVVVtFRqDLhqBJR8gFel7GQw2lFd9hCHI7fWsY58JWp5qeqYr/L1ugIL4PiJUYf/iQL/ySfhHU/mxqUcMcP/i+BdUOLtKOoDRurPXq07/+/EL3gPA/H9yAp5A25JaPp9KHcZ3TyRdrFpdR4kA4IvM4DDHGkQ3gy7JbjaAHAyeM1ZYMk4bk+QkrTOWI1SVMMEPsXtvsrbf3zloblxbdb49mDVLXsGXQjz6b8kaZyaik9/O8WZznoqyY279G5V/+L8by8RcI4zOVf74IbJHKq6y9pEXedQHokZkmfzH598UIb/8/XizFarJ5AO4/AtR9X1HSvR8tJ5qWUsxpgAbluhVZwME0NL6L1arBMMAGPYTvazn/0k3ZjJeLEej9BdBM2sMu55Yh1Pks+uZs/KGM0sgwd03AcOKQRUtTKPR9MEYqXw3qBVuEMgs5QAAA==",
    ExtremeTrialKey:
      "data:image/webp;base64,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",
    Chi: "data:image/webp;base64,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",
    Nectar:
      "data:image/webp;base64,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",
    BlessingStones:
      "data:image/webp;base64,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",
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

  const _nrsAdminListeners = [];
  window.NIRuneSimBridge = {
    isAdminMode: () => Boolean(runeStatsRuntime.unlockToken),
    onAdminChange: (fn) => {
      if (typeof fn === "function") _nrsAdminListeners.push(fn);
    },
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

  function _notifyAdminListeners() {
    _nrsAdminListeners.forEach((fn) => {
      try {
        fn(Boolean(runeStatsRuntime.unlockToken));
      } catch (e) {}
    });
  }

  function syncHeaderBanner() {
    _notifyAdminListeners();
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

window.formatGameNumber = formatGameNumber;
window.formatShortLog10 = formatShortLog10;
window.parseGameNumber = parseGameNumber;
