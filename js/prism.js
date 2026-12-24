// =========================================================================
// PRISM.JS — Prism Mode (Income, Capsules, Chests, Expeditions & Mode Switcher)
// =========================================================================

window.addEventListener("DOMContentLoaded", () => {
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

  let lastAppMode = "rune";
  const APP_MODE_ORDER = { rune: 0, prism: 1, other: 2 };

  function switchAppMode(mode) {
    const activeCls =
      "px-3 py-1 rounded text-xs font-medium text-center transition btn-primary";
    const idleCls =
      "px-3 py-1 rounded text-xs font-medium text-center transition text-[#9ca3af] hover:text-white";
    let activeGrid = runeModeGrid;
    if (mode === "prism") {
      runeModeGrid.classList.add("hidden");
      prismModeGrid.classList.remove("hidden");
      if (otherModeGrid) otherModeGrid.classList.add("hidden");
      btnModePrism.className = activeCls;
      btnModeRune.className = idleCls;
      if (btnModeOther) btnModeOther.className = idleCls;
      activeGrid = prismModeGrid;
    } else if (mode === "other" && otherModeGrid) {
      runeModeGrid.classList.add("hidden");
      prismModeGrid.classList.add("hidden");
      otherModeGrid.classList.remove("hidden");
      btnModeRune.className = idleCls;
      btnModePrism.className = idleCls;
      if (btnModeOther) btnModeOther.className = activeCls;
      activeGrid = otherModeGrid;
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
      activeGrid = runeModeGrid;
    }
    const prevIdx = APP_MODE_ORDER[lastAppMode] ?? 0;
    const nextIdx = APP_MODE_ORDER[mode] ?? 0;
    const dirCls =
      nextIdx > prevIdx
        ? "page-enter-right"
        : nextIdx < prevIdx
          ? "page-enter-left"
          : "page-enter";
    window.__activeAppMode = mode;
    const notationToggleEl = document.getElementById("runeNotationToggle");
    if (notationToggleEl) {
      notationToggleEl.classList.toggle("hidden", mode !== "rune");
      notationToggleEl.classList.toggle("flex", mode === "rune");
    }
    lastAppMode = mode;
    if (window.triggerSoftSwap && activeGrid) {
      window.triggerSoftSwap(activeGrid, dirCls);
    }
    try {
      localStorage.setItem("noob_rune_sim_active_mode", mode);
    } catch (e) {}
  }

  function isWeekendPrismMode() {
    return Boolean(document.getElementById("prismModeWeekendCheck")?.checked);
  }

  function formatSyncedPrismValue(val) {
    if (!isFinite(val) || val <= 0) return "";
    return formatGameNumber(val, 2);
  }

  function getActivePrismPerCycle() {
    if (isWeekendPrismMode()) {
      return parsePrismNumberAllowZero(
        document.getElementById("prismWeekendPerCycleInput")?.value,
        0,
      );
    }
    return parsePrismNumberAllowZero(
      document.getElementById("prismPerCycleInput")?.value,
      0,
    );
  }

  function syncPrismInputModeUI() {
    const isWknd = isWeekendPrismMode();
    const normalInp = document.getElementById("prismPerCycleInput");
    const weekendInp = document.getElementById("prismWeekendPerCycleInput");
    const normalShell = document.getElementById("prismNormalInputShell");
    const weekendShell = document.getElementById("prismWeekendInputShell");

    if (normalInp) normalInp.disabled = isWknd;
    if (weekendInp) weekendInp.disabled = !isWknd;
    if (normalShell) normalShell.classList.toggle("prism-input-locked", isWknd);
    if (weekendShell)
      weekendShell.classList.toggle("prism-input-locked", !isWknd);

    if (!isWknd && normalInp && weekendInp) {
      const raw = normalInp.value.trim();
      if (!raw) {
        weekendInp.value = "";
      } else {
        const nVal = parsePrismNumberAllowZero(raw, 0);
        weekendInp.value = nVal > 0 ? formatSyncedPrismValue(nVal * 1.5) : "0";
      }
    } else if (isWknd && normalInp && weekendInp) {
      const raw = weekendInp.value.trim();
      if (!raw) {
        normalInp.value = "";
      } else {
        const wVal = parsePrismNumberAllowZero(raw, 0);
        normalInp.value = wVal > 0 ? formatSyncedPrismValue(wVal / 1.5) : "0";
      }
    }

    // Hide Weekend Boost checkboxes on Chests, Expeditions, and Passive Prism when Weekend mode is active
    [
      "chestWeekendBoostRow",
      "prismWeekendBoostRow",
      "expoWeekendBoostRow",
    ].forEach((rowId) => {
      const el = document.getElementById(rowId);
      if (el) el.classList.toggle("hidden", isWknd);
    });
  }

  // =====================================================================
  // CAPSULE DATABASE & LUCK / PITY ENGINE
  // =====================================================================
  const CAPSULE_BASE_SECONDS = 1.175;
  const CAPSULE_LUCK_EXP = {
    Common: 0,
    Uncommon: 0.35,
    Rare: 0.6,
    Epic: 0.8,
    Legendary: 1,
    Mythical: 0.99,
    Secret: 0.9,
    Divine: 0.9,
    Exclusive: 0.7,
  };

  const CAPSULE_RARITY_STYLES = {
    Common: {
      bg: "linear-gradient(180deg,#cccccc,#989898)",
      text: "#111318",
      border: "rgba(204,204,204,0.45)",
    },
    Uncommon: {
      bg: "linear-gradient(180deg,#00ff00,#00aa00)",
      text: "#062106",
      border: "rgba(0,255,0,0.4)",
    },
    Rare: {
      bg: "linear-gradient(180deg,#00aaff,#007bb9)",
      text: "#041b2c",
      border: "rgba(0,170,255,0.45)",
    },
    Epic: {
      bg: "linear-gradient(180deg,#aa00ff,#8100c1)",
      text: "#f8ecff",
      border: "rgba(170,0,255,0.5)",
    },
    Legendary: {
      bg: "linear-gradient(180deg,#ffff00,#a7a700)",
      text: "#221e00",
      border: "rgba(255,255,0,0.5)",
    },
    Mythical: {
      bg: "linear-gradient(180deg,#ff0000,#aa0000,#ff0000)",
      text: "#fff1f1",
      border: "rgba(255,60,60,0.55)",
    },
    Secret: {
      bg: "linear-gradient(180deg,#303030,#181818,#2f2d2d)",
      text: "#f3f4f6",
      border: "rgba(255,255,255,0.35)",
    },
    Divine: {
      bg: "linear-gradient(180deg,#ffff7f,#ffaa7f,#ffff7f)",
      text: "#2b1600",
      border: "rgba(255,200,127,0.65)",
    },
    Exclusive: {
      bg: "linear-gradient(180deg,#aa55ff,#ff55ff)",
      text: "#1f052b",
      border: "rgba(255,85,255,0.5)",
    },
  };

  const CAPSULE_DATABASE = [
    // Prism Capsules
    {
      key: "Classic",
      category: "prism",
      cost: 1e9,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Poor", rarity: "Common", chance: 57.945 },
        { name: "Zombie", rarity: "Uncommon", chance: 28.975 },
        { name: "Baddie", rarity: "Rare", chance: 10.05 },
        { name: "Rich", rarity: "Epic", chance: 2.99 },
        { name: "Magician", rarity: "Legendary", chance: 1 },
        { name: "King", rarity: "Mythical", chance: 0.05 },
        { name: "Galaxy", rarity: "Secret", chance: 0.0025, pity: 40000 },
      ],
    },
    {
      key: "Super",
      category: "prism",
      cost: 7.5e9,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Snowman", rarity: "Common", chance: 57.945 },
        { name: "Miner", rarity: "Uncommon", chance: 28.975 },
        { name: "Manager", rarity: "Rare", chance: 10.05 },
        { name: "Gingerbread", rarity: "Epic", chance: 2.99 },
        { name: "Golem", rarity: "Legendary", chance: 1 },
        { name: "Dragon", rarity: "Mythical", chance: 0.05 },
        { name: "Vampire", rarity: "Secret", chance: 0.001, pity: 100000 },
      ],
    },
    {
      key: "Ancient",
      category: "prism",
      cost: 1.25e11,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Bandit", rarity: "Common", chance: 73.945 },
        { name: "Nomand", rarity: "Uncommon", chance: 20.975 },
        { name: "Gunslinger", rarity: "Rare", chance: 5.05 },
        { name: "Sultan", rarity: "Epic", chance: 1.39 },
        { name: "Archaeologist", rarity: "Legendary", chance: 0.35 },
        { name: "Alchemist", rarity: "Mythical", chance: 0.0125 },
        { name: "Anubis", rarity: "Secret", chance: 0.0004, pity: 75000 },
      ],
    },
    {
      key: "Cosmic",
      category: "prism",
      cost: 5e14,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Aerus", rarity: "Common", chance: 99.7 },
        { name: "Aquarus", rarity: "Uncommon", chance: 0.3 },
        { name: "Terrus", rarity: "Rare", chance: 0.03 },
        { name: "Ignitus", rarity: "Epic", chance: 0.004 },
        { name: "Chronus", rarity: "Legendary", chance: 0.0005 },
        {
          name: "Spatialis",
          rarity: "Mythical",
          chance: 0.00014285714285714287,
        },
        { name: "Luminus", rarity: "Secret", chance: 0.000025, pity: 175000 },
      ],
    },
    {
      key: "Yin Yang",
      category: "prism",
      cost: 1e17,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Yin", rarity: "Common", chance: 49.9995 },
        { name: "Yang", rarity: "Common", chance: 49.9995 },
        { name: "Duality", rarity: "Secret", chance: 0.000005, pity: 250000 },
      ],
    },
    {
      key: "Underwater",
      category: "prism",
      cost: 3e18,
      costCurrency: "Prism",
      fullLuck: false,
      minions: [
        { name: "Sailor", rarity: "Common", chance: 99.7 },
        { name: "Pufferfish", rarity: "Uncommon", chance: 0.15 },
        { name: "Fish", rarity: "Rare", chance: 0.01 },
        { name: "Mermaid", rarity: "Epic", chance: 0.0008 },
        { name: "Captain", rarity: "Legendary", chance: 0.00002 },
        { name: "Shark", rarity: "Mythical", chance: 0.000002 },
        { name: "Kraken", rarity: "Secret", chance: 5e-7, pity: 150000 },
      ],
    },
    {
      key: "Olympus",
      category: "prism",
      cost: 2.5e21,
      costCurrency: "Prism",
      fullLuck: true,
      minions: [
        { name: "Knight", rarity: "Common", chance: 99.9 },
        { name: "Satyr", rarity: "Uncommon", chance: 0.00008 },
        { name: "Minotaur", rarity: "Rare", chance: 0.000025 },
        { name: "Griffin", rarity: "Epic", chance: 0.000006666666666666667 },
        {
          name: "Medusa",
          rarity: "Legendary",
          chance: 0.000001818181818181818,
        },
        { name: "Eros", rarity: "Mythical", chance: 5e-7 },
        { name: "Zeus", rarity: "Secret", chance: 8e-8, pity: 150000 },
      ],
    },
    {
      key: "Shrine",
      category: "prism",
      cost: 3.5e27,
      costCurrency: "Prism",
      fullLuck: true,
      minions: [
        { name: "Astus", rarity: "Common", chance: 99.9 },
        { name: "Jogo", rarity: "Uncommon", chance: 0.000025 },
        { name: "Zaruto", rarity: "Rare", chance: 0.000006666666666666667 },
        { name: "Kugo", rarity: "Epic", chance: 0.000002 },
        { name: "Liffy", rarity: "Legendary", chance: 5.714285714285714e-7 },
        { name: "Shadoe", rarity: "Mythical", chance: 1.4285714285714285e-7 },
        { name: "Kaniki", rarity: "Secret", chance: 2e-8, pity: 150000 },
        { name: "Zero Two", rarity: "Divine", chance: 1e-9 },
      ],
    },
    {
      key: "Polar",
      category: "prism",
      cost: 2e28,
      costCurrency: "Prism",
      fullLuck: true,
      minions: [
        { name: "Eskimo", rarity: "Common", chance: 99.9 },
        { name: "Penguin", rarity: "Rare", chance: 0.0000028571428571428573 },
        { name: "Yeti", rarity: "Mythical", chance: 1.3333333333333334e-7 },
      ],
    },
    // Event / Special Capsules
    {
      key: "Football",
      category: "event",
      cost: 2.5e41,
      costCurrency: "Goals",
      fullLuck: false,
      minions: [
        { name: "David", rarity: "Common", chance: 73.945 },
        { name: "Neymar", rarity: "Uncommon", chance: 20.975 },
        { name: "Ronaldinho", rarity: "Rare", chance: 5.05 },
        { name: "Maradona", rarity: "Epic", chance: 1.99 },
        { name: "Pele", rarity: "Legendary", chance: 0.45 },
        { name: "Messi", rarity: "Mythical", chance: 0.025 },
        { name: "Ronaldo", rarity: "Secret", chance: 0.0015, pity: 75000 },
      ],
    },
    {
      key: "Halloween",
      category: "event",
      cost: 5e26,
      costCurrency: "CandyCorn",
      fullLuck: true,
      minions: [
        { name: "Skeleton", rarity: "Common", chance: 84.876 },
        { name: "Undead", rarity: "Uncommon", chance: 12 },
        { name: "Scarecrow", rarity: "Rare", chance: 2.5 },
        { name: "Haunted Doll", rarity: "Epic", chance: 0.5 },
        { name: "Clown", rarity: "Legendary", chance: 0.1 },
        { name: "Reaper", rarity: "Mythical", chance: 0.02 },
        { name: "Ghostdeer", rarity: "Secret", chance: 0.004, pity: 5000 },
      ],
    },
    {
      key: "Thanksgiving",
      category: "event",
      cost: 2.5e7,
      costCurrency: "Pies",
      fullLuck: true,
      minions: [
        { name: "Rex", rarity: "Common", chance: 92 },
        { name: "Messor", rarity: "Uncommon", chance: 7 },
        { name: "Auraus", rarity: "Rare", chance: 1 },
        { name: "Astra", rarity: "Epic", chance: 0.15 },
        { name: "Infernous", rarity: "Legendary", chance: 0.02 },
        { name: "Fridge", rarity: "Mythical", chance: 0.005 },
        { name: "Empyreus", rarity: "Secret", chance: 0.001, pity: 10000 },
      ],
    },
    {
      key: "Christmas",
      category: "event",
      cost: 2e21,
      costCurrency: "Snow",
      fullLuck: true,
      minions: [
        { name: "Frost Warrior", rarity: "Common", chance: 97.7155 },
        { name: "Ms Claus", rarity: "Rare", chance: 2 },
        { name: "Angel", rarity: "Epic", chance: 0.25 },
        { name: "Christmas Tree", rarity: "Legendary", chance: 0.03 },
        { name: "The Grinch", rarity: "Mythical", chance: 0.004 },
        { name: "Snow Queen", rarity: "Secret", chance: 0.0005, pity: 25000 },
      ],
    },
  ];

  const CAPSULE_BY_KEY = Object.fromEntries(
    CAPSULE_DATABASE.map((c) => [c.key, c]),
  );

  function formatCapsuleCurrencyName(curKey) {
    if (curKey === "CandyCorn") return "Candy Corn";
    return typeof formatRuneCurrencyLabel === "function"
      ? formatRuneCurrencyLabel(curKey)
      : String(curKey || "");
  }

  function renderStyledCurrencyText(amountText, curKey) {
    const label = formatCapsuleCurrencyName(curKey);
    const grad =
      window.NIRuneSimBridge &&
      typeof window.NIRuneSimBridge.getCurrencyGradient === "function"
        ? window.NIRuneSimBridge.getCurrencyGradient(curKey)
        : "linear-gradient(180deg,#ffffff,#d1d5db)";
    return `<span>${escapeHtmlText(amountText)}</span> <span style="background:${grad};-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700;">${escapeHtmlText(label)}</span>`;
  }

  function formatCapsuleDurationLog10(secL) {
    if (secL === null || secL === undefined || isNaN(secL)) return "∞";
    if (secL < -2) return "<0.01s";
    const YEAR_L = Math.log10(31557600);
    if (secL >= YEAR_L + 2) {
      return `${formatShortLog10(secL - YEAR_L)}y`;
    }
    if (secL >= YEAR_L) {
      const yrs = Math.pow(10, secL - YEAR_L);
      return `${stripDecimalZeros(yrs.toFixed(yrs < 10 ? 2 : 1))}y`;
    }
    return formatPrismDuration(Math.pow(10, secL));
  }

  function formatCapsuleOddsPair(oneInL) {
    if (oneInL === null || oneInL === undefined || isNaN(oneInL)) {
      return { main: "-", sub: "" };
    }
    const clampedL = Math.max(0, oneInL);
    const oneInStr =
      clampedL < 3
        ? `1 in ${stripDecimalZeros(Math.pow(10, clampedL).toFixed(clampedL < 1 ? 2 : 1))}`
        : `1 in ${formatShortLog10(clampedL)}`;
    let pctStr = "";
    if (clampedL <= 8) {
      const pct = Math.pow(10, 2 - clampedL);
      if (pct >= 10) pctStr = `${stripDecimalZeros(pct.toFixed(2))}%`;
      else if (pct >= 0.01) pctStr = `${stripDecimalZeros(pct.toFixed(3))}%`;
      else pctStr = `${pct.toPrecision(2)}%`;
    } else {
      pctStr = `<0.000001%`;
    }
    return { main: oneInStr, sub: pctStr };
  }

  // Exact expected capsules for a minion with single-open log10 probability pL and optional hard pity N:
  // E[capsules] = (1 - (1 - p)^N) / p
  function calcExpectedCapsulesLog10(pL, pity) {
    if (!pity || pity <= 0) return Math.max(0, -pL);
    if (pL <= -15) return Math.log10(pity);
    const p = Math.pow(10, pL);
    if (p >= 1) return 0;
    const u = pity * Math.log1p(-p);
    const expected = u < -50 ? 1 / p : -Math.expm1(u) / p;
    return Math.log10(Math.max(1, expected));
  }

  function populateCapsulePackSelect() {
    const sel = document.getElementById("capsulePackSelect");
    if (!sel) return;
    const prismGroup = document.createElement("optgroup");
    prismGroup.label = "Prism Capsules";
    const eventGroup = document.createElement("optgroup");
    eventGroup.label = "Event Capsules";

    CAPSULE_DATABASE.forEach((cap) => {
      const opt = document.createElement("option");
      opt.value = cap.key;
      const costStr = formatShortLog10(Math.log10(cap.cost));
      const curName = formatCapsuleCurrencyName(cap.costCurrency);
      opt.textContent = `${cap.key} — ${costStr} ${curName}`;
      if (cap.category === "event") eventGroup.appendChild(opt);
      else prismGroup.appendChild(opt);
    });

    sel.innerHTML = "";
    sel.appendChild(prismGroup);
    sel.appendChild(eventGroup);
  }

  populateCapsulePackSelect();

  function updatePrismModeCalculators() {
    syncPrismInputModeUI();
    const isWkndMode = isWeekendPrismMode();
    const prismPerCycle = getActivePrismPerCycle();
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

    // Update Box 2: Capsule Calculator (Pack, Bulk, Luck, Gamepass & Secret Pity)
    const packSelEl = document.getElementById("capsulePackSelect");
    const selectedPackKey =
      packSelEl && CAPSULE_BY_KEY[packSelEl.value]
        ? packSelEl.value
        : CAPSULE_DATABASE[0].key;
    const activeCapsule = CAPSULE_BY_KEY[selectedPackKey];

    const bulkRaw = document.getElementById("capsuleBulkInput")?.value ?? "1";
    const bulkBN = parseBigGameNumber(bulkRaw, 1);
    const bulkL =
      bulkBN && bulkBN.gt(new BigNumber(1)) ? Math.max(0, bulkBN.log10()) : 0;

    const luckRaw = document.getElementById("capsuleLuckInput")?.value ?? "1";
    const luckBN = parseBigGameNumber(luckRaw, 1);
    const luckL =
      luckBN && luckBN.gt(new BigNumber(1)) ? Math.max(0, luckBN.log10()) : 0;

    const hasGamepass = Boolean(
      document.getElementById("minionMasterCheckbox")?.checked,
    );
    const openInterval =
      Math.round((CAPSULE_BASE_SECONDS / (hasGamepass ? 1.25 : 1)) * 1000) /
      1000;
    const openIntervalL = Math.log10(openInterval);
    const capsPerSecL = bulkL - openIntervalL;
    const unitCostL = Math.log10(activeCapsule.cost);
    const costPerSecL = unitCostL + capsPerSecL;

    const speedPillEl = document.getElementById("capsuleOpenSpeedPill");
    if (speedPillEl) speedPillEl.textContent = `${openInterval}s / open`;

    const fullLuckPillEl = document.getElementById("capsuleFullLuckPill");
    if (fullLuckPillEl) {
      fullLuckPillEl.classList.toggle("hidden", !activeCapsule.fullLuck);
    }

    const badgeEl = document.getElementById("gamepassBadge");
    if (badgeEl) {
      if (hasGamepass) {
        badgeEl.textContent = `ON (${openInterval}s)`;
        badgeEl.className =
          "text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40 text-center";
      } else {
        badgeEl.textContent = `OFF (${openInterval}s)`;
        badgeEl.className =
          "text-[11px] font-mono px-2 py-0.5 rounded bg-[#181a1f] text-[#9ca3af] border border-[#282b33] text-center";
      }
    }

    const unitCostEl = document.getElementById("capsuleUnitCostStat");
    if (unitCostEl) {
      unitCostEl.innerHTML = renderStyledCurrencyText(
        formatShortLog10(unitCostL),
        activeCapsule.costCurrency,
      );
    }
    const openRateEl = document.getElementById("capsuleOpenRateStat");
    if (openRateEl) {
      const rateStr =
        capsPerSecL < 3
          ? stripDecimalZeros(Math.pow(10, capsPerSecL).toFixed(2))
          : formatShortLog10(capsPerSecL);
      openRateEl.textContent = `${rateStr} /s`;
    }
    const costPerSecEl = document.getElementById("capsuleCostPerSecStat");
    if (costPerSecEl) {
      costPerSecEl.innerHTML = `${renderStyledCurrencyText(formatShortLog10(costPerSecL), activeCapsule.costCurrency)}<span class="text-[#9ca3af]">/s</span>`;
    }

    // Optional Prism sustainment hint when viewing a Prism pack with passive Prism income entered
    const sustainHintEl = document.getElementById("capsuleSustainHint");
    if (sustainHintEl) {
      if (activeCapsule.costCurrency === "Prism" && prismPerSec > 0) {
        const prismPerSecL = Math.log10(prismPerSec);
        sustainHintEl.classList.remove("hidden");
        if (prismPerSecL >= costPerSecL - 1e-12) {
          sustainHintEl.innerHTML = `<span class="text-emerald-400">Self-Sustained &infin;</span> &bull; Passive ${escapeHtmlText(formatGameNumber(prismPerSec))}/s &ge; Cost ${escapeHtmlText(formatShortLog10(costPerSecL))}/s`;
        } else {
          const pct = Math.pow(10, prismPerSecL - costPerSecL) * 100;
          const pctStr =
            pct >= 0.1 ? `${stripDecimalZeros(pct.toFixed(1))}%` : "<0.1%";
          sustainHintEl.innerHTML = `Passive Prism covers <span class="text-amber-300">${pctStr}</span> of continuous opening cost`;
        }
      } else {
        sustainHintEl.classList.add("hidden");
      }
    }

    // Compute luck-weighted probabilities & pity-adjusted expected time/cost for every minion
    let totalWeightL = null;
    const weightedMinions = activeCapsule.minions.map((m) => {
      const exp =
        activeCapsule.fullLuck && m.rarity !== "Common"
          ? 1
          : CAPSULE_LUCK_EXP[m.rarity] || 0;
      const wL = m.chance > 0 ? Math.log10(m.chance) + exp * luckL : null;
      if (wL !== null) {
        totalWeightL = totalWeightL === null ? wL : logAdd10(totalWeightL, wL);
      }
      return { m, wL };
    });

    const tbodyEl = document.getElementById("capsuleMinionTableBody");
    if (tbodyEl) {
      tbodyEl.innerHTML = weightedMinions
        .map(({ m, wL }) => {
          const rStyle =
            CAPSULE_RARITY_STYLES[m.rarity] || CAPSULE_RARITY_STYLES.Common;
          const pL =
            wL !== null && totalWeightL !== null ? wL - totalWeightL : null;
          const oneInL = pL !== null ? Math.max(0, -pL) : null;
          const odds = formatCapsuleOddsPair(oneInL);

          const hasPity = Boolean(m.pity && m.pity > 0);
          const expectedCapsL =
            pL !== null ? calcExpectedCapsulesLog10(pL, m.pity) : null;
          const timeSecL =
            expectedCapsL !== null ? expectedCapsL - capsPerSecL : null;
          const totalCostL =
            expectedCapsL !== null ? expectedCapsL + unitCostL : null;

          let pityMetaHtml = "";
          let maxTimeHtml = "";
          let maxCostHtml = "";
          if (hasPity) {
            const pityL = Math.log10(m.pity);
            const pityTimeL = pityL - capsPerSecL;
            const pityCostL = pityL + unitCostL;
            const pityCountStr = formatShortLog10(pityL);
            pityMetaHtml = `<span class="inline-block ml-1 px-1.5 py-0.2 rounded text-[9px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/35" title="Guaranteed after ${m.pity.toLocaleString()} capsules without pulling">Pity ${escapeHtmlText(pityCountStr)}</span>`;
            maxTimeHtml = `<div class="text-[10px] text-[#6b7280] font-mono">Max ${escapeHtmlText(formatCapsuleDurationLog10(pityTimeL))}</div>`;
            maxCostHtml = `<div class="text-[10px] text-[#6b7280] font-mono">Max ${escapeHtmlText(formatShortLog10(pityCostL))}</div>`;
          }

          return `<tr class="hover:bg-[#151820] transition-colors">
            <td class="py-2 px-2.5 align-middle">
              <div class="font-medium text-[#f3f4f6] leading-tight">${escapeHtmlText(m.name)}</div>
              <div class="mt-0.5 flex flex-wrap items-center gap-1">
                <span class="inline-block px-1.5 py-0.2 rounded text-[9px] font-semibold tracking-wide" style="background:${rStyle.bg};color:${rStyle.text};border:1px solid ${rStyle.border};">${escapeHtmlText(m.rarity)}</span>${pityMetaHtml}
              </div>
            </td>
            <td class="py-2 px-2 text-right align-middle font-mono tabular-nums whitespace-nowrap">
              <div class="text-[#e6e8ec] font-medium">${escapeHtmlText(odds.main)}</div>
              <div class="text-[10px] text-[#6b7280]">${escapeHtmlText(odds.sub)}</div>
            </td>
            <td class="py-2 px-2 text-right align-middle font-mono tabular-nums whitespace-nowrap">
              <div class="text-amber-300 font-semibold">${escapeHtmlText(formatCapsuleDurationLog10(timeSecL))}</div>
              ${maxTimeHtml}
            </td>
            <td class="py-2 px-2.5 text-right align-middle font-mono tabular-nums whitespace-nowrap">
              <div class="text-[#e6e8ec] font-semibold">${renderStyledCurrencyText(formatShortLog10(totalCostL), activeCapsule.costCurrency)}</div>
              ${maxCostHtml}
            </td>
          </tr>`;
        })
        .join("");
    }

    const footerNoteEl = document.getElementById("capsuleCalcFooterNote");
    if (footerNoteEl) {
      const luckLabel =
        luckL < 3
          ? stripDecimalZeros(Math.pow(10, luckL).toFixed(2))
          : formatShortLog10(luckL);
      const hasAnyPity = activeCapsule.minions.some((m) => m.pity);
      const parts = [`Calculated at x${luckLabel} Luck`];
      if (activeCapsule.fullLuck) parts.push("Full Luck (1.0x non-Common)");
      if (hasAnyPity) parts.push("Secret pity factored into Est. Time & Cost");
      footerNoteEl.textContent = parts.join(" • ");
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
    const includeWeekend =
      !isWkndMode && Boolean(weekendCb && weekendCb.checked);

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
    document.getElementById("prismCalcDetails").textContent = isWkndMode
      ? `${formatGameNumber(normalPrism)} Weekend Boosted Prism`
      : includeWeekend && weekendSeconds > 0
        ? `${formatGameNumber(normalPrism)} Normal Prism + ${formatGameNumber(weekendPrism)} Weekend Prism`
        : `${formatGameNumber(normalPrism)} Normal Prism`;

    try {
      localStorage.setItem(
        "noob_prism_sim_settings",
        JSON.stringify({
          prismInputMode: isWkndMode ? "weekend" : "normal",
          prismPerCycle: document.getElementById("prismPerCycleInput").value,
          prismWeekendPerCycle:
            document.getElementById("prismWeekendPerCycleInput")?.value ?? "",
          cycleLength: document.getElementById("prismCycleLengthInput").value,
          capsulePack:
            document.getElementById("capsulePackSelect")?.value ?? "Classic",
          capsuleBulk:
            document.getElementById("capsuleBulkInput")?.value ?? "15",
          capsuleLuck:
            document.getElementById("capsuleLuckInput")?.value ?? "1",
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
          expeditionLuck: document.getElementById("expeditionLuckInput")
            ? document.getElementById("expeditionLuckInput").value
            : "1",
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
      if (ps.prismWeekendPerCycle !== undefined) {
        const wPerEl = document.getElementById("prismWeekendPerCycleInput");
        if (wPerEl) wPerEl.value = ps.prismWeekendPerCycle;
      }
      if (ps.prismInputMode === "weekend") {
        const nChk = document.getElementById("prismModeNormalCheck");
        const wChk = document.getElementById("prismModeWeekendCheck");
        if (nChk) nChk.checked = false;
        if (wChk) wChk.checked = true;
      }
      if (ps.cycleLength !== undefined)
        document.getElementById("prismCycleLengthInput").value = ps.cycleLength;
      if (ps.capsulePack !== undefined && CAPSULE_BY_KEY[ps.capsulePack]) {
        const pSel = document.getElementById("capsulePackSelect");
        if (pSel) pSel.value = ps.capsulePack;
      }
      if (ps.capsuleBulk !== undefined) {
        const bInp = document.getElementById("capsuleBulkInput");
        if (bInp) bInp.value = ps.capsuleBulk;
      }
      if (ps.capsuleLuck !== undefined) {
        const lInp = document.getElementById("capsuleLuckInput");
        if (lInp) lInp.value = ps.capsuleLuck;
      }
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
      if (
        ps.expeditionLuck !== undefined &&
        document.getElementById("expeditionLuckInput")
      ) {
        document.getElementById("expeditionLuckInput").value = String(
          ps.expeditionLuck,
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
  const normalModeChk = document.getElementById("prismModeNormalCheck");
  const weekendModeChk = document.getElementById("prismModeWeekendCheck");
  const refreshAllPrismModules = () => {
    updatePrismModeCalculators();
    window.dispatchEvent(new CustomEvent("prismGainModeChanged"));
  };
  if (normalModeChk) {
    normalModeChk.addEventListener("change", () => {
      normalModeChk.checked = true;
      if (weekendModeChk) weekendModeChk.checked = false;
      refreshAllPrismModules();
    });
  }
  if (weekendModeChk) {
    weekendModeChk.addEventListener("change", () => {
      weekendModeChk.checked = true;
      if (normalModeChk) normalModeChk.checked = false;
      refreshAllPrismModules();
    });
  }

  [
    "prismPerCycleInput",
    "prismWeekendPerCycleInput",
    "prismCycleLengthInput",
    "capsuleBulkInput",
    "capsuleLuckInput",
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
  const capPackSelListenerEl = document.getElementById("capsulePackSelect");
  if (capPackSelListenerEl) {
    capPackSelListenerEl.addEventListener("change", () => {
      updatePrismModeCalculators();
      if (window.triggerSoftSwap) {
        window.triggerSoftSwap(
          document.getElementById("capsuleMinionTableBody"),
          "ni-cascade",
        );
      }
    });
  }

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
    return getActivePrismPerCycle();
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

    const chestWeekendMult =
      !isWeekendPrismMode() &&
      document.getElementById("chestWeekendBoostCheckbox")?.checked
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

  ["prismPerCycleInput", "prismWeekendPerCycleInput"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => generateChestRollEstimate());
  });
  window.addEventListener("prismGainModeChanged", () => {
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
      "data:image/webp;base64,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",
    "2x Capsule Luck":
      "data:image/webp;base64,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",
    "2x Drops Luck":
      "data:image/webp;base64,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",
    "2x Expedition Luck":
      "data:image/webp;base64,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",
    CardToken:
      "data:image/webp;base64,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",
    "2x Mastery XP":
      "data:image/webp;base64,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",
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
        {
          name: "EnchantToken",
          chance: 0.5,
          amount: 2,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Rune Bulk",
          chance: 0.125,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Rune Luck",
          chance: 0.25,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Rune Speed",
          chance: 0.125,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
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
        {
          name: "2x Rune Luck",
          chance: 0.25,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
      ],
    },
    {
      id: "hard",
      name: "Hard",
      styleClass: "expo-hard",
      chance: 96.5,
      multiplier: 1,
      rewards: [
        {
          name: "2x Rune Bulk",
          chance: 0.25,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        { name: "EnchantToken", chance: 2, amount: 5 },
        {
          name: "2x Rune Speed",
          chance: 0.25,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Rune Luck",
          chance: 0.25,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
      ],
    },
    {
      id: "extreme",
      name: "Extreme",
      styleClass: "expo-extreme",
      chance: 96.55,
      multiplier: 1.25,
      rewards: [
        {
          name: "2x Capsule Luck",
          chance: 0.2,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Drops Luck",
          chance: 0.2,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        { name: "EnchantToken", chance: 3, amount: 450 },
        {
          name: "2x Expedition Luck",
          chance: 0.2,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
      ],
    },
    {
      id: "galaxy",
      name: "Galaxy",
      styleClass: "expo-galaxy",
      chance: 94.76,
      multiplier: 1.5,
      rewards: [
        {
          name: "2x Rune Bulk",
          chance: 0.12,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        { name: "EnchantToken", chance: 3, amount: 650 },
        { name: "CardToken", chance: 3, amount: 1 },
        {
          name: "2x Mastery XP",
          chance: 0.04,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
        {
          name: "2x Expedition Luck",
          chance: 0.12,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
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
        {
          name: "2x Mastery XP",
          chance: 0.15,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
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
        {
          name: "2x Mastery XP",
          chance: 0.1,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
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
        {
          name: "2x Rune Speed",
          chance: 0.05,
          amount: 1,
          boostedByLuck: true,
          maxChance: 25,
        },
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
        {
          name: "2x Rune Bulk",
          chance: 0.01,
          amount: 8,
          boostedByLuck: true,
          maxChance: 5,
        },
        {
          name: "2x Rune Speed",
          chance: 0.005,
          amount: 8,
          boostedByLuck: true,
          maxChance: 5,
        },
        {
          name: "2x Expedition Luck",
          chance: 0.01,
          amount: 8,
          boostedByLuck: true,
          maxChance: 5,
        },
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

    function computeExpeditionPool(exp, expeditionLuck) {
      // In-game Expedition chances are NOT re-normalized by totalWeight:
      // non-luck rewards (including Prism) keep their exact fixed chance,
      // while boostedByLuck rewards scale directly as min(maxChance, chance * expeditionLuck).
      const prismProb = exp.chance / 100;
      const rewards = (exp.rewards || []).map((reward) => {
        let effChance = reward.chance;
        let capped = false;
        if (reward.boostedByLuck) {
          const cap = reward.maxChance != null ? reward.maxChance : 100;
          const boosted = reward.chance * expeditionLuck;
          effChance = Math.min(cap, boosted);
          capped = boosted >= cap;
        }
        return {
          reward,
          effChance,
          prob: effChance / 100,
          capped,
        };
      });
      return { prismProb, rewards };
    }

    function formatExpoPct(pct) {
      if (pct >= 10) return stripDecimalZeros(pct.toFixed(1));
      if (pct >= 1) return stripDecimalZeros(pct.toFixed(2));
      return stripDecimalZeros(pct.toFixed(3));
    }

    function updateExpeditionEstimator() {
      const currentGain = getActivePrismPerCycle();
      const rawTimeStr = expeditionTimeInputEl.value;
      const totalSeconds = parsePrismTimeInput(rawTimeStr);

      // Expeditions roll once every 1 minute (60 seconds — ExpeditionTime: 60)
      const totalRolls = Math.floor(totalSeconds / 60);

      document.getElementById("parsedExpeditionTimeLabel").textContent =
        formatParsedTimeLabel(totalSeconds);
      document.getElementById("expeditionRollsSummaryLabel").textContent =
        `${formatGameNumber(totalRolls, 0)} ${totalRolls === 1 ? "Roll" : "Rolls"} (1 / min)`;

      let totalExpectedPrism = 0;
      let totalExpectedPerMin = 0;
      let selectedCount = 0;

      const expeditionLuckInputEl = document.getElementById(
        "expeditionLuckInput",
      );
      const rawLuckVal = expeditionLuckInputEl
        ? parseGameNumber(expeditionLuckInputEl.value, 1)
        : 1;
      const expeditionLuck =
        Number.isFinite(rawLuckVal) && rawLuckVal > 0
          ? Math.max(1, rawLuckVal)
          : 1;
      const parsedLuckEl = document.getElementById("parsedExpeditionLuckLabel");
      if (parsedLuckEl) {
        parsedLuckEl.textContent = `${formatGameNumber(expeditionLuck, 2)}×`;
      }

      const expoWeekendMult =
        !isWeekendPrismMode() &&
        document.getElementById("expoWeekendBoostCheckbox")?.checked
          ? 1.5
          : 1;

      const getRewardSortGroup = (name) => {
        if (name.startsWith("2x ")) return 0; // Potions
        if (name === "EnchantToken") return 1; // Enchant Shards
        return 2; // Other items
      };

      const rowsHtml = EXPEDITIONS.map((exp) => {
        const isEnabled = window.__expeditionEnabledState[exp.id] !== false;
        const pool = computeExpeditionPool(exp, expeditionLuck);
        const prismPerHit = currentGain * exp.multiplier * expoWeekendMult;
        const expectedPerMin = prismPerHit * pool.prismProb;
        const expectedPrism = totalRolls * expectedPerMin;

        if (isEnabled) {
          totalExpectedPerMin += expectedPerMin;
          totalExpectedPrism += expectedPrism;
          selectedCount++;
        }

        const rewardsHtml = [...pool.rewards]
          .sort(
            (a, b) =>
              getRewardSortGroup(a.reward.name) -
              getRewardSortGroup(b.reward.name),
          )
          .map(({ reward, effChance, prob, capped }) => {
            const rawExpected = totalRolls * prob * reward.amount;
            if (rawExpected < 0.05) return "";
            const formattedAmount =
              rawExpected < 10
                ? stripDecimalZeros(rawExpected.toFixed(1))
                : formatGameNumber(Math.round(rawExpected), 1);
            const iconUrl = EXPEDITION_REWARD_ICONS[reward.name] || "";
            const imgHtml = iconUrl
              ? `<img src="${iconUrl}" alt="${reward.name}" class="w-full h-full object-contain p-1">`
              : "";
            const effPct = formatExpoPct(effChance);
            const basePct = stripDecimalZeros(Number(reward.chance).toFixed(3));
            const luckInfo = reward.boostedByLuck
              ? `Luck-boosted · ${basePct}% → ${effPct}% (Cap ${reward.maxChance ?? 100}%${capped ? ", Capped" : ""})`
              : `Fixed ${effPct}% (not affected by Expo Luck)`;
            const tileBorder =
              reward.boostedByLuck && expeditionLuck > 1
                ? "border-emerald-500/40"
                : "border-[#282b33]";
            return `
              <div class="relative w-11 h-11 shrink-0 rounded bg-[#101114] border ${tileBorder} flex items-center justify-center" title="${reward.name} (×${reward.amount}/drop · ${luckInfo})">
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

        const prismPctStr = formatExpoPct(exp.chance);
        const prismTitle = `Fixed ${prismPctStr}% Prism chance · ${formatGameNumber(prismPerHit, 2)} Prism per hit (${exp.multiplier}× cycle)`;

        return `
          <div class="grid items-center px-3 py-2 gap-2 hover:bg-[#1b1d24] transition text-center ${isEnabled ? "" : "opacity-45"}" style="grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr) 2.25rem;">
            <div class="flex flex-col items-center justify-center min-w-0 text-center">
              <div class="text-base font-semibold ${exp.styleClass} truncate text-center">${exp.name}</div>
              ${rewardsRowHtml}
            </div>
            <div class="text-center font-mono shrink-0 tabular-nums" title="${prismTitle}">
              <div class="text-base font-semibold prism-glow text-center">${formatGameNumber(expectedPrism, 2)}</div>
              <div class="text-[10px] text-[#6b7280] text-center">${prismPctStr}% · ${formatGameNumber(prismPerHit, 2)}/hit</div>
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

    const expeditionLuckInputEl = document.getElementById(
      "expeditionLuckInput",
    );
    if (expeditionLuckInputEl) {
      expeditionLuckInputEl.addEventListener("input", () => {
        updateExpeditionEstimator();
        updatePrismModeCalculators();
      });
    }

    document.querySelectorAll(".expo-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        expeditionTimeInputEl.value =
          btn.getAttribute("data-expo-time") || "30m";
        updateExpeditionEstimator();
        updatePrismModeCalculators();
      });
    });

    ["prismPerCycleInput", "prismWeekendPerCycleInput"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", () => updateExpeditionEstimator());
    });
    window.addEventListener("prismGainModeChanged", () => {
      updateExpeditionEstimator();
    });

    updateExpeditionEstimator();
  }
});
