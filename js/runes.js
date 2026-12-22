// =========================================================================
// RUNES.JS — Rune Mode (Selection, Engine, Simulator, Target Level, Viewer & Sacrifice)
// =========================================================================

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
  viewRune: true,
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

  if (
    packName === "Snow" ||
    packName === "Jingle" ||
    packName === "Gift" ||
    packName === "Gears"
  )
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
  if (window.triggerSoftSwap) {
    window.triggerSoftSwap(document.getElementById("runePackPills"));
    window.triggerSoftSwap(
      document.getElementById("combinedRunesList"),
      "ni-cascade",
    );
  }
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
  if (window.triggerSoftSwap) {
    window.triggerSoftSwap(
      document.getElementById("combinedRunesList"),
      "ni-cascade",
    );
  }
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
  const maxLvlLabel =
    maxLvlText === "???" && hasCurrMax
      ? `Max Lv. ??? (Curr ${formatGameNumber(Math.floor(rawCurrMax), 0)})`
      : `Max Lv. ${maxLvlText}`;
  const maxLvlHtml =
    (!isNoob || maxLvlText === "???") && maxLvlText
      ? `<span class="text-[10px] font-mono text-[#6b7280] leading-tight">${maxLvlLabel}</span>`
      : "";

  return `
    <div class="rune-pool-row grid items-center px-2.5 py-2 gap-2 text-center ${isNoob ? "noobinial-row" : ""}" style="grid-template-columns: ${gridTemplate}">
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

const RUNE_STATS_API = {
  endpoint: "https://rune-stats-api.niroxed.workers.dev",
  turnstileSiteKey: "0x4AAAAAAG01qc7yotFQ3x54",
};

const rvStatCache = new Map(); // "pack::rune::level" -> { boosts, colors, unsetCapLevel }
const rvUnsetCapCache = new Map(); // "pack::rune" -> number
let rvSessionToken = null;
let rvSessionExp = 0;
let rvSessionPromise = null;
let rvTurnstileWidgetId = null;
let rvTurnstileResolve = null;
let rvTurnstileReject = null;
let rvActiveRequestId = 0;
let rvFetchDebounceTimer = null;

function isTurnstileConfigured() {
  return (
    Boolean(RUNE_STATS_API.endpoint) &&
    Boolean(RUNE_STATS_API.turnstileSiteKey) &&
    RUNE_STATS_API.turnstileSiteKey !== "PASTE_YOUR_TURNSTILE_SITE_KEY_HERE"
  );
}

function waitForTurnstileReady(timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    if (window.turnstile && typeof window.turnstile.render === "function") {
      resolve(window.turnstile);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.turnstile && typeof window.turnstile.render === "function") {
        clearInterval(timer);
        resolve(window.turnstile);
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(timer);
        reject(new Error("Turnstile script timed out"));
      }
    }, 100);
  });
}

function setTurnstileMountVisible(mount, visible) {
  if (!mount) return;
  if (visible) {
    mount.style.cssText =
      "position:fixed;bottom:16px;right:16px;opacity:1;pointer-events:auto;z-index:9999;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.45);";
  } else {
    mount.style.cssText =
      "position:fixed;bottom:0;right:0;opacity:0;pointer-events:none;z-index:-1;";
  }
}

async function fetchWithTimeout(url, options, timeoutMs = 10000) {
  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : null;
  try {
    return await fetch(
      url,
      controller ? { ...options, signal: controller.signal } : options,
    );
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw new Error("Stats server timed out — try again.");
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function getTurnstileToken() {
  const ts = await waitForTurnstileReady();
  let mount = document.getElementById("rvTurnstileMount");
  if (!mount) {
    mount = document.createElement("div");
    mount.id = "rvTurnstileMount";
    setTurnstileMountVisible(mount, false);
    document.body.appendChild(mount);
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    let timeoutId = null;

    const clearPendingTimeout = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const finishResolve = (token) => {
      if (settled) return;
      settled = true;
      clearPendingTimeout();
      setTurnstileMountVisible(mount, false);
      rvTurnstileResolve = null;
      rvTurnstileReject = null;
      resolve(token);
    };

    const finishReject = (err) => {
      if (settled) return;
      settled = true;
      clearPendingTimeout();
      setTurnstileMountVisible(mount, false);
      rvTurnstileResolve = null;
      rvTurnstileReject = null;
      reject(err);
    };

    rvTurnstileResolve = finishResolve;
    rvTurnstileReject = finishReject;

    timeoutId = setTimeout(() => {
      finishReject(new Error("Verification timed out — try again."));
    }, 12000);

    try {
      if (rvTurnstileWidgetId == null) {
        rvTurnstileWidgetId = ts.render(mount, {
          sitekey: RUNE_STATS_API.turnstileSiteKey,
          execution: "execute",
          appearance: "interaction-only",
          callback: (token) => {
            if (rvTurnstileResolve) rvTurnstileResolve(token);
          },
          "before-interactive-callback": () => {
            clearPendingTimeout();
            setTurnstileMountVisible(mount, true);
          },
          "after-interactive-callback": () => {
            setTurnstileMountVisible(mount, false);
          },
          "error-callback": (code) => {
            if (rvTurnstileReject) {
              rvTurnstileReject(
                new Error(
                  code
                    ? `Verification failed (${code})`
                    : "Turnstile verification failed",
                ),
              );
            }
          },
          "expired-callback": () => {
            if (rvTurnstileReject) {
              rvTurnstileReject(new Error("Turnstile token expired"));
            }
          },
        });
      } else {
        ts.reset(rvTurnstileWidgetId);
      }

      ts.execute(rvTurnstileWidgetId);
    } catch (err) {
      finishReject(err instanceof Error ? err : new Error("Verification failed"));
    }
  });
}

async function ensureRuneStatsSession(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && rvSessionToken && now < rvSessionExp - 30_000) {
    return rvSessionToken;
  }
  if (rvSessionPromise) return rvSessionPromise;

  rvSessionPromise = (async () => {
    try {
      const turnstileToken = await getTurnstileToken();
      const base = RUNE_STATS_API.endpoint.replace(/\/+$/, "");
      const res = await fetchWithTimeout(`${base}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turnstileToken }),
      });
      if (!res.ok) {
        throw new Error(`Session error (${res.status})`);
      }
      const data = await res.json();
      if (!data || !data.token) {
        throw new Error("Invalid session response");
      }
      rvSessionToken = data.token;
      rvSessionExp = Date.now() + (Number(data.expiresIn) || 900) * 1000;
      return rvSessionToken;
    } finally {
      rvSessionPromise = null;
    }
  })();

  return rvSessionPromise;
}

async function fetchCalculatedRuneStats(packName, dropName, level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const cacheKey = `${packName}::${dropName}::${lvl}`;
  if (rvStatCache.has(cacheKey)) {
    return rvStatCache.get(cacheKey);
  }

  const base = RUNE_STATS_API.endpoint.replace(/\/+$/, "");
  let token = await ensureRuneStatsSession(false);

  const doPost = async (tok) =>
    fetchWithTimeout(`${base}/stat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sim-Session": tok,
      },
      body: JSON.stringify({ pack: packName, rune: dropName, level: lvl }),
    });

  let res = await doPost(token);
  if (res.status === 401) {
    token = await ensureRuneStatsSession(true);
    res = await doPost(token);
  }

  if (res.status === 429) {
    throw new Error("Too many requests — slow down a moment.");
  }
  if (!res.ok) {
    throw new Error(`Stats request failed (${res.status})`);
  }

  const data = await res.json();
  const result = {
    boosts: Array.isArray(data && data.boosts) ? data.boosts : [],
    colors: (data && data.colors) || {},
    unsetCapLevel:
      data &&
      Number.isFinite(Number(data.unsetCapLevel)) &&
      Number(data.unsetCapLevel) > 0
        ? Math.floor(Number(data.unsetCapLevel))
        : null,
  };

  rvStatCache.set(cacheKey, result);
  if (result.unsetCapLevel != null) {
    rvUnsetCapCache.set(`${packName}::${dropName}`, result.unsetCapLevel);
  }
  return result;
}

/**
 * Rule for all current and future runes:
 * Max levels are controlled exclusively in runes/runeDatabase.js.
 * If a rune's maxLevel is unset or "???", honor currmax if provided,
 * otherwise fall back to the Worker-computed unsetCapLevel (highest cap
 * among Rune Bulk / Rune Luck / Prism) once loaded, or 1.
 */
function getEffectiveRuneMaxLevel(drop) {
  const isUnknownMax =
    drop && typeof drop.maxLevel === "string" && drop.maxLevel.trim() === "???";
  const rawMax =
    !isUnknownMax && drop && drop.maxLevel != null
      ? Number(drop.maxLevel)
      : NaN;
  const isExplicitHidden = isUnknownMax || Boolean(drop && drop.maxHidden);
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

  const cachedCap = drop
    ? rvUnsetCapCache.get(`${state.pack}::${drop.name}`)
    : null;
  if (cachedCap && cachedCap > 0) {
    return {
      maxLevel: cachedCap,
      isUnsetMax: true,
      currMax: null,
      derivedFrom: "serverCap",
    };
  }

  return {
    maxLevel: 1,
    isUnsetMax: true,
    currMax: null,
    derivedFrom: null,
  };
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
    const barW = barEl ? barEl.clientWidth : innerEl.clientWidth - 22;
    const targetW = Math.max(80, barW - 4);

    const innerStyle = window.getComputedStyle(innerEl);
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

let rvStatTooltipEl = null;
let rvStatTooltipActiveItem = null;
let rvStatTooltipBound = false;

function getRuneViewerStatTooltipEl() {
  if (rvStatTooltipEl && rvStatTooltipEl.isConnected) return rvStatTooltipEl;
  const el = document.createElement("div");
  el.id = "rvStatTooltip";
  el.className = "rv-stat-tooltip";
  el.setAttribute("role", "tooltip");
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);
  rvStatTooltipEl = el;
  return el;
}

function hideRuneViewerStatTooltip() {
  rvStatTooltipActiveItem = null;
  if (!rvStatTooltipEl) return;
  rvStatTooltipEl.classList.remove("is-visible", "is-below");
  rvStatTooltipEl.setAttribute("aria-hidden", "true");
}

function showRuneViewerStatTooltip(itemEl) {
  const tipText = itemEl && itemEl.getAttribute("data-max-tip");
  if (!tipText) {
    hideRuneViewerStatTooltip();
    return;
  }
  rvStatTooltipActiveItem = itemEl;
  const tipEl = getRuneViewerStatTooltipEl();
  tipEl.textContent = tipText;
  tipEl.classList.remove("is-below");
  tipEl.setAttribute("aria-hidden", "false");

  const anchor = itemEl.querySelector(".rune-viewer-boost-line") || itemEl;
  const rect = anchor.getBoundingClientRect();
  const tipRect = tipEl.getBoundingClientRect();
  const tipW = tipRect.width || 110;
  const tipH = tipRect.height || 26;
  const margin = 8;

  let left = rect.left + rect.width / 2 - tipW / 2;
  left = Math.max(margin, Math.min(window.innerWidth - tipW - margin, left));

  let top = rect.top - tipH - 7;
  let below = false;
  if (top < margin) {
    top = rect.bottom + 7;
    below = true;
  }

  tipEl.style.left = `${Math.round(left)}px`;
  tipEl.style.top = `${Math.round(top)}px`;
  tipEl.classList.toggle("is-below", below);
  tipEl.classList.add("is-visible");
}

function bindRuneViewerStatTooltip(boostsEl) {
  if (!boostsEl || rvStatTooltipBound) return;
  rvStatTooltipBound = true;

  const handleEnter = (e) => {
    const item =
      e.target && e.target.closest
        ? e.target.closest(".rune-viewer-boost[data-max-tip]")
        : null;
    if (!item || !boostsEl.contains(item)) return;
    if (item !== rvStatTooltipActiveItem) {
      showRuneViewerStatTooltip(item);
    }
  };

  const handleLeave = (e) => {
    if (!rvStatTooltipActiveItem) return;
    const rel = e.relatedTarget;
    if (rel && rvStatTooltipActiveItem.contains(rel)) return;
    const nextItem =
      rel && rel.closest
        ? rel.closest(".rune-viewer-boost[data-max-tip]")
        : null;
    if (nextItem && boostsEl.contains(nextItem)) {
      showRuneViewerStatTooltip(nextItem);
    } else {
      hideRuneViewerStatTooltip();
    }
  };

  const handleActivate = (item) => {
    if (!item) return;
    const rawLvl = Number(item.getAttribute("data-max-lvl"));
    if (!Number.isFinite(rawLvl) || rawLvl < 1) return;
    const targetLvl = Math.floor(rawLvl);
    const packObj =
      RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
    const drop = ensureValidChanceCalcSubrune(packObj);
    if (!drop) return;

    const copiesBN = getCopiesForRuneLevel(drop, targetLvl);
    const copiesStr =
      copiesBN && copiesBN.gt(0)
        ? copiesBN.lt(1e15)
          ? String(Math.max(1, Math.ceil(copiesBN.toNumber())))
          : formatCopiesExactOrGame(copiesBN)
        : "1";

    state.chanceCalcLevelValue = String(targetLvl);
    state.chanceCalcCopiesValue = copiesStr;

    const targetInputEl = document.getElementById("chanceCalcTargetInput");
    if (targetInputEl) {
      targetInputEl.value =
        state.chanceCalcMode === "level"
          ? state.chanceCalcLevelValue
          : state.chanceCalcCopiesValue;
    }

    persistTargetInputsForDrop(drop);
    hideRuneViewerStatTooltip();
    updateChanceCalculator();
  };

  boostsEl.addEventListener("click", (e) => {
    const item =
      e.target && e.target.closest
        ? e.target.closest(".rune-viewer-boost[data-max-lvl]")
        : null;
    if (!item || !boostsEl.contains(item)) return;
    handleActivate(item);
  });

  boostsEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const item =
      e.target && e.target.closest
        ? e.target.closest(".rune-viewer-boost[data-max-lvl]")
        : null;
    if (!item || !boostsEl.contains(item)) return;
    e.preventDefault();
    handleActivate(item);
  });

  boostsEl.addEventListener("pointerover", handleEnter);
  boostsEl.addEventListener("pointerout", handleLeave);
  boostsEl.addEventListener("focusin", handleEnter);
  boostsEl.addEventListener("focusout", handleLeave);
  window.addEventListener("scroll", hideRuneViewerStatTooltip, { passive: true });
  window.addEventListener("resize", hideRuneViewerStatTooltip, { passive: true });
}

function resolveStatMaxLevel(row, lvl, maxLvl, maxInfo) {
  const rawCap = Number(row.capLevel ?? row.maxAtLevel ?? row.statMaxLevel);
  const hasCap = Number.isFinite(rawCap) && rawCap >= 1;
  const capLvl = hasCap ? Math.floor(rawCap) : null;

  if (!maxInfo.isUnsetMax) {
    return capLvl !== null ? Math.min(capLvl, maxLvl) : maxLvl;
  }
  if (capLvl !== null && capLvl <= maxLvl) {
    return capLvl;
  }
  if (Boolean(row.capped) && lvl === 1) {
    return 1;
  }
  return null;
}

function applyRuneViewerBoostsDom(
  cardEl,
  boostsEl,
  statusEl,
  statsResult,
  lvl,
  maxLvl,
  maxInfo,
) {
  hideRuneViewerStatTooltip();
  const boosts =
    statsResult && Array.isArray(statsResult.boosts) ? statsResult.boosts : [];
  const curColorMap = (statsResult && statsResult.colors) || {};

  const nStats = boosts.length;
  const boostGap = nStats >= 7 ? "2px" : nStats >= 5 ? "3px" : "4.5px";
  const padY = nStats >= 7 ? "9px" : nStats >= 5 ? "11px" : "14px";
  cardEl.style.setProperty("--rv-boost-base", "1rem");
  cardEl.style.setProperty("--rv-gap", boostGap);
  cardEl.style.setProperty("--rv-pad-y", padY);

  if (boostsEl) {
    bindRuneViewerStatTooltip(boostsEl);
    if (boosts.length > 0) {
      boostsEl.innerHTML = boosts
        .map((row) => {
          const done =
            Boolean(row.capped) || (!maxInfo.isUnsetMax && lvl >= maxLvl);
          const normCur = normalizeLookupKey(row.cur);
          const stopStr =
            curColorMap[row.cur] ||
            DEFAULT_CURRENCY_COLORS[normCur] ||
            "ffffff,d1d5db";
          const curSpan = buildRuneViewerGtext(
            formatRuneCurrencyLabel(row.cur),
            stopStr,
          );
          const maxTag = done ? '<i class="rune-viewer-max-tag">[MAX]</i>' : "";
          const statMaxLvl = resolveStatMaxLevel(row, lvl, maxLvl, maxInfo);
          const tipAttr =
            statMaxLvl !== null
              ? ` data-max-tip="Maxes at level ${statMaxLvl.toLocaleString("en-US")}" data-max-lvl="${statMaxLvl}" tabindex="0" role="button"`
              : "";
          const tipCls = statMaxLvl !== null ? " has-max-tip" : "";
          return `<li class="rune-viewer-boost${tipCls}"${tipAttr}><span class="rune-viewer-boost-line">${escapeHtmlText(row.text)} ${curSpan}${maxTag}</span></li>`;
        })
        .join("");
    } else {
      boostsEl.innerHTML = "";
    }
  }

  if (statusEl) {
    if (boosts.length === 0) {
      statusEl.textContent = "No stat data available for this rune.";
      statusEl.classList.remove("hidden");
    } else {
      statusEl.textContent = "";
      statusEl.classList.add("hidden");
    }
  }

  fitRuneViewerCard(cardEl);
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
    hideRuneViewerStatTooltip();
    outputRow.classList.remove("has-rune-viewer");
    viewerWrap.classList.add("hidden");
    return;
  }

  outputRow.classList.add("has-rune-viewer");
  viewerWrap.classList.remove("hidden");

  const maxInfo = effectiveMaxInfo || getEffectiveRuneMaxLevel(drop);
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

  const packName = state.pack;
  const dropName = drop.name;
  const cacheKey = `${packName}::${dropName}::${lvl}`;

  if (rvStatCache.has(cacheKey)) {
    if (rvFetchDebounceTimer) clearTimeout(rvFetchDebounceTimer);
    rvActiveRequestId++;
    applyRuneViewerBoostsDom(
      cardEl,
      boostsEl,
      statusEl,
      rvStatCache.get(cacheKey),
      lvl,
      maxLvl,
      maxInfo,
    );
    return;
  }

  if (!isTurnstileConfigured()) {
    if (boostsEl) boostsEl.innerHTML = "";
    if (statusEl) {
      statusEl.textContent = "Rune stats API not configured yet.";
      statusEl.classList.remove("hidden");
    }
    fitRuneViewerCard(cardEl);
    return;
  }

  if (boostsEl) boostsEl.innerHTML = "";
  if (statusEl) {
    statusEl.textContent = "Loading stats...";
    statusEl.classList.remove("hidden");
  }
  fitRuneViewerCard(cardEl);

  const reqId = ++rvActiveRequestId;
  if (rvFetchDebounceTimer) clearTimeout(rvFetchDebounceTimer);

  rvFetchDebounceTimer = setTimeout(async () => {
    try {
      const prevCap = rvUnsetCapCache.get(`${packName}::${dropName}`) || null;
      const result = await fetchCalculatedRuneStats(packName, dropName, lvl);
      if (reqId !== rvActiveRequestId) return;

      // If this rune had an unset max and we just learned its server cap, refresh calculator bounds
      if (
        maxInfo.isUnsetMax &&
        !maxInfo.currMax &&
        result.unsetCapLevel &&
        result.unsetCapLevel !== prevCap
      ) {
        updateChanceCalculator();
        return;
      }

      applyRuneViewerBoostsDom(
        cardEl,
        boostsEl,
        statusEl,
        result,
        lvl,
        maxLvl,
        maxInfo,
      );
    } catch (err) {
      if (reqId !== rvActiveRequestId) return;
      if (boostsEl) boostsEl.innerHTML = "";
      if (statusEl) {
        statusEl.textContent =
          (err && err.message) || "Rune stats unavailable.";
        statusEl.classList.remove("hidden");
      }
      fitRuneViewerCard(cardEl);
    }
  }, 120);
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
    if (window.triggerSoftSwap) {
      window.triggerSoftSwap(document.getElementById("runePackPills"));
      window.triggerSoftSwap(
        document.getElementById("combinedRunesList"),
        "ni-cascade",
      );
    }
  });

  document.getElementById("runePackSelect").addEventListener("change", (e) => {
    syncCurrentInputsToRpsProfile();
    state.pack = e.target.value;
    applyRpsProfileForCurrentPack();
    resetSession();
    if (window.triggerSoftSwap) {
      window.triggerSoftSwap(
        document.getElementById("combinedRunesList"),
        "ni-cascade",
      );
    }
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

  initFriendBoostControls();
  window.addEventListener("resize", () => {
    const cardEl = document.getElementById("chanceCalcRuneCard");
    if (state.viewRune && cardEl) fitRuneViewerCard(cardEl);
  });
});