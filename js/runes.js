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
  runePoolPage: "pool", // "pool" | "guide"
  pinnedRunes: [], // ["realm::pack::dropName", ...]
  guidePrestige: "", // "" = auto latest non-event, or "0".."31"
  guideStats: [], // selected stat keys
  guideHorizonSec: 600, // smart RPS farm window in seconds (60 | 600 | 3600)
  guideShowEventStats: false,
  guideUseCurrentLevel: false,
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
      runePoolPage: state.runePoolPage,
      pinnedRunes: state.pinnedRunes,
      guidePrestige: state.guidePrestige,
      guideStats: state.guideStats,
      guideHorizonSec: state.guideHorizonSec,
      guideShowEventStats: state.guideShowEventStats,
      guideUseCurrentLevel: state.guideUseCurrentLevel,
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
      if (
        settings.runePoolPage === "pool" ||
        settings.runePoolPage === "guide"
      ) {
        state.runePoolPage = settings.runePoolPage;
      }
      if (Array.isArray(settings.pinnedRunes)) {
        state.pinnedRunes = settings.pinnedRunes.filter(
          (k) => typeof k === "string",
        );
      }
      if (typeof settings.guidePrestige === "string") {
        state.guidePrestige = settings.guidePrestige;
      }
      if (Array.isArray(settings.guideStats)) {
        state.guideStats = settings.guideStats.filter(
          (s) => typeof s === "string",
        );
      }
      if ([60, 600, 3600].includes(Number(settings.guideHorizonSec))) {
        state.guideHorizonSec = Number(settings.guideHorizonSec);
      }
      if (typeof settings.guideShowEventStats === "boolean") {
        state.guideShowEventStats = settings.guideShowEventStats;
      }
      if (typeof settings.guideUseCurrentLevel === "boolean") {
        state.guideUseCurrentLevel = settings.guideUseCurrentLevel;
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
  if (typeof updateMarkPackMaxButton === "function") updateMarkPackMaxButton();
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

function renderRuneRow(drop, luck, runesPerSec, packObj, bulk, opts = null) {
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
    ? "76px minmax(0, 1.35fr) minmax(0, 0.95fr) minmax(0, 2.2fr) minmax(0, 0.85fr)"
    : "76px minmax(0, 1.55fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.95fr)";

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
  const maxLvlHtml = maxLvlText
    ? `<span class="text-[10px] font-mono text-[#6b7280] leading-tight">${maxLvlLabel}</span>`
    : "";

  return `
    <div class="rune-pool-row grid items-center px-2.5 py-2 gap-2 text-center ${isNoob ? "noobinial-row" : ""}" style="grid-template-columns: ${gridTemplate}">
      <div class="flex items-center justify-center shrink-0">
        ${renderRuneLevelControlHtml(opts && opts.packName ? opts.packName : state.pack, drop)}
      </div>
      <div class="flex flex-col items-center justify-center min-w-0 text-center">
        <div class="inline-flex items-center justify-center gap-1 max-w-full min-w-0">
          ${renderPinButtonHtml(makeRunePinKey(opts && opts.realm ? opts.realm : state.realm, opts && opts.packName ? opts.packName : state.pack, drop.name))}
          <span class="rune-name-text text-base font-bold truncate min-w-0 text-center" style="${getRuneColorStyle(drop)}" title="${escapeHtmlAttr(drop.name)}${opts && opts.packName ? ` (${escapeHtmlAttr(opts.packName)})` : ""}${maxLvlText ? ` — Max Lv. ${escapeHtmlAttr(maxLvlText)}` : ""}">${drop.name}</span>
          ${opts && opts.showPackBadge ? `<button type="button" class="guide-pack-jump text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#101114] text-[#9ca3af] border border-[#282b33] shrink-0" data-jump-realm="${escapeHtmlAttr(opts.realm)}" data-jump-pack="${escapeHtmlAttr(opts.packName)}" title="Open ${escapeHtmlAttr(opts.packName)} in Rune Pool">${escapeHtmlText(opts.packName)}</button>` : ""}
        </div>
        ${maxLvlHtml}
      </div>
      <div class="flex flex-col items-center justify-center font-mono text-xs min-w-0 tabular-nums text-center" title="1/${formatGameNumber(info.chance)}${info.capped ? " [CAP]" : ""}${isNoob ? "" : ` (Base 1/${info.baseOddsText})`}">
        <div class="flex items-center justify-center gap-1 min-w-0 max-w-full">
          <span class="truncate ${isNoob ? "noobinial-text font-semibold" : "text-[#d1d5db]"}">1/${formatGameNumber(info.chance)}</span>
          ${info.capped ? '<span class="text-[9px] font-medium px-1 rounded bg-[#252830] text-[#9ca3af] border border-[#323640] shrink-0">CAP</span>' : ""}
        </div>
        ${isNoob ? "" : `<span class="text-[10px] text-[#6b7280] leading-tight truncate max-w-full">Base 1/${info.baseOddsText}</span>`}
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
};

const rvStatCache = new Map(); // "pack::rune::level" -> { boosts, colors, unsetCapLevel }
const rvUnsetCapCache = new Map(); // "pack::rune" -> number
let rvActiveRequestId = 0;
let rvFetchDebounceTimer = null;

function isRuneStatsApiConfigured() {
  return Boolean(RUNE_STATS_API.endpoint);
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

async function fetchCalculatedRuneStats(packName, dropName, level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const cacheKey = `${packName}::${dropName}::${lvl}`;
  if (rvStatCache.has(cacheKey)) {
    return rvStatCache.get(cacheKey);
  }

  const base = RUNE_STATS_API.endpoint.replace(/\/+$/, "");
  const res = await fetchWithTimeout(`${base}/stat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pack: packName, rune: dropName, level: lvl }),
  });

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
      RUNE_DATABASE[state.realm] &&
      RUNE_DATABASE[state.realm].packs[state.pack];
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
  window.addEventListener("scroll", hideRuneViewerStatTooltip, {
    passive: true,
  });
  window.addEventListener("resize", hideRuneViewerStatTooltip, {
    passive: true,
  });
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
    oddsEl.innerHTML = buildRuneViewerGtext(
      `1/${formatBaseOddsText(drop)}`,
      "aaff00,aaff7f",
    );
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

  if (!isRuneStatsApiConfigured()) {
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
  const prev = state.targetLevelByRune[key] || {};
  const knownMax =
    typeof drop.maxLevel === "number" && drop.maxLevel > 0
      ? Math.floor(drop.maxLevel)
      : null;
  const parsedCurr = Math.floor(
    Number(parseBigGameNumber(state.chanceCalcCurrentLevelValue, 0).toNumber()),
  );
  let nextMaxed = Boolean(prev.isMaxed);
  if (knownMax !== null && Number.isFinite(parsedCurr)) {
    nextMaxed = parsedCurr >= knownMax;
  } else if (
    String(state.chanceCalcCurrentLevelValue || "").trim() !==
    String(prev.currLvl || "").trim()
  ) {
    nextMaxed = false;
  }
  state.targetLevelByRune[key] = {
    currLvl: state.chanceCalcCurrentLevelValue,
    targetLvl: state.chanceCalcLevelValue,
    currCopies: state.chanceCalcCurrentCopiesValue,
    targetCopies: state.chanceCalcCopiesValue,
    isMaxed: nextMaxed,
  };
  saveSettings();
  if (typeof syncInlineRuneLevelControls === "function") {
    syncInlineRuneLevelControls(state.pack, drop.name);
  }
  if (typeof updateMarkPackMaxButton === "function") {
    updateMarkPackMaxButton();
  }
  if (
    typeof scheduleGuideRefreshFromInlineEdit === "function" &&
    state.runePoolPage === "guide"
  ) {
    scheduleGuideRefreshFromInlineEdit(false);
  }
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
  const catIcons = getPlayerStatIconsForCategory(catPrefix);
  const renderStatLbl = (iconKey, text) => {
    const src =
      typeof GUIDE_STAT_ICONS !== "undefined" &&
      iconKey &&
      GUIDE_STAT_ICONS[iconKey]
        ? GUIDE_STAT_ICONS[iconKey]
        : "";
    return src
      ? `<span class="inline-flex items-center justify-center gap-1"><img src="${src}" alt="" class="w-4 h-4 object-contain shrink-0" /><span>${text}</span></span>`
      : text;
  };
  if (labelBulkEl)
    labelBulkEl.innerHTML = renderStatLbl(
      catIcons.bulk,
      `${catPrefix} Rune Bulk`,
    );
  if (labelLuckEl)
    labelLuckEl.innerHTML = renderStatLbl(
      catIcons.luck,
      `${catPrefix} Rune Luck (×)`,
    );
  if (labelSpeedEl)
    labelSpeedEl.innerHTML = renderStatLbl(
      catIcons.speed,
      `${catPrefix} Rune Speed (s)`,
    );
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
      ? "76px minmax(0, 1.35fr) minmax(0, 0.95fr) minmax(0, 2.2fr) minmax(0, 0.85fr)"
      : "76px minmax(0, 1.55fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.95fr)";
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
  renderPinnedRunes();
  renderFarmGuide();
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
  initFarmGuideControls();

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

// =========================================================================
// 8. SMART RUNE FARM GUIDE & PINNED RUNES (v7.16.5)
// =========================================================================
const PACK_PRESTIGE_MAP = {
  Basic: { p: 1, e: 0 },
  Super: { p: 3, e: 0 },
  Advanced: { p: 6, e: 0 },
  "Cosmic Prism": { p: 2, e: 0 },
  Hacker: { p: 8, e: 0 },
  "Pro Hacker": { p: 27, e: 0 },
  Awakend: { p: 8, e: 0 },
  Snowy: { p: 8, e: 0 },
  Deepcore: { p: 8, e: 0 },
  Shard: { p: 18, e: 0 },
  Winter: { p: 31, e: 0 },
  "Lumber Jack": { p: 31, e: 0 },
  Dunes: { p: 12, e: 0 },
  Sunfire: { p: 14, e: 0 },
  "Sunstorm Prism": { p: 12, e: 0 },
  "Mini Noobinial": { p: 14, e: 0 },
  Starlight: { p: 15, e: 0 },
  Cosma: { p: 17, e: 0 },
  Light: { p: 19, e: 0 },
  Dark: { p: 19, e: 0 },
  Underwater: { p: 19, e: 0 },
  Atlantis: { p: 21, e: 0 },
  "Aquatic Prism": { p: 19, e: 0 },
  "Mini Non Noobinial": { p: 19, e: 0 },
  Ares: { p: 24, e: 0 },
  Apollo: { p: 25, e: 0 },
  Zeus: { p: 26, e: 0 },
  Colloseum: { p: 27, e: 0 },
  Sakura: { p: 27, e: 0 },
  Torii: { p: 27, e: 0 },
  Bushido: { p: 27, e: 0 },
  Oni: { p: 30, e: 0 },
  Football: { p: 0, e: 1 },
  Spooky: { p: 0, e: 1 },
  Pumpkin: { p: 0, e: 1 },
  Witch: { p: 0, e: 1 },
  Thanksgiving: { p: 0, e: 1 },
  Turkey: { p: 0, e: 1 },
  Snow: { p: 0, e: 1 },
  Jingle: { p: 0, e: 1 },
  Gift: { p: 0, e: 1 },
  Gears: { p: 0, e: 1 },
};
const GUIDE_STAT_ICONS = {
  RuneBulk:
    "data:image/webp;base64,UklGRmgDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSO8AAAABkONse2pHf5iZmZmTHXDHzAxtlAUwZwOpuEvqu4IwU0/DzDPWL8v6Cp/rM0uIiAkgw/HfE/Q/vXfAmHaxl/YRDIENVzvtAAMQcHgYeW6AFXSBcx+DxGcIOGU8BjupBRiGjO8xFgtgBWMJFaFJVrD5F13aLqQdocq0drAdRrSWBmkH8Na8BWwqvHLV6ADSTMJBllNgM8aiVbkUZgINVrH4ayaxlp3rRUQuDvw1sjwnInJdhFBG/PX7B42oGUpaSAnLd1aUK8AAGIDCfmt7pBMKeQArhb1J9VPVkLH7OoA+KsRvtJoRDe8lEvmfPN6EawBWUDggUgIAAJAOAJ0BKhgAGAA+MRaIQyIhIRQFVCADBLYATpl2f8PQN5K7m5IHypsEW4A/XbJGvQA/TP0rf10+B39lvSdo4/4x4+ScFfsbow+pN/2/K7+if+X7gn8Y/n3+g/Mn4ZupA/Y4PLPq0Q+FhUmWfQ0qETW/ZEr3TRibc4VHNmMAAP79BbmpSS3cg3chzj/17ylnw++1En71vbxUwg1WG6Nr4Nw6fLtod+/tUMN/FCFXIE48Z1347wzCesSRGDgwgnO3VVOByZx91v8V+MSTTeuUG3cdEM+nb8/ibkisG6hTK3Iio4+k+UNl/RTCC6OEFYhscQZT/4CZoac0hHKjrHnnrY2M8E8n7z+9bXKPH/L5ahNn7U/9SyfLR7WUM5P10H7JdQHu3gfH4CrXZRZ3/8qguOm/1hX/zlAivTjqybP4VnKnLCF6zWjivpfcazf+TGVQvFZ/tKX/yGhMRE0f1X8K3/jK4mK601Htf9Ritd6rDkwN2iSRuNrgEqn9+C+Y/hE6e8sRfWUuBke5x6GM/N9Iv7rg+75wGNnKN6eA+Q2bIOyoH3jytYLXrI29LSFSoOvR+ZeBL//iXTnMBa+MgqWQ8f9P9H18WV1ZNxKE82z9sPURBCDe+B+MXw+Q6WjdN56xIoE3QHbN9TvxEPqtm8tIQj41J/1GmxcuttVbYSitf9w/7kd/4Nfn1qmFfQaZdR/VkHsOgftfrQmeztU/f6j8Qab6niUOg4p6LQNsSaIdh4p/7r/f5raDy+wUj9epgIv5a5qE/11rgmQifQYcuA9IAAAAAA==",
  RuneLuck:
    "data:image/webp;base64,UklGRkQDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSNsAAAABgCNb2/Lkxd3d3d2hpHR3XYa7tNCnpE/HBhhaVuDuUEXf+eadp/iS72MJETEBZLji2qL/jHKAcRJiV/wKBsMZbjMJMAAfLqONIh1ggc64TjQouIcPQRk/WUGGAIahgioLcAwWGCuFYk2xwNIjq9oZlI0Pfdos2K5aK4OyUYjToj2wq9XoAspCROK1HbAFRP6qiahX+Wwg+COibHisACGikHN4bJSnkYgo9AAsFq4yjWgEoowErkBU5QKb+YJQ0hVYRCAARKEzGIWdwjSNjJechT0/z5VNn+/tRAQAVlA4IEICAABQDACdASoYABgAPjEUiEKiISEUBqggAwS2AE6Zdn/D0DewjEror6AP1ryQD0APLI9iX9r/SUo6rfRWoKSA/ID1ffQHsD/p3/pPzL+GbqE/1PDuidbYhYCesLf+U35pWDDPR4C6U1O9x5AkCAD+/Vbtvf03/HbN7ev+vfrB/zLfhqJU599TI8HWarZNw9rkjtXJBEag9BAOgiQ8Gq2CxhhvW/1gr6/dNfKJgeol59R3WzWIT8Z8L248UtNw/D1eewdyG8XJvt/SAyCyLFC24qQupv2OkS2ufZ03PMdJ9Fq6Zv5aAzOqCsfy2i0wnrEurvZW8RR8eeeto4zH/U7X2/p/0zSm+T7J7l6bP/t/6lt/UL9m/vCe/8vT9m6/G4qf1HTPtno16qG/X/w7bxXRPjOIVZA1BYMbq/98Toun/Rb1f3/v/zejkYeIPZQx6a/cFujGM5N0XChBrmF/YU4DYt9SaDnLhEEHYabO/TZ70/C3yTVigrBsEGGuJjEBNlWn8a0Z2V/UzVZ8lgJ339Sjm//jF6QfOBmtdoa3w1t8+05BbpN+aafNP7cUPtUD/ArGdsdOj5U//4POnuqD16whsNg5rrzoHO59jOAUl9x38vHSzcWtE9SBpvC7Ax81hNll/x0jXmduue2G40c3L8w8RpCMwzKgF+vl/zQZ/jf/z/DGe/lujy/u/7X8ae4PO8bH6OgZnvT8f4QNib/7QKksJ3kyCQP6lf2bq78K0xsDhj7mP/gzOFYXnD4ar7fzx/cG9TgAAA==",
  RuneSpeed:
    "data:image/webp;base64,UklGRlYDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSN0AAAABgCpbewLnL4NjZkZZt66aVCVXri+3lpmZuZW1zOD2Jcq0kMlkMp9INukjRMQEkP+gKbeD/jPqCgIV/1AuIcBRaxPghBQAGFrMIo7BJFSGVpOsFzD4ZegL8FMJcBgyzAVoesEljL3YDlAkl7DkiFT2ICwkPoOUOnALgTtSC604FjWRApYM9ZqAZ0gzjlYNDYGbQcCpqZTMAhwlSjbcNkKcKEEuMAuAKRR6DGYDDQV0gUmzbx1RDYQAJNdwueKPyiSEBKQAhECiAcW4APcotA4yDj88jaX8A697LY2ICABWUDggUgIAANANAJ0BKhgAGAA+MRaJQyIhIRQFVCADBLYATpmaEk702YBdKf5b7K7ld9DP9AOwA/aPrAPQA/Y70pfYX/Y79sPZuo4GOp/dc4rH1q/3xifPnsAfyX+e/437ceQi/TsOnGsH0bUoORivh/1yx4SGnnyQavv76skwAP79VvgnhdeOU0O7L5w3+0ZFYGOpDm0K/kDBRtPdNyoPf1SiFA3znonzokHn90J5tvLeRvN5joxK9QsBw/E/y+fBoXbNR5Zw3Lmzb0FB25g7MML1HqfAsXu/ifwdODDDgn5X2bT/g1pJn4I+Pax7Dp3Bo2tI5269BR4kSs7FMfCJWu684zxDI5zi2FJcBr+pD/yJmJbki7+P5C38E2iA/9LG39bl85jfCdz/nOxFLHsr/i22J540v/xfYruSX/6Y17X3ycYsYYQLlxy3tjP54tl78773ZST/y1X8sP9qy/htvXWfODo1X/ot7YtpTfLW9GixoXhx9Oyf6blusXzgrJBH+Y4AwU1R1ctDCdwLFRheCbPaD51iNk558DBw6yt35HQcV+Q/q3row5h4bHH/42sjn8V/O4ke7G7kJfE9OBnWfE+jCfbmfM/bHonuT/ajWPX4fzk+vukX7I2cBQ4fFL8LbBzK/GL7XRZT9kyk96pMgO4FyjY67lNkjUktC4o++Z5GJTtYiozgf+N9tFVv/Lrzhm1jdWisv+ggff6ffrtxDHyy3re5N/8HVtP/eNvF28pxIEPmMbdLRxLROmutD0qJnrv5xDVojfv4HL/9bwGddJr/+z/juAAAAA==",
  TierLuck:
    "data:image/webp;base64,UklGRpADAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSCEBAAABkDJt27KpI7rWd3F3d3f7D7CZ5nRoRCoki+7uLo1Gd3d3WHnmnXuuOcMr+0XEBKiHQ57/mqWaXoWPdbUYSJaYW4stTplP9qyt/Z/B3tS/2og9ptBwcnqF1sCpgCxgVK55+7FB/elILnL6x4rcbnhbtxVwzsDeeknNWfrHVPVf8wiD+bp5mCT12uaIuDtEqr/ssN83S1KfnWDyN6ZoESmxUvn7OACcQaO+4V+rL5wbK70nFSWoH56CDKC3Rt+j9P3iVdjgyOLXdNWNOeFwPJhf10SYQvNLUm9SB0vVvCMyyi1J56Crfj2Y0uiam+t/99HUPqSgQseknFSnXuAKpqNI0uRzuEqqILXTFRjjYGmlhg7KB6n6pHMHv72csOzH+wUSAFZQOCBIAgAA8A0AnQEqGAAYAD4xEodCoiEMBgMAEAGCWwArDKDyj3j+Wfk6fsBvuXWAegB5ZPsaftR+zPsgXLmur/ucy76MB+MGVMfyX2wewL5J/u/5YfQL/Jf5R/ovzA4zP9aw6ZzbcuJmu4e/+mJ7nc+hzfbI074nT/vQK9QAAP7/sNbi0jOZ1si9/l0Y0xCpcmwwpxKJW1iP/Mff7BvB1ZrjB0nZBF/t20t17f84f/9QQD6k0ewF7S9dMO70OmRB/H+3jFOrV5fWyvVXrI7P/j+zvldCVIaHZ6/3Uv+3wV5vI9DWwMXDbIRtQbs2+MbMhXYK/pcz0D/VbMvsXZ9tch/0h4d+b+V7Hu5PzNapVb1jWbGerrlZ35gvizCDufMGjfW8UDTozt1s8zUP8KWFZdpeNa8uybKbM2BwVgnKcND9o/oPR0FaGioKCqH/7BX+xD7fur/9v07GflrZNZ7e/qsRkJ+WwV//jmlv5WWymq7rZKnm4efv31uQq3pqP+0/1H9HWsTNO9NPTyukv+c965zp+E3ApHC+4Iydt/FOSAen+vwELskIR6zf34m4lqV3iJ//z76FojDJ0/Kf8n2bm9RiF6Q5dwpd3/9iO6Qq65qABw/fpRIVVvJRnjh5WvUE2Yz1cmHuU0X0rInYqS/IP/A9Tkc90l3/GZAW/NpqYf4sE5HPzGHqKkPG2n3yZ2f/U/+BjHtyX8SJhTOEZpVSKqcNRfLJssfuQ9z5vXH7v7aWpjzftjzhwiHIteCz0b/g0Ynco2fFt0VMAPcRgAA=",
  TierBulk:
    "data:image/webp;base64,UklGRrQDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSDgBAAABkDJt27KpQ7rW3X0Xd22aYBtO8uw0h+aQNDnNid/sD8Dd3d3d4ZlnnrnnDM/7SURMgLLseP2xl3J6AW7kpA3v6JGLDea9bc+uYrozMD+7MrOO3WS4v3sGFWAuyRnURCVbDtQ08MtZkrk/9I12w4O8dYBFBmzOk1QS3B96qG7uYwyM5/PqJal8o4UQuuql/JMWgl0skKTKHWDEqR7qxDnGK75ICADB8y8//0/wnwoSXuMS7B/kFyyBjxtXF0vqOEPa58Nm/jozdg0wRZLyuh+zYOH6cJXhmTKEj74zkqpw/xim0p3e2et9ODYPGlIsSV3wJX8xGBlejGqP3+lVhwuABcB9+/ExkvJUBRaR/D5J0sAURhw4MnN2UwbSHH6F43Pth41TlkUGY0bwh2nZaFBqhaqvPr9eJwlWUDggVgIAAJAPAJ0BKhgAGAA+MRaKQyIhIRQFVCADBLYAVI5k0bPh7/M/cBkAP1V80D9K8sA9ADynfYZ/bD0ZLlzyiB5T9N/FzRAf1H8T8lT/htIg/vX4ja7P/Ieb7/QeRT5i/3fuAfxX+Wf6n82eNA/ZUOmc23Mi97SZvOd9CxD+/KbmClzXICu7pnAA/v+w1u/zKghn/EivJq74KOWKvUs8uYJTYW3Zx1DMQx3JK8DOpvTFeHMDjuff9fH9P310C5oT4MGA0kodAea+3+mxn/bwWuTwA+vbfSUd5+4uFUQEkX3X/Td6LG+P4htfDnVmLbwP8Bbfely9/ffhmo3vg6F//kQ78a4O39+HLn/+bYyqqcT5qKIizeEPE7d+RQnnftb2YLOLuPLQUObHyxYiw5Vfz+gzXrvOjT3yDOlW0rPaQBKilf8061t78AmfWCf6snrYknR/5q8Ya9Cny31ZufzEzBz4tf2U8DlXmH9rrD/RWROlODRnBK3/iDfpwdnPO+GzQHCGQBvAVOddEHdmlrzDRrfuA+dtPOUR7jh3XTCG30Dzxi0n/+R7bOCz9R+zEs3DPoK/6Df+6keUs+/Iv5jZyMQLozq8VPHdOVaZfpRH1B0j8hS44ySX3n7i41u1/wzt6UJqnUh3yas62LNtz98gRH7r8rnTdXD6mfR6KpiQ+qwpbjHYj4o+svJQlTr/7XrALgc3ICuTPjfr/Yis0YG+azQ9l/vmXATWXD+V1mJw2B0yhrxWfRK9PRx/3jHuI1GVxgVPn+8dS09BJb//CcHulXLey6k3YIGAAAA=",
  Prism:
    "data:image/webp;base64,UklGRgYDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSN4AAAABgCNr27Hn+WN0tp0V2HY6dum4hWzATmuUWQC7dDYr2/nmnWeeuYNP2UFETAARkVNYZsf8Bb/enO+sLY65knEfzK95G8TiUykWACIiGjYcOo51Zpj+RKpOFTSYFzlwEJHbO4sFaMgnok4oWBW5cKIwMKxrqKANERtErlyWYQcYLU1QdkAQCbYF4nILsQU0BbZB8Eh1rNmgEEaRsEFDMZFjAcqKwjARkfsNiznmI+c/FAHNFDP8Sb8WnyIGDKSQ8QgAYaVYFG6CyKTz+N4r9Fe9yLyTu09CbnPX4rgL/TdWUDggAgIAANAMAJ0BKhgAGAA+MRSJQyIhIRQFVCADBLYATplCQWfAPxA/IDnz9ieyeGX/oPtm3iXcAfq7ux3WAegB0kP3AeyfcxuThtJrzF6jn83/33XV/VX2Of1uDVac9/IyLKQ1Of8jFK8cgnIYnaZ4XF1IAAD+7S98WOP2ujBFgQWM31X/3ij+vX+Jy301yXhKCHW79yGj4PCWoui+zNlebal0n6vDY9N5mzQ1x8saRtBKf/Ks3Z/chMx9d4TOxRtP+6LuD5V/+owp+03xMoV8ntBw6JLzNO+JEAirdZAUQ8/mh0WAMssj/zVjfrWjPLWvksXVp3BEwdoY+/+fTfekdqarfmv/bM0vOpf3GvvvHgZ+DkA9EJIG2Fi0kF3Nq4YLoKI9Ex0idX/olxfA2qfBxDabcSgJU6bZOEJ1e78oEivBlbY5+IU4yd+frKPmct9ucus/3/wwdtII9bw++bd/D9dFw1sJs5Wfw0Yf/e/5wdM73pO4fgf64Rm79xKAHbiXpcDk+v/uvvwFu/U2mHM7uBjXBdkOZfPXxyTX85yVa7onvBa3/jPcfhHDNcH00PieArFTnwGe+bMQmRv/t7yc13JlO5W4ZNFh6PIPz653//O/8EZtIsjounwi28EJPp82MUzFNpxixPkAF3HDyPsdHSG4vrSztVsLjgHcehZrYRh5qCFOAAA=",
  Oof: "data:image/webp;base64,UklGRhwDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSK4AAAABgNvatqvokHkITQW+Aw8hRDThQg91eO9rYHwFaBqAkJwYPV093QjN0VQQEYrctm2kU0Z3XwEgkKwM5ufL7X6/Xc6zZinqAwDnUf9WNk44flTEGLEvijEi+oWwPpXwqcGiNQzGZhvKodWhCoPo+Estg9WvK8v1oaQPYRH9d/mAb+En+mL5HLP3P6zR75Vm3zcVYv9DiP0/Pw44T8RAe3QCgC9Sbs/Ov6//sxzxAQBWUDggSAIAAHAQAJ0BKhgAGAA+MRSIQqIhIRQGqCADBLYATplCOBvL/wd/YDmDNWe2H7O4hr+S+zP3q4YD9Sf8B/ZvZm/WbqAOAA/UDyQPhV8i3//3WPkm/WvJwbquOn/vG8A8lXWAP6P/dvJ08z3zv/p/cH/Ub++fl3xgH6gBqkpxBjDIK10BBXCkEX7B7ZXMxNDqAP77oUpf/xLhjJ3miGDEwoz+f4sb83tcqYOYni59vVRxtRLE3n8WyrJkuC4P/myTY9pB/tekHG0nLpP/DfP6t6LmSLsVw9qbr74DwhrLf/5VQ80UNusxhAwkAd2K3tzQdNrN663LVYAL8SNve/P/7q716CAp4PHb64Sf4HnY72AasOf23BDHAI1QdbtfH2L+5kDJvCgu5Q0t2WnU5HARgazP8xa/m+4VtwbsDH27EXWb+iosR6TVy7/MJMNESpWk+YnB1dBtfeG5sYHYoU0aoObbc2Yk1P7oatNm0B3/Tk/6/omDzt9z9s3F/BR+d/dth9bXvlTkU/OQh0/IXBsQOnLsURBUJ7E3hIb/5w5/Hi6HHoJPXCqWvDYpXbmwpW6W+Jfn/eb9CjoxfW/39FMPfMVmITO/zlX3CPAn2zhYTmE1bz/+j2iz/+VsEdTMftdSYNb29iFz58xF/4/NhbvCQWFrZPcTfUY/rlZw2FRdWJhn50/q1NfbHxjTWPo8ngs0u7ncQT92mDv/pcJN/3Q+mveTkVFb+Ri+RHqF8Yv/GAeNeoeTtIYMMAMojc5K1z5D/MLcgvYGiOLwyAAA",
  PrismRuneBulk:
    "data:image/webp;base64,UklGRkYDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSOgAAAABkCNrm6pFH+7uHlEsgcydiMxdl+ARpKQWkbnswSGziCKjiNxnpqurq+sJ+v59ZwkRMQHiOfS7IP8zfh3NclS48kc0mv2YMJ2gAcVRglfcCtriau5SPYrvUUTUPOVGaAGNp0FVBCxgLN7GUO5YbQn5l2lnExNG0eH0ocNVOZWYMIYsJ0kR0qLiHDnHhLmVwEW0n2ErqMkoP8VUUDF//QwbNQ3ZIhJ9yV+vQCMiEruOsl7689M6ImMYG2ANwUFSDRrQgOWwq688ghQ+oK3mapNf2sU7YQ9Yiu7gnW4/iZq/rhYpff/7XuwAVlA4IDgCAAAQDACdASoYABgAPjEWiUMiISEUBVQgAwS2AE6ZQdKDJA4AGYX/sdvqvAAfrB6TH7R/BR+0XovUcDHzmEtqCmLeMH6F9gT+L/zz/U8Ap+1QdxMu34CswLX/V6k3vBC8hKJT7VqLjmtQuAAA/v4W5jf235IUiH8rl/53ovW7h7Qx//LiPolCYH5JQuIqBNTexz5/Vwj+++LsnvVIGDO/M1xlxeazibmNzNYWVu3Xy3xang7yNRktEq6N/SL8fwClMlnkNGbXs38vqYsNmV1XL2mk/WgGMYJoshITx/5hhSKLskMYKbbChCPfsnxm4gE3bkC0Z3bQg/fFKSiemc8/3mr9qfIVOL3N/96+9wbc8EcYBv9/q9THb04/4t2/zz/Di5ZS2l/51wYSBfbXDxBzZ/EfR/iRXoWPu42+6ivPn774PWkN4Qb+zbyqZ5WUvevJInX24jAfMzFS6nZjJEscXalfIuPtGUBr+jWTyZATUAadthvZ/v+Y+3/3rs3efM5lb8YSRc6MvWU1SP8F83uocxU5xeL/F+OX5rgO7efk1l53GQXebOL0p4Iz//R1tf/5aY+7uDc5PH81/1ZU/0R78PgF0N4HlVxjfOrcj1LAWe/+RXxWssh54wj2uL3a04kNCUJ4mNttIRxbRQ9iZR3+gf/ws34Jq/zfD7urjuDn87/sLDS/JK/O/3Izp+9d7RbYfHVkZeKv4mJZN6EZL7fLckwmFaqZzr/IdlB1odbdz/w/9dXY5gV5gAAA",
  PrismRuneLuck:
    "data:image/webp;base64,UklGRjYDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSNwAAAABgCJr27Llwd1dEzSiJu8kSAx70AW4bIBO0mhLcHdbgSf75p1nnrnCy/e9LCEiJkASDnwtp8o/pi+grKaHVd3gcBxkh/SDAxzPhYnSllDFd3xWJag4JyJWsaaYLnAkVKX1j0lUSWwRnZ45I9DprreOBjHljeBCIga9ZjSsxcuJCHU0erKHBpidp3ozuACMzTwR6bcoBMexiNTyE4QiIqk3RCGqQyIimatEIT/1nqSM4iyR8fKHSDe4GPOIkYZXHIqaYeboipOcLQwDIqBWkqYu/QyXrNz1luxcdIgIVlA4IDQCAAAwDQCdASoYABgAPjEWiEMiISEUBVQgAwS2AE6ZQd0fCydK8Yc4DxANpd9EnoZusA9ADpN/259G6jm4+H9dmjdNR86nNU8+ewN/EP53/jPza/vXfJ9BP9ig6Pq8sMl2RLJ/ye9U/Ikg0M8+Md/aOH6lC2AA/v4W8SpQc8X07EK6ReJk0J3OD9gx5X/4L0Qoy1pUIg+n727mb0GytbnP54/jC5z/jX6x79mvKlVZRGuXyOAvokZsuBN3OfVBlaXbu0HmkMKtH/OKVYM+9joP9C2hXHQv1l51NVc+U1RGh5oe+vuZRFLRGL1NxfJVHeMF9JqJs6aCXTm8mNEc+vlnyNAgOsQfN4Q+r1qf3TT5aSO1CyD/8oNvEBE1f4lqwunP8+P8fd2Wz/fr33H/a7A2L//L7oKxTxBqjmHhg7q0e9emf99CuAf8r6sbVk34cx+uUKHfc6rA8cnaZCOsK4rQTXibciRSztouW+Vjn/6loUZ+YBz06GHUdVGZgKUAX5PeP/78/sGkFs2oOPZ37eWlc36GzhiyS/3D+sVtM3aiYP/h3s1Ff9RWenBjnqX6/1iupAwynw4NWHsptm8FqDHzUcXKhccAGJd39cVv0z7mV727otpXs+Jn/+g0/xfe28cG/7Je/rlryW4J3WKl/DUToYAyf0pLwX/zaP9//Ts2J8ND/nCcYyD6Xfji7uvHG4eYQ7ZmHezmtTj84f4mdplfSDFzPQN/BZ8JO83fodYPiXN1LdruAAA=",
  PrismRuneSpeed:
    "data:image/webp;base64,UklGRj4DAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSN0AAAABkCptmzJki7trc5eDgEhyojZ3bUQqiQNwqc4ROESH7PLrzs7OO3f4ZDmEiJgAFRwx+KdP/WT8MoaZHyh+xqBZjHBpAwNoViNDxSxhBK/mKCZE/i2aQM1lQkADGEIantJ8prBCaMNHskeM4PiPRs8G1kVLtacT42LJ8lRgXZA4T6LBUbhWvqeIg33L81nAhEN4i/M0inbAMOYp4J+LyIMn6g7tAMaj4nbQLtpHRcyjJYzIlZ9STYgFrM8/OoJUtcViwVirOY4MoTLOgUMB2I5ToWO3vupVVu/iXJ3yAgBWUDggOgIAAJAOAJ0BKhgAGAA+MRaIQyIhIRQFVCADBLYATpmZvQZgF1nfkukBtgPFJ9EnpoOoA9ADpK/2U/aP2SaV389/GDJwvTvyQnR/+ApnT7gPjZ+N/N38/ewF/Hv6D/bvzL/tPIJ/rGHR9Z+mMnRuA/yMY/25RzTyGGNHokO8nuW4AP7+FuHg03vnx1uvxuR+bSOfBufd+Q1f9Vfaier7XqZjz9J0AI7dOctRD96tiCugyxXj2aDxjxN4NkbkcBVnteLPaKqNEbwm5kVmosxwlH9d/qn7DD58xEPB+LrupFt1+foJhoLtb5VdU91Y4CP2gXqGrWFX8PoKykRJmjNrshuw6u1smuHt4/5znXySS3pX9HaT3LQb0J1/3GGa4Xtf4hg1vX8/pq3PlFn+lXmB/3v+zs6Bf/z/ZYGkRtpvHAeQTX8H5ZEw0W/L6/rb6Wf+RVfUARYrK87flQ/dsd3Qk5lt6ebUeoZ00Tqi7WdYQHPYOAeQ5gWEv1iQrAKpS7RfUpoVKkL3D/7F9giWcZOBHPf10tbyNDTutOJdZ0LaR+VPXsrd/adh5vOXXZQWd8QP/M0QK974fQtL3zRMP/StVF7jqKTqcbEOQJe9zs7C+kK8kCRlX/Jv4w1/eG1ya/zKvyTjlP/FWLnPY/c9wOWbPLE/5/vj0QDonINn9fbuU+MCmChTsvpuv/WA9uLjrxbzjNHnN1aHqr+DxX19zXae1sXE54L/x4psbmiKHfD1FchZ18cSn1OG4KAtRgAAAA==",
  Football:
    "data:image/webp;base64,UklGRg4DAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSLQAAAABcFXbtqocHIJ4Bft71gUnjwfTX3d4csbG7uFEiAhFbts20indw6+gX3PWcM48Hzk5Es20DjA8dTMC5Q3ghwxw6AO7ikEdeEDwATR+KOHBEOUHikSUOvmMP7J/ShENzF65s0fZG0Mh37IefA0+nBlCDSFmayhdsxbWoy/UQyaOdiFL+56XDPV079/R/tcuRURFzf/m6Wvtfx6qZn52cn42RSlvHSFvh2aaRHPO6JvPoWXkkwBWUDggNAIAAJANAJ0BKhgAGAA+MRaJQ6IhIRQEACADBKAJ0yg8f2gCaRf9VXonxjnyu7Xpzkz/uf4waIr+mfkpljvxz+uaLNxg0avmn/2nlH+ev+R7gf8T/mn+c/M7jRP2MDcdz2pll+dVfaj/4fFuCbBaEr5/bZ14Qzy7GAD++fK+vWyml3rTqbr+9Qteh5iGa7h7//+i0KMI/kzrgKJv+y0Bx0Z/qFkbTDxxgZgwYnzcEYgoQ/yLE9iPBqh8D+UVSs2XrNQIZJz/+3hJjbkd0q/MQenXLDcGuqhoyF/x8EqpcxpjuIv8kVV7/mc1jkhHYJNcVcQLKURA0PIgE31EJi/QAOqonu4G7GySYfzWtsIs2c1OgHsaVrDr88z0Iq6NQUttQvsZ/iTQbieDMjDClVmt+0tdK/4XPglqP0xUs1e+q+C+Oa5YMToiNKZkPuvrZgBzHYxW0aP/yIEkcZsqjsbozP0pn+TEM7GMsTYLgg1BlSH5fOCRo4sgWCATf/HoI9Ak5OGwBu/e/GHS0UmUQjYWoNOIgPRh1kT2k98ie8ws/W3+yQYcOW+M//Ja09ZNEEBBa0BjPdKYYaVvCO6bG+6z/69KpnahUPlYtHgofuKxP3V/w/eJFnP+bIoVSDi1hx3IwBjH9bKdz3/ycVp4y9f7pp1Q+z/onT2j+Pvv67u9tnMG28aZFHb6y7ad0QGR/WBYf/pl2YT/jcdz9sTiGeUlRI6TQXaJAg7ixkiWyAH+wl+RUFrtpzQAAA==",
  FootballSpeed:
    "data:image/webp;base64,UklGRl4DAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSMsAAAABgNvYtmpn///N0IHdAKfMDLEzy5lTiLAFt8DQgaPfiJkhY7q6OtrayYNTQkRMAJJrJ3Zuydvd6Tpkrl7+UOrXak2GljcpGiValD5aU4akoIxBGk5oUaAyM6gFQNVPpHIy/lQB6wrKHbSG2kA5MtTMKXpEzZ7IPEwnz3J+lju9eO9D3e7QPEw7I4oeUf1VX6RLH5YUXBZR8WrmsQA0K5rDOIB2KTBXIwA0nUlmJBmjSfzTChJL89fKvl1IAio6t8qXl+WNscOfv9MuAABWUDggbAIAAJAOAJ0BKhgAGAA+MRaJQ6IhIRQEACADBLQATplB4hm1piDCY24HPK6YBvG/lQXJjn9O9/rJk9/wv47aID+5/kB+QGcBfGP7vos2pE87X+Q8xPzN7Af8c/mf+S/N3jVf1ND02cozKmvZGv8if/zbHxb0F7bWKhYwEZ94a+cAAP759y7nJ9SHfN35qS/2fYgcZpg+7y//9Fp2aWIPu/98YqQ2rg4rpJUJIsFPv00M6Fti5yuxhdeQBJbJcdh9/tmk21pQpuDU8HU+sE//29TiKIo0fzu+qs93d7SCOdLkJYUF1VT9Q+tO5DH+O7LLMA2JceBPxiAMJRL0trXZdNbaC+GsEv6mu5eKeejzTD5cEXT40DVJlBauX/SgzvAJyDvzmtSCLCoktOce+pARINpndojmSGcMAYUTGj/KtfBIJEQ6YHYMAmQjxzC50RDYlcLxnpCQss3ocdOqWGf/kQNH6b+eO5lKjfD38WKhH+PaCLUWdKBfr7ii+H+OoA870AynesqFqJY84W+XCrBvFlznN/mcrYtnmujmOATXnKd9t6/MnR/pYScoaYzLS/PqgZ7OxYWRqGKfhsxz7tdfqDi8MHyxnOkBz9WxDM84vgCkP/69H5klqdJaS6g5jSOMUcesl+wP2T2j0r6um3nxTYjhsjuM//LZYIkJdp6hcadS5/HWPSfp2Le7dnx05vf/ksP54Zbmtrwvn3Jo3eZQWDqOBRvqvPtTEqN2Nj9v9dVf/fsb1qs9lcSBbiBfHrA1vX1/Ju3TaMXpSAfG/5NrR/miL8/mQ4gQ38dmn2U/O28p8XRfylWl//HrVmCcAAAA",
  Halloween:
    "data:image/webp;base64,UklGRvICAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSNYAAAABgBtJtmrn/P/FzFIY6LGCUAJyOQOmGMhlls0+W8zssXTq1K1TK7jvnhQiYgLIH6ufvT3qLiFz7hq8IzmGzDewQp0CzbGgJTC8ophLCygDI5pxXxTVrxIAAZf4kr9UQ+DwnOKpASNc0OqZgzOonvxLU4VZ/1WDbW//+iAWp6tEFDuEWhg1RJQDhVGwESOicohBcJ1BRNRiYRxl0v9RuCDGdip5d6AByphIkP8LgaJopWiJUsZXFQVOqngEmMyi0FKoKBzw0kTGCgcA2pVK5oL+08uhQrICVlA4IPYBAADQCwCdASoYABgAPjEUiUKiISEUBqggAwS2AE6ZQkFn0D8VaVnZum6zdYB6AHld+xN+zPpRXaJ9G5QE8oAs/OL/vPtA9sXzX7Af6kf7zpAPYv/TkOLPcaG/Tjoqlktf9laoy+XsucugAP79Bbokb7+gwwvXK2moa/3kuPfzrJQ2Jrv7sM/5NvvYmlxG+GKmpLjKalDhjat2KyXIe5HWNxJ/6FOC/x14cIgtn2Lt9RouQVz/HjjY01H383/1Bj0cG5f7LweTPuFzm8IZgNo2/Uvwyd6+43gAD6r0qn+DX4fLIyugh5/4Lb+EmOX+hVR/9N+YoHEaj/GPA0FDO/nvO4cIVv6WrzveGM5tP/Y/84LgftBIx++m4GzzBJodPjtvko6OT/88rQxzcam3Uwp6Wlc/Wyow6n/Ws2Wt3HujxOwecj2vtLT0dUzs2kINoIevdkgr3Qnxm5dUA+xv/DXeHhfprJROMEitdnjWOajfz5ZF0HtK8869iLVyYFB9q1m3//Bvw1a6U/IS6ANLKPRPBZutT0h+i3tZLuPT1ZlCKy42W5ff/9Qbfe8M8U4bx+JR9sZ34LSCoxns/3b6xj9n9QQYAczRTB8g1Pqxvhee3edDHcTZUEFSFMe/I3fzO8QC3m9S4cb+WkduCWDdjaxfCIyArc/8AAAA",
  HalloweenRuneBulk:
    "data:image/webp;base64,UklGRigDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSOMAAAABkCNt27FnV2w7aVlrBbadzsYatAZuIJ1qd6nSqrLzG8/c88w9V/FyCRExAfCOXH8fQZhpR1Quh1CtFBpuRAaImKdakoaHMb4S92iUTsPLJB/F32joKbzL8OgjLX0Kf+W7rFCUvq1qjsMIg/7juGOHNojRGkc7JYgw11FIDaD6L8YR9UL1R5XDWADYpQ1A5UUcgHGaIBR+AijXMEYBxFOCWHbCucF//oTNcI1codFQgH5a6yGWlp0eqCDFxZKWwlEP5D3RWFVhfQfF8psX4vfobAX6yPM4H4gYnSu6HQGAyas4AABWUDggHgIAAJALAJ0BKhgAGAA+MRaJQyIhIRQFVCADBLYATplB47nAPbPJZ+XHEBhgP1NyQDnu/Yl/bD9jvaAoFXHzZkB5xOSD8zf873A/1C/3wZu619MOPoW+7DLl9/q18dgq4p6Zqf/GRkoAAP7/OsRqcyigsjmzziek8Ttkn/rd23ttva8Rgstzhl97K3vCQjHD8siN3G70LtPwiaZsnTbTJ3Ke2knY15/xOGJ0HCXcUrb0Vi48J4PgE/fnTxZRcU+QuDii/k9zFNKeq5VM3PR9InIl5dx36OHUU23D+j6QNZD1JeeT3o9BWaGdgR4F1tI4pEB8f/jGmJ5kke5x7Cnl3dOwqmQx7zfQcXWfGh/fzWlT07//MGpYnDDbK0I+D690LILpB3/3pQNGn77kctdw4+f9VA1QW/vK7um/0Q/5TNipJWC4+5PzSNzrro9GMX5qLfOzIpBlGmF2RtN6/KQaGcBrd2O2DAS4btp5u8vjDEudnSOqpDexlv66G486VE+3rFQ3sYctae+y3+2n8it770wGGWbIqmyn4CN+Ld4xHrbot+x8kRbxVz77kDTsamVxrVP/ixXUTAw/UW5uKUg/aEIF8u7KWWgbfTpULhwUNPEgLubDhsaX7b7oH/u8//tIR7o/Oh+dQbpa1O9YL/n7yJbwzn+O0prGtNx4qzHaDqInR0s/fX/8ZmynXZb8Ysta7Ysp943DxxuccPMqi9HAAAAA",
  HalloweenRuneLuck:
    "data:image/webp;base64,UklGRioDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSN8AAAABgNtq27Llwd3d3Z0VCDWhpnUfwGUFrSjdFqC3GewrcYc3T948uYtXvm+EiJgAcseuPw1RlFkX0JiLoFeDobAREyJmHKIBKJwneCUfQQlMhZsUj+pHKDgZt1mOAYDhyXgrsMyDBd4anGcwC0L+YdjYhQ6jpN8YBIdhlBpl0CEEX7FG/BPED/qn3aBj6BAC5BjjUCEgzF1E1CqhIHgjolRwBF9ERHv4C6N/Go24HahQDQbRFFi8BD826oNoQDw+HFT3B9aACCCiucNFmZfAk4Y9m3zjVzZSWoOguTEIuogIAFZQOCAkAgAAMAsAnQEqGAAYAD4xFolDIiEhFAVUIAMEtgBOmUHljbZmNfVaEA8UD9gMsA/QD2AOkt8nOjYYsRiTPqGZuXoL2Av0z/3vAS/pWHX4M9fHvYvD/ju944Dp+dup8XyhPc2dswAA/v86xGp3aw6snQf3JEPTMm6x/63eoTNNCPRA8DpnopVBB5/qfyYcgF6TPmu8/ZZ41kZdNt7DJb96luL8jzhxPnE19udeAc5Q/f2uuCDam4p2pxdXZqAZXWd3tezZspn7Xc/qO4eUkcEwmHLN/t83uZ4yp7qA3QWoMpomgPlcwfrNVONNp/xfgoPUNEBKMefz1UC4Wa8PGLv6Xk3rcpn4uc2pITw92pMemX/mDUzBS7eXrv8DpBrZ9kHFEym9yCvoMuYH/7+isXfUTofn/4jOh8cMalW/z7sXRpR+fxK6rRuU7JTnfUgZ7jRBo3gecZj9r9/NvWejyz9akbarDAzTryB/jXbPzFTvjd92lTFRxQi/cr+CfwdXQTaFyrfNjJY/U/LrOVk0Cfsy+yD8wtrEzTYBk48mnp/8j3AUZq4hbc8fY6chedKOo2OYDA3XfNyUq8w4zhi6ZMumQAriS1a5di/x0yH/M1J4/TQCAl+YU0KJz/20yG8Xm9P92iPwX82mDa/3L52FfTvmmfxIyan/gosJm7sf0T4z5NN/bJsN5FTu1KyolfVt0X4jVm8Uv/l9rqD+4lMwXblUaqJ6jeidAAA=",
  HalloweenRuneSpeed:
    "data:image/webp;base64,UklGRj4DAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSOAAAAABgBvbturmiiOZmaEAbIGZmbkFx+wCpNDcgatgO2JmCPnNnTd3TvDhqYSImABy2fcZ8VIMg1EIdoJm+U9gMG4STFoBBsD4ynMViIAFVi2ocJF1BQVH0ah2qAMYLkVhwGYWWuD+DzMWZoGhaPYS0Sq0EY6JiJrBJowVSwbERKHS4nuBGDDyLLQNbSB6N2wZgTKAxrmPiIrFCAqDRBQCG4kcEhFF8WcCfFq8S1ASE6IuiHYlcmxHJRoMgMVGYcyBUi7BGoAGROHB70SBNQDzP7CeJpBbz9BGISXOPemT8QARAVZQOCA4AgAAsA0AnQEqGAAYAD4xFolDIiEhFAVUIAMEtgBOmUHmq7TmE3Sz+g+2a7AeQB+oHYAftH1gHoAfqT6Vv7R/A/+wvou0cTHl/sk0e3CvIockH6Q9gD9Nf8z+ZfGn/qqHSby6Lytv/34a76nxRiCl2zcZ3iqz3e0MsAD+/zrC2PzEA+fr8TVcxFjetv4HE66qGPfKudc3FUkdGybacO2y08VdUCiIeYNV55o1uIDRP/Soin0prm3n8v+x+PGbyKZTGxXEDNZaD3LbEEZhgN8Tom5elY/w/wGoincJ3zCPHNo92/6fKeAk2Cw9vc7e23sw1tFPtvZmv/8Q1NqH4dx81pDEyc7wmuDQ4BIeYOmK0lvujgaP14NeIDCPH/8vqkA+XSj8kQuyajWXzd67Vxsp75/uKYPy+vUdc+mGsmJ/+0FfM/ybJBdYLcEvRTY6UU7mY8UodKn+dxd52uY8gIeMjarCc86pamRf5ZJhpuU4p0QctE+EKfwzN15+ys65h8psfN3jiot/h4//n4ebKv5CYcca9yl+RKjhuag0lHd90e3idj+wXUT88qX/o58YOXxRojwT4uvArcyDn/Y2/CmIZXw130W+EqrJCdxxbe+TDsNHo5NORW7NZAXyPZCVHHzai+XBkh/GeY/4ltBihfw+t1T3uPzEzPPtLMWaBuS2rQQpUpZ9H4HRM9lJ//91uLEjXzhD/Llhc8/XPgJjePo3EC9B4Dey2IYeSjwbD/8RDT78m+uhW3PkQsQAAA==",
  SpookyOof:
    "data:image/webp;base64,UklGRtoCAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSLkAAAABgFtt27Lmwx1aGMBhBSqXjiXcfQqHeKps4DqALvBT5dCnRr7znjee52SCiGDgtm0jqXu3d68QQjhC2f7exctiuVw8nc4qCbdFfGo84b9dDbRCdc9SbjaSvvvtDJIPhYtXQEIbtkZoA8Ab8hcYg9MTlhiNWyYEybsKysUbQxIrkkFX/O/iFXwIvND5Dcp8Br9/Dv5eYYKQ5HHyCkus6P9z/PW/EZDPdOJTmzfT+vZ/vioPp7Pat/9TAABWUDgg+gEAANALAJ0BKhgAGAA+MRaIQyIhIRQFVCADBKAJ0yg8dzc10AegB+quWAbjM8fT2OaX/3LRdtR5/dvtu+ED+08Gn/Z/yX3Hv5x/iPy04zP9YA9y9b5JqAHvzU5eyHRg1XD14r0uL30TcAAA/vqeLf/jsIXY/83exBfDMQ3/nbpLraF+okZOta+CDPajuuamv/m1X6wFJLd1FHBQYwsXcze50P2l/qIUAt+Nv2FKMc73aIHxqhn8QI441v//nFVh6Wvb3iOXEr/2QwMUdekkmPpbRSRi6cvaa1xGKU4abNj38eeo0d19LiDPedmlStGslhaU02ryF1dYwEMVdOAvNLxFXw2VRhdLbRW7Ts1xkkcUITfEe/j7/bXJ9S/8qTF7v6yj/jeTv/2v+OlhQns7jiOZg4naeMTV/6smr6epCRbPxp+MBuIAjqhpgD+c2yzGkzqnHhHuI+XRJcDRCAXz80/8ksV1s/5n59z+8ufDcs3Cz33l38ysvYTwfLW5fVKx/txhfKsUIWVrqldvkiL/8fdPy3nPv6pUCLm/1HEg2+zZOuu814HxRQUjFf7S69T5psF1H/S/wWCiJz+KAeW7HYvFfCOLRKCog578M/3B4nPzyQJAzxb/mwftgdJ3waeVUpwWe0ZhzZ0P/EWjf9JBOhP5LUSH8Wyc8sFzbLAA",
  Thanksgiving:
    "data:image/webp;base64,UklGRqICAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSLcAAAABgBxr27HnibWzu7BtlZKljSb+AmI7HVgrr2znm3eeeeaZO85TQkRMABH5xZc1DW5eO2b3sDM1UJ/iT9+zV/HvvXwiqgaUWfQnFWEBGiiEWfBvYQnNBMOQkd+oRs0+iIVgdAVqodjeswGuT6zcE4zdmxV7VmL3ZsUvVu4UauPt2CiOpiAWgvk+ZQvWzjx4Fh5SA/YhLKK/qIqwYN2fIkZh6AslIoqt6h1bv3zznPNeTlaH24oiiQgAVlA4IMQBAADwCwCdASoYABgAPjEWiUOiISEUBAAgAwS2AE6ZQjzPzP8AOQM0v7gZOuiAfoBvAP0l9DP9QMsA8r32N6xfXXf3qZXd0ArvT0B5zP5VcYB+gAh9r/emP2W785tKB2L95iWExhEYjYFdeAD+/eaAXMdG//ZTvmb6nOxUOy7Rf34ocLZwgki94r8XvCJ3ktrmeOhNQ8XwvbjftR2ENryw63z8Hxwr8Ahbe0TA/o2byGuaXVZ+icFMpc7pXIN+bLg5l4eCboMl0ZSf/DUjcRtIaWPOsy+aUdlpbtuVkgV/9oUpO+nNgmyr3FtZDnCA0MMcBUCFlL9N3TtbwUssX+C/CF7+vccetlRJy/DX/7Wabprn9BTtL/gN7bU6VQy9l7Zijr7/aqVhGZLhuNL19lTK/QsH+QoYOu8etqWs7S+R+MbdE1SWPU/KCSJPBnCA6AwqZtt1+Hb2KSrXEksljdaJwzEI+t37Rrt2mVuTckJBpz1UqpIqNTSVCP3axbO4I8acBG5e2lysXbfpbMb1SRgcz/2bDdQKQQPxGMyDvh5JRlS6c/b5/pHX4fXTBeR8xw619Dz8DQpFqVnsdDpKP/h9ofhAgUkAAA==",
  Christmas:
    "data:image/webp;base64,UklGRiIDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSNQAAAABgNtq27Llwd2l+ivcrbOWDVx6ZwJKFiG07qxAT+Xu7m+ePHlyF68xQkRMAAX2vC8m0z8mzUKwlhqXswcGYz8zpu4dBgDjMC9sDBDYjIeSgPQFsMIt+E14EmcwCBRFjaMCYAQro9Ka0F9EGp232tVEoc8qhMR1WMnP0AhGoUVLkAhBp2McJkIVxVZbFFS4lYgKVGKgeCWi5E/WuE8iomn8aoR811g0DJH/oXaAgxTfLio/gwl791DGNlhFFYCqSIuPkuYQWkTBfQe9DUd3zZVnV+1EBFZQOCAoAgAAcA0AnQEqGAAYAD4xFIhCoiEhFAaoIAMEtgBOmUHdHmF8IDbO+LB+s3sAdDd1gHoAfqr6Y/sZeS1cxuTpPVvveZJebDz6P7vyX/Pv+u9wb+Q/z//T/mFxnf6mh0/LHXg7L+xUn/FPV8gbQPT1PaL6lTflvQgA/vhWFJqkkaBCscGWjjyH48DBuHF4YF0jfO+45d6+8/HpidvBxDLayhsxb/f98kWouLJabuZmlqLmb3EixP9KVhGq9tNF/UwuPrtElCRoOkvsfj09Wkhtu+O35moLHlSjVJ//1SJmAxIivBhG2BwB5X9ppE9flvnXOq9urYpB67xUW3XZ18BXIdHHkDHFn737/S7w95BUTq1z2j/Wpz4OBF8Y63Rej64cHP+4Vf4vDmq76blqEwOeUP8itC0r5/X8Tf5XqC0Ech/vmcQp5PA4A3nvWsxa3gp3RxlBWkHycrHx5OfbnxxCsa+vXKooXr9i6IPOQikM/8Guk++kEvVwBOnvq5/OBffKgF5E//ho+4EtP0Esfj21W8a+62/S9OcEsBrLCAIQ6g16oiN//AdCOsd+T5Y1KlsLDXEf5Ol04CyLnMkM+yFA3MlxHlp7sor//jcDw8Pra2iYB5ETmDDCGf3lv4A7k4Nm0f/pLP+aL/82eEs/KFuva1e3I3ytiIf4ii49LLxv/MXo/Zusv54ZfNnd4g5jSVltSnHpgNmsu4HpstVnUJ/t6kDO9bjb/BvtKAAA",
  ChristmasRuneBulk:
    "data:image/webp;base64,UklGRh4DAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSOEAAAABgCJtnzrkh7tLcqdJ5w7u0J2skcgFiAzVnSvQNLkld9nZ2dl5wy775wgRMQES2PS2GCv/GDOOYS0+WtoeGs1+cpS6NxSgOc0IGwCDq7nPC0hcQFv8hp+iP4quUAQaS42nAjTBVlPpDNkfIio76zRaFYkOJxsTrd6JfcJG0BQ6soSJgE32DKLCLDcxnoYohjXxZlkTppmLjXViP7QNgq+buwkRkVF+bJjrSC/GBGmlfNII2mMd4MQnhVcowACa/tKy+D8kaRttNeYNZYskOGYGmM844YfaMJGOo2aRUWsOEh0AVlA4IBYCAADQDACdASoYABgAPjEUiEKiISEUBqggAwS2AE6ZQeVZp33PyQPmJwALdJ6CXrAPQU/UD0qPYV/bT0cLtx+gcpoeBfd84n/XMaIp1HnTZttQn+Qf0P/WhmDPdHvrwQKk2f1bMeBO0RqvA1SJc7r8XmwA/vhVOGGFTFfuWZ/Fi092ngfOVKFvOn+4+l3nKPTw44wb5/8TpvRv6bcveLS0X7/yBetEL7RVgwP8AMHFwDolEJebPXx4yjPkezHa/VCFjhsFeck22GIDbIbCt8yj/RGxU8JqT//qmGPURu3zTw+YqCOJ8hQR6v2N+VoYeseXof1A46iXTUSu0ZL0u/PGI0rUCvybz+l3hq0tqzT+/4Vq/fe28gVVT9UQCyyg/uEkpKjBqM5tu2pQdguX/oQEd+1pp/1SbhgPd6FmXc5t+qKvGaZ8R84cG4IJA7v/nx8WdcKyViFM1Ytol/ciQ/3jtJS0Pg0NzVbJbvCzS5I0PRzOjfoHYqjz/t/wLuyD9h6R/6Vcgbya/msodn93byieF0S5C1iiE7HtHpOxWXZT3r/qUqPuXwRBP+lT0LED5OuT1eRUdLZARwdDeU0f6ow2fMs80sVDq7nsIVCi1EwTMHLjgV/5l/5P9/7T0qyLStP+hsrm6/4yo9rSzdvx34nsz6yVwCKXUWlHP36IvNB7wC62S2kUYaal7rH+QtG7tDr8mMx/2GCAAAA=",
  ChristmasRuneSpeed:
    "data:image/webp;base64,UklGRkQDAABXRUJQVlA4WAoAAAAQAAAAFwAAFwAAQUxQSN0AAAABkCJt2/pVD+7R3SWzANdqlUqy6JIYkiYSmR2wC/4Jt3NOcpdvfvPNO3f4yccSImIClLHu+kOd3nIwgl/tYQUHmBkMhFRf4QCLmMw2AhFxcyxkKNjHe1IdaynVORxZHad5sSaIyP6PizxJC/whNKJKUr+5EONPoaQKLMSTk6S8Fywg4jymM6IAx1LCPC7A/FNNrDMI40uppFJvIURsStKD9yHYl9gMzkIgphHwb6OWj7hs9iVJZZc4wCzBsZmivD28efCGOX6UpknTwP0H4i+1ytybOywqWb12ucUSSQBWUDggQAIAAHAOAJ0BKhgAGAA+MRSIQqIhIRQGqCADBLYATplxZAe2ZgF1E/kvtV3ADeAeQB1AH6m9YB6AH6q+mR+wHwMfsJ+zPsy0cnHg/sTvctR7/sPTBzbfM/sAfpx/mPyv4wD9YA6fnpo98Ztrw9LCj0VHX7rz6IHwDlMz0+LPEgAA/vnI8+BJdn4hktTbD/B+ZfJpxd3vGX/OvBv/P/x6nnVeNta8RXzGHt50/yexLxvu8pM4Wj5S6ICD3ArR8GcHLcak2i3/+VUMip6RtcuThyuf16ELmgCk7k1jHVNxY6EXYoMAGtOH9F++VaVoEKGuNIyBXbjf0yf0+uUUkwdEDirVafZ3EpCKGWTGp4J3QyVS4lHuGT8QP8SERnnPJ6cB0eK+Ttr/fqS+dxadL/7W+rnW5BPtBgFeJJC9dTdbv2+yO3f++t1V4TXMCzxjfoAA06J//WjvGPMCX3FhgxwZVxFRJ1M8eURI8r5muccOkfaM0vh8L4QcLjnNT+YflhKSNBxgA3+wS+BjKQptcM4fFGNJwm/zDjiJnEfOn/z8uHbH/zb0oCi175fdmB7NeJqQGKu72N1oO4Tf8xH2/4kBGsMYWrQMpmis3Bl8FMuXDr9aULJQUXDC7pHukN/Ngmtav76d+WkPsMM+60fS8f/usS/joozBbu7+La4/wMzbleT8y9Cs8DQaV9FYfNIH6rLf5LhKff2KFwpMByNarN57RuYxPpv7q91jA6qc4cGKUS/hEjwucK/xSljynqZqmKSiAAAAAA==",
};

function getPlayerStatIconsForCategory(catPrefix) {
  switch (catPrefix) {
    case "Prism":
      return {
        bulk: "PrismRuneBulk",
        luck: "PrismRuneLuck",
        speed: "PrismRuneSpeed",
      };
    case "Football":
      return { bulk: "Football", luck: "Football", speed: "FootballSpeed" };
    case "Halloween":
      return {
        bulk: "HalloweenRuneBulk",
        luck: "HalloweenRuneLuck",
        speed: "HalloweenRuneSpeed",
      };
    case "Thanksgiving":
      return {
        bulk: "Thanksgiving",
        luck: "Thanksgiving",
        speed: "Thanksgiving",
      };
    case "Christmas":
      return {
        bulk: "ChristmasRuneBulk",
        luck: "Christmas",
        speed: "ChristmasRuneSpeed",
      };
    default:
      return { bulk: "RuneBulk", luck: "RuneLuck", speed: "RuneSpeed" };
  }
}

const MAX_PINNED_RUNES = 15;
const GUIDE_PAGE_SIZE = 9;
const GUIDE_MIN_MAX_SECONDS = 3; // Hide runes maxable in < 3s
let guideCurrentPage = 1;
let pinnedLimitTimer = null;
let guideActiveRequestId = 0;

// Session-only memory cache of Worker responses (never persisted to files or localStorage)
const guideWorkerStatKeysCache = new Map(); // "pack::drop" -> string[] of normalized stat keys

const GUIDE_CORE_STATS = [
  {
    key: "RuneBulk",
    norm: "runebulk",
    label: "Rune Bulk",
    icon: "RuneBulk",
    isEvent: false,
  },
  {
    key: "RuneLuck",
    norm: "runeluck",
    label: "Rune Luck",
    icon: "RuneLuck",
    isEvent: false,
  },
  {
    key: "TierLuck",
    norm: "tierluck",
    label: "Tier Luck",
    icon: "TierLuck",
    isEvent: false,
  },
  {
    key: "TierBulk",
    norm: "tierbulk",
    label: "Tier Bulk",
    icon: "TierBulk",
    isEvent: false,
  },
  {
    key: "Prism",
    norm: "prism",
    label: "Prism",
    icon: "Prism",
    isEvent: false,
  },
  { key: "Oof", norm: "oof", label: "Oofs", icon: "Oof", isEvent: false },
];

const GUIDE_EVENT_STATS = [
  {
    key: "PrismRuneBulk",
    norm: "prismrunebulk",
    label: "Prism Bulk",
    icon: "PrismRuneBulk",
    isEvent: false,
    rpsCat: "Prism RPS",
  },
  {
    key: "PrismRuneLuck",
    norm: "prismruneluck",
    label: "Prism Luck",
    icon: "PrismRuneLuck",
    isEvent: false,
    rpsCat: "Prism RPS",
  },
  {
    key: "FootballRuneBulk",
    norm: "footballrunebulk",
    label: "Football Bulk",
    icon: "Football",
    isEvent: true,
    rpsCat: "Football RPS",
  },
  {
    key: "FootballRuneLuck",
    norm: "footballruneluck",
    label: "Football Luck",
    icon: "Football",
    isEvent: true,
    rpsCat: "Football RPS",
  },
  {
    key: "HalloweenRuneBulk",
    norm: "halloweenrunebulk",
    label: "Halloween Bulk",
    icon: "HalloweenRuneBulk",
    isEvent: true,
    rpsCat: "Halloween RPS",
  },
  {
    key: "HalloweenRuneLuck",
    norm: "halloweenruneluck",
    label: "Halloween Luck",
    icon: "HalloweenRuneLuck",
    isEvent: true,
    rpsCat: "Halloween RPS",
  },
  {
    key: "SpookyOof",
    norm: "spookyoof",
    label: "Spooky Oofs",
    icon: "SpookyOof",
    isEvent: true,
    rpsCat: "Halloween RPS",
  },
  {
    key: "ThanksgivingRuneBulk",
    norm: "thanksgivingrunebulk",
    label: "Thanksgiving Bulk",
    icon: "Thanksgiving",
    isEvent: true,
    rpsCat: "Thanksgiving RPS",
  },
  {
    key: "ThanksgivingRuneLuck",
    norm: "thanksgivingruneluck",
    label: "Thanksgiving Luck",
    icon: "Thanksgiving",
    isEvent: true,
    rpsCat: "Thanksgiving RPS",
  },
  {
    key: "TurkeyOof",
    norm: "turkeyoof",
    label: "Turkey Oofs",
    icon: "Thanksgiving",
    isEvent: true,
    rpsCat: "Thanksgiving RPS",
  },
  {
    key: "ChristmasRuneBulk",
    norm: "christmasrunebulk",
    label: "Christmas Bulk",
    icon: "ChristmasRuneBulk",
    isEvent: true,
    rpsCat: "Christmas RPS",
  },
  {
    key: "ChristmasRuneLuck",
    norm: "christmasruneluck",
    label: "Christmas Luck",
    icon: "Christmas",
    isEvent: true,
    rpsCat: "Christmas RPS",
  },
];

const GUIDE_STAT_BY_KEY = Object.fromEntries(
  [...GUIDE_CORE_STATS, ...GUIDE_EVENT_STATS].map((s) => [s.key, s]),
);
const GUIDE_STAT_BY_NORM = Object.fromEntries(
  [...GUIDE_CORE_STATS, ...GUIDE_EVENT_STATS].map((s) => [s.norm, s]),
);

function getGuideStatGradientStyle(statKey) {
  const grad =
    window.NIRuneSimBridge &&
    typeof window.NIRuneSimBridge.getCurrencyGradient === "function"
      ? window.NIRuneSimBridge.getCurrencyGradient(statKey)
      : "linear-gradient(180deg, #f3f4f6, #9ca3af)";
  return `background-image:${grad};`;
}

function makeRunePinKey(realm, pack, dropName) {
  return `${realm}::${pack}::${dropName}`;
}

function parseRunePinKey(key) {
  const parts = String(key || "").split("::");
  if (parts.length < 3) return null;
  return {
    realm: parts[0],
    pack: parts[1],
    dropName: parts.slice(2).join("::"),
  };
}

function isRunePinned(pinKey) {
  return Array.isArray(state.pinnedRunes) && state.pinnedRunes.includes(pinKey);
}

function flashPinnedLimitNotice() {
  const el = document.getElementById("pinnedLimitNotice");
  if (!el) return;
  el.classList.remove("hidden");
  if (pinnedLimitTimer) clearTimeout(pinnedLimitTimer);
  pinnedLimitTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, 3000);
}

function toggleRunePin(pinKey) {
  if (!pinKey) return;
  if (!Array.isArray(state.pinnedRunes)) state.pinnedRunes = [];
  const idx = state.pinnedRunes.indexOf(pinKey);
  if (idx >= 0) {
    state.pinnedRunes.splice(idx, 1);
  } else {
    if (state.pinnedRunes.length >= MAX_PINNED_RUNES) {
      flashPinnedLimitNotice();
      return;
    }
    state.pinnedRunes.push(pinKey);
  }
  renderAll();
}

function escapeHtmlAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderPinButtonHtml(pinKey) {
  const pinned = isRunePinned(pinKey);
  const atLimit =
    !pinned &&
    Array.isArray(state.pinnedRunes) &&
    state.pinnedRunes.length >= MAX_PINNED_RUNES;
  const safeKey = escapeHtmlAttr(pinKey);
  const title = pinned
    ? "Unpin rune"
    : atLimit
      ? "Pin limit reached (15/15)"
      : "Pin rune";
  return `<button type="button" class="rune-pin-btn${pinned ? " is-pinned" : ""}" data-pin-key="${safeKey}" title="${title}" aria-label="${title}" aria-pressed="${pinned ? "true" : "false"}"><svg class="w-3 h-3" viewBox="0 0 24 24" fill="${pinned ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></button>`;
}

function getProfileStatsForPack(packName) {
  const cat = getRpsCategory(packName);
  const profile = state.rpsProfiles[cat] || {
    bulk: "1",
    luck: "1",
    speed: "0.05",
  };
  const isNormal = cat === "Normal RPS";
  const rawLuck = parseBigGameNumber(profile.luck, 1);
  const luck =
    isNormal && state.forceLuckOne
      ? new BigNumber(1)
      : BigNumber.max(1, rawLuck);
  const bulk = BigNumber.max(1, parseBigGameNumber(profile.bulk, 1));
  const rawSpeed = parseFloat(profile.speed);
  const speed =
    Number.isFinite(rawSpeed) && rawSpeed > 0
      ? Math.max(MIN_SPEED_SECONDS, rawSpeed)
      : 0.05;
  const runesPerSec = bulk.div(speed);
  return { luck, bulk, speed, runesPerSec, rpsCategory: cat };
}

function formatGuideEtaOrRate(etaSeconds, dropsPerSec) {
  if (etaSeconds.lt(0.5) && dropsPerSec.gte(1)) {
    return {
      text: `${formatGameNumber(dropsPerSec)}/s`,
      title: `Instant — ${formatGameNumber(dropsPerSec)} copies/sec`,
      colorClass: "text-emerald-400",
    };
  }
  if (etaSeconds.lt(0.5)) {
    return {
      text: "Instant",
      title: "Instant (< 0.5s)",
      colorClass: "text-emerald-400",
    };
  }
  let colorClass = "text-emerald-400";
  if (etaSeconds.lt(3600)) colorClass = "text-emerald-400";
  else if (etaSeconds.lt(86400)) colorClass = "text-amber-300";
  else if (etaSeconds.lt(604800)) colorClass = "text-orange-400";
  else colorClass = "text-red-400";
  const text = formatEta(etaSeconds);
  return { text, title: `Avg ${text} per copy`, colorClass };
}

function getSavedCurrentLevelForRune(packName, dropName) {
  const key = getTargetRuneStorageKey(packName, dropName);
  const saved = state.targetLevelByRune && state.targetLevelByRune[key];
  if (!saved || saved.currLvl === undefined || saved.currLvl === null) return 0;
  const n = Math.floor(Number(parseBigGameNumber(saved.currLvl, 0).toNumber()));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function findDropInDatabaseByPack(packName, dropName) {
  if (typeof RUNE_DATABASE === "undefined") return null;
  for (const rName of Object.keys(RUNE_DATABASE)) {
    const packs = RUNE_DATABASE[rName] && RUNE_DATABASE[rName].packs;
    if (packs && packs[packName] && Array.isArray(packs[packName].drops)) {
      const found = packs[packName].drops.find((d) => d.name === dropName);
      if (found) return found;
    }
  }
  return null;
}

function isRuneMarkedMaxed(packName, drop) {
  if (!drop) return false;
  const key = getTargetRuneStorageKey(packName, drop.name);
  const saved = state.targetLevelByRune && state.targetLevelByRune[key];
  if (saved && saved.isMaxed === true) return true;
  if (typeof drop.maxLevel === "number" && drop.maxLevel > 0) {
    const curr = getSavedCurrentLevelForRune(packName, drop.name);
    if (curr >= Math.floor(drop.maxLevel)) return true;
  }
  return false;
}

function renderRuneLevelControlHtml(packName, drop) {
  const key = getTargetRuneStorageKey(packName, drop.name);
  const saved = (state.targetLevelByRune && state.targetLevelByRune[key]) || {};
  const isMaxed = isRuneMarkedMaxed(packName, drop);
  const rawCurr =
    saved.currLvl !== undefined && saved.currLvl !== null
      ? String(saved.currLvl).trim()
      : "";
  const dispVal = rawCurr && rawCurr !== "0" ? rawCurr : "";
  const maxTitle = isMaxed
    ? "Marked as maxed — hidden in Farm Guide (click to unmark)"
    : "Mark rune as maxed (hides in Farm Guide)";
  return `<div class="rune-lvl-ctrl${isMaxed ? " is-maxed" : ""}" data-lvl-pack="${escapeHtmlAttr(packName)}" data-lvl-drop="${escapeHtmlAttr(drop.name)}"><input type="text" inputmode="numeric" class="rune-lvl-input" value="${escapeHtmlAttr(dispVal)}" placeholder="0" aria-label="Current Level" title="Current Level (synced with Target Level)" /><button type="button" class="rune-lvl-max-btn${isMaxed ? " is-active" : ""}" aria-pressed="${isMaxed ? "true" : "false"}" title="${escapeHtmlAttr(maxTitle)}">MAX</button></div>`;
}

let inlineGuideRefreshTimer = null;
function scheduleGuideRefreshFromInlineEdit(immediate) {
  if (inlineGuideRefreshTimer) {
    clearTimeout(inlineGuideRefreshTimer);
    inlineGuideRefreshTimer = null;
  }
  if (state.runePoolPage !== "guide") return;
  if (immediate) {
    renderFarmGuide();
  } else {
    inlineGuideRefreshTimer = setTimeout(() => {
      inlineGuideRefreshTimer = null;
      if (state.runePoolPage === "guide") renderFarmGuide();
    }, 320);
  }
}

function syncInlineRuneLevelControls(packName, dropName, skipInputEl) {
  const drop = findDropInDatabaseByPack(packName, dropName);
  const key = getTargetRuneStorageKey(packName, dropName);
  const saved = (state.targetLevelByRune && state.targetLevelByRune[key]) || {};
  const isMaxed = drop
    ? isRuneMarkedMaxed(packName, drop)
    : Boolean(saved.isMaxed);
  const rawCurr =
    saved.currLvl !== undefined && saved.currLvl !== null
      ? String(saved.currLvl).trim()
      : "";
  const dispVal = rawCurr && rawCurr !== "0" ? rawCurr : "";
  const maxTitle = isMaxed
    ? "Marked as maxed — hidden in Farm Guide (click to unmark)"
    : "Mark rune as maxed (hides in Farm Guide)";

  document.querySelectorAll(".rune-lvl-ctrl").forEach((ctrl) => {
    if (
      ctrl.getAttribute("data-lvl-pack") !== packName ||
      ctrl.getAttribute("data-lvl-drop") !== dropName
    ) {
      return;
    }
    ctrl.classList.toggle("is-maxed", isMaxed);
    const inp = ctrl.querySelector(".rune-lvl-input");
    if (inp && inp !== skipInputEl && document.activeElement !== inp) {
      if (inp.value !== dispVal) inp.value = dispVal;
    }
    const maxBtn = ctrl.querySelector(".rune-lvl-max-btn");
    if (maxBtn) {
      maxBtn.classList.toggle("is-active", isMaxed);
      maxBtn.setAttribute("aria-pressed", isMaxed ? "true" : "false");
      maxBtn.setAttribute("title", maxTitle);
    }
  });
}

function handleInlineRuneLevelUpdate(
  packName,
  dropName,
  rawVal,
  toggleMax,
  sourceInputEl,
) {
  const drop = findDropInDatabaseByPack(packName, dropName);
  const key = getTargetRuneStorageKey(packName, dropName);
  const prev = (state.targetLevelByRune && state.targetLevelByRune[key]) || {};
  const knownMax =
    drop && typeof drop.maxLevel === "number" && drop.maxLevel > 0
      ? Math.floor(drop.maxLevel)
      : null;

  let nextCurr =
    prev.currLvl !== undefined && prev.currLvl !== null
      ? String(prev.currLvl)
      : "0";
  let nextMaxed = Boolean(prev.isMaxed);

  if (toggleMax) {
    const currentlyMaxed = drop
      ? isRuneMarkedMaxed(packName, drop)
      : Boolean(prev.isMaxed);
    nextMaxed = !currentlyMaxed;
    if (nextMaxed) {
      if (knownMax !== null) {
        nextCurr = String(knownMax);
      }
    } else {
      if (knownMax !== null) {
        const curNum = Math.floor(
          Number(parseBigGameNumber(nextCurr, 0).toNumber()),
        );
        if (Number.isFinite(curNum) && curNum >= knownMax) {
          nextCurr = "0";
        }
      }
    }
  } else {
    const cleaned = String(rawVal || "").trim();
    nextCurr = cleaned || "0";
    const parsedNum = Math.floor(
      Number(parseBigGameNumber(nextCurr, 0).toNumber()),
    );
    if (knownMax !== null && Number.isFinite(parsedNum)) {
      nextMaxed = parsedNum >= knownMax;
    } else {
      nextMaxed = false;
    }
  }

  state.targetLevelByRune[key] = {
    currLvl: nextCurr,
    targetLvl: prev.targetLvl !== undefined ? prev.targetLvl : "",
    currCopies: prev.currCopies !== undefined ? prev.currCopies : "0",
    targetCopies: prev.targetCopies !== undefined ? prev.targetCopies : "1",
    isMaxed: nextMaxed,
  };
  saveSettings();

  // Sync all matching inline controls across Rune Pool, Pinned Runes & Farm Guide
  syncInlineRuneLevelControls(packName, dropName, sourceInputEl);

  // Two-way sync with Target Level box if this rune is currently selected
  if (state.pack === packName && state.chanceCalcSubrune === dropName) {
    state.chanceCalcCurrentLevelValue = nextCurr;
    const currInp = document.getElementById("chanceCalcCurrentInput");
    if (currInp && state.chanceCalcMode === "level") {
      currInp.value = nextCurr;
    }
    updateChanceCalculator();
  }

  // Refresh Farm Guide (immediate when toggling MAX, debounced when typing)
  scheduleGuideRefreshFromInlineEdit(Boolean(toggleMax));
  updateMarkPackMaxButton();
}

function isCurrentPackFullyMaxed() {
  if (typeof RUNE_DATABASE === "undefined") return false;
  const packObj =
    RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
  if (!packObj || !Array.isArray(packObj.drops) || packObj.drops.length === 0)
    return false;
  return packObj.drops.every((d) => isRuneMarkedMaxed(state.pack, d));
}

function updateMarkPackMaxButton() {
  const btn = document.getElementById("btnMarkPackMax");
  if (!btn) return;
  const allMaxed = isCurrentPackFullyMaxed();
  btn.textContent = allMaxed ? "Unmark Pack Max" : "Mark Pack as Max";
  btn.classList.toggle("bg-emerald-500/20", allMaxed);
  btn.classList.toggle("text-emerald-300", allMaxed);
  btn.classList.toggle("border-emerald-500/45", allMaxed);
  btn.setAttribute("aria-pressed", allMaxed ? "true" : "false");
}

function toggleMarkCurrentPackMax() {
  if (typeof RUNE_DATABASE === "undefined") return;
  const packObj =
    RUNE_DATABASE[state.realm] && RUNE_DATABASE[state.realm].packs[state.pack];
  if (!packObj || !Array.isArray(packObj.drops) || packObj.drops.length === 0)
    return;

  const markAsMax = !isCurrentPackFullyMaxed();
  packObj.drops.forEach((drop) => {
    const key = getTargetRuneStorageKey(state.pack, drop.name);
    const prev =
      (state.targetLevelByRune && state.targetLevelByRune[key]) || {};
    const knownMax =
      typeof drop.maxLevel === "number" && drop.maxLevel > 0
        ? Math.floor(drop.maxLevel)
        : null;

    let nextCurr =
      prev.currLvl !== undefined && prev.currLvl !== null
        ? String(prev.currLvl)
        : "0";
    if (markAsMax) {
      if (knownMax !== null) nextCurr = String(knownMax);
    } else {
      if (knownMax !== null) {
        const curNum = Math.floor(
          Number(parseBigGameNumber(nextCurr, 0).toNumber()),
        );
        if (Number.isFinite(curNum) && curNum >= knownMax) {
          nextCurr = "0";
        }
      }
    }

    state.targetLevelByRune[key] = {
      currLvl: nextCurr,
      targetLvl: prev.targetLvl !== undefined ? prev.targetLvl : "",
      currCopies: prev.currCopies !== undefined ? prev.currCopies : "0",
      targetCopies: prev.targetCopies !== undefined ? prev.targetCopies : "1",
      isMaxed: markAsMax,
    };

    syncInlineRuneLevelControls(state.pack, drop.name, null);

    if (state.chanceCalcSubrune === drop.name) {
      state.chanceCalcCurrentLevelValue = nextCurr;
      const currInp = document.getElementById("chanceCalcCurrentInput");
      if (currInp && state.chanceCalcMode === "level") {
        currInp.value = nextCurr;
      }
    }
  });

  saveSettings();
  updateChanceCalculator();
  updateMarkPackMaxButton();
  if (state.runePoolPage === "guide") {
    renderFarmGuide();
  }
}

function getGuideEffectiveMaxLevel(drop) {
  if (drop && typeof drop.maxLevel === "number" && drop.maxLevel > 0) {
    return { maxLevel: Math.floor(drop.maxLevel), isKnown: true };
  }
  const rawCurrMax =
    drop && drop.currmax != null
      ? Number(drop.currmax)
      : drop && drop.currMax != null
        ? Number(drop.currMax)
        : NaN;
  if (Number.isFinite(rawCurrMax) && rawCurrMax > 0) {
    return { maxLevel: Math.floor(rawCurrMax), isKnown: false };
  }
  return { maxLevel: Infinity, isKnown: false };
}

function evaluateGuideRuneBase(
  realm,
  packName,
  packObj,
  drop,
  horizonSec,
  useCurrLvl,
) {
  const prof = getProfileStatsForPack(packName);
  const info = computeRuneChance(drop, prof.luck, packObj, prof.bulk);
  const etaSeconds = prof.runesPerSec.gt(0)
    ? info.expectedRolls.div(prof.runesPerSec)
    : new BigNumber(Infinity);
  const dropsPerSec =
    prof.bulk && prof.bulk.gt(0) && info.hitsPerRoll
      ? info.hitsPerRoll
          .times(info.copiesPerSuccess)
          .times(prof.runesPerSec)
          .div(prof.bulk)
      : info.expectedRolls.gt(0)
        ? prof.runesPerSec.div(info.expectedRolls).times(info.copiesPerSuccess)
        : new BigNumber(0);

  const currLvl = useCurrLvl
    ? getSavedCurrentLevelForRune(packName, drop.name)
    : 0;
  const maxInfo = getGuideEffectiveMaxLevel(drop);
  const maxLvl = maxInfo.maxLevel;

  const copiesAtCurr =
    currLvl > 0 ? getCopiesForRuneLevel(drop, currLvl) : new BigNumber(0);
  const copiesInWindow = dropsPerSec.times(horizonSec);
  const totalCopiesAfterWindow = copiesAtCurr.plus(copiesInWindow);
  const rawReachable = getRuneLevelFromCopies(drop, totalCopiesAfterWindow);
  const reachableLevel = isFinite(maxLvl)
    ? Math.min(rawReachable, maxLvl)
    : rawReachable;

  const copiesForMax = isFinite(maxLvl)
    ? getCopiesForRuneLevel(drop, maxLvl)
    : new BigNumber(Infinity);
  const remainingCopiesToMax = isFinite(maxLvl)
    ? BigNumber.max(0, copiesForMax.minus(copiesAtCurr))
    : new BigNumber(Infinity);
  const timeToMaxSec =
    dropsPerSec.gt(0) && remainingCopiesToMax.isFinite()
      ? remainingCopiesToMax.div(dropsPerSec)
      : new BigNumber(Infinity);

  const alreadyMaxedByLevel = isFinite(maxLvl) && currLvl >= maxLvl;
  const isInstantMax =
    isFinite(maxLvl) &&
    !alreadyMaxedByLevel &&
    timeToMaxSec.lt(GUIDE_MIN_MAX_SECONDS);
  const isMaxableInWindow =
    isFinite(maxLvl) &&
    reachableLevel >= maxLvl &&
    timeToMaxSec.lte(horizonSec);
  const isFarmable =
    reachableLevel > currLvl || (currLvl === 0 && reachableLevel >= 1);

  const pm = PACK_PRESTIGE_MAP[packName] || {
    p: 1,
    e: realm === "Events" ? 1 : 0,
  };

  return {
    realm,
    packName,
    drop,
    pinKey: makeRunePinKey(realm, packName, drop.name),
    prestige: pm.p,
    isEvent: Boolean(pm.e),
    etaSeconds,
    dropsPerSec,
    etaBadge: formatGuideEtaOrRate(etaSeconds, dropsPerSec),
    currLvl,
    reachableLevel,
    maxLvl,
    maxKnown: maxInfo.isKnown,
    timeToMaxSec,
    alreadyMaxedByLevel,
    isInstantMax,
    isMaxableInWindow,
    isFarmable,
    workerBoosts: null, // Populated live from Cloudflare Worker
  };
}

function setRunePoolPage(page) {
  const validPage = page === "guide" || page === "pinned" ? page : "pool";
  state.runePoolPage = validPage;
  const isPool = validPage === "pool";
  const isGuide = validPage === "guide";
  const isPinned = validPage === "pinned";

  const poolBtn = document.getElementById("runePoolTabBtn");
  const guideBtn = document.getElementById("farmGuideTabBtn");
  const pinnedBtn = document.getElementById("pinnedRunesTabBtn");
  const poolPanel = document.getElementById("runePoolTabPanel");
  const guidePanel = document.getElementById("farmGuideTabPanel");
  const pinnedPanel = document.getElementById("pinnedRunesTabPanel");
  const subtitle = document.getElementById("runePoolPackSubtitle");
  const poolNote = document.getElementById("runePoolHeaderNote");
  const rpsSummary = document.getElementById("farmGuideRpsSummary");

  if (poolBtn) {
    poolBtn.classList.toggle("rune-box-tab-active", isPool);
    poolBtn.setAttribute("aria-selected", String(isPool));
  }
  if (guideBtn) {
    guideBtn.classList.toggle("rune-box-tab-active", isGuide);
    guideBtn.setAttribute("aria-selected", String(isGuide));
  }
  if (pinnedBtn) {
    pinnedBtn.classList.toggle("rune-box-tab-active", isPinned);
    pinnedBtn.setAttribute("aria-selected", String(isPinned));
  }
  if (poolPanel) poolPanel.classList.toggle("hidden", !isPool);
  if (guidePanel) guidePanel.classList.toggle("hidden", !isGuide);
  if (pinnedPanel) pinnedPanel.classList.toggle("hidden", !isPinned);
  if (subtitle) subtitle.classList.toggle("hidden", !isPool);
  if (poolNote) poolNote.classList.toggle("hidden", !isPool);
  if (rpsSummary) rpsSummary.classList.toggle("hidden", !isGuide);

  if (isPinned) {
    renderPinnedRunes();
  } else if (isGuide) {
    renderFarmGuide();
  }
  saveSettings();
}

function jumpToRunePack(realm, packName) {
  if (
    typeof RUNE_DATABASE === "undefined" ||
    !RUNE_DATABASE[realm] ||
    !RUNE_DATABASE[realm].packs[packName]
  )
    return;
  syncCurrentInputsToRpsProfile();
  state.realm = realm;
  state.pack = packName;
  const realmSel = document.getElementById("realmSelect");
  const packSel = document.getElementById("runePackSelect");
  if (realmSel) realmSel.value = realm;
  populatePackDropdown();
  if (packSel) packSel.value = packName;
  applyRpsProfileForCurrentPack();
  setRunePoolPage("pool");
  resetSession();
}

function renderPinnedRunes() {
  const listEl = document.getElementById("pinnedRunesList");
  const headersEl = document.getElementById("pinnedRunesTableHeaders");
  const modeTextEl = document.getElementById("pinnedEtaModeBtnText");
  const countEl = document.getElementById("pinnedRunesCount");
  const badgeEl = document.getElementById("farmGuidePinBadge");
  const clearBtn = document.getElementById("clearPinnedRunesBtn");
  if (!listEl) return;

  if (
    Array.isArray(state.pinnedRunes) &&
    state.pinnedRunes.length > MAX_PINNED_RUNES
  ) {
    state.pinnedRunes = state.pinnedRunes.slice(0, MAX_PINNED_RUNES);
  }
  const keys = Array.isArray(state.pinnedRunes) ? state.pinnedRunes : [];
  const validItems = [];

  keys.forEach((pinKey) => {
    const parsed = parseRunePinKey(pinKey);
    if (!parsed) return;
    const packObj =
      RUNE_DATABASE[parsed.realm] &&
      RUNE_DATABASE[parsed.realm].packs[parsed.pack];
    if (!packObj) return;
    const drop = packObj.drops.find((d) => d.name === parsed.dropName);
    if (!drop) return;
    const prof = getProfileStatsForPack(parsed.pack);
    const info = computeRuneChance(drop, prof.luck, packObj, prof.bulk);
    const etaSeconds = prof.runesPerSec.gt(0)
      ? info.expectedRolls.div(prof.runesPerSec)
      : new BigNumber(Infinity);
    const dropsPerSec =
      prof.bulk && prof.bulk.gt(0) && info.hitsPerRoll
        ? info.hitsPerRoll
            .times(info.copiesPerSuccess)
            .times(prof.runesPerSec)
            .div(prof.bulk)
        : info.expectedRolls.gt(0)
          ? prof.runesPerSec
              .div(info.expectedRolls)
              .times(info.copiesPerSuccess)
          : new BigNumber(0);
    validItems.push({
      realm: parsed.realm,
      packName: parsed.pack,
      packObj,
      drop,
      prof,
      etaSeconds,
      dropsPerSec,
    });
  });

  validItems.sort((a, b) => {
    const cmpEta = a.etaSeconds.cmp(b.etaSeconds);
    if (cmpEta !== 0) return cmpEta;
    return b.dropsPerSec.cmp(a.dropsPerSec);
  });

  if (countEl) countEl.textContent = `${validItems.length}/${MAX_PINNED_RUNES}`;
  if (badgeEl) {
    badgeEl.textContent = String(validItems.length);
    badgeEl.classList.toggle("hidden", validItems.length === 0);
  }
  if (clearBtn) clearBtn.classList.toggle("hidden", validItems.length === 0);

  const isLuckMode = state.etaMode === "luck";
  if (headersEl) {
    headersEl.classList.toggle("hidden", validItems.length === 0);
    headersEl.style.gridTemplateColumns = isLuckMode
      ? "76px minmax(0, 1.35fr) minmax(0, 0.95fr) minmax(0, 2.2fr) minmax(0, 0.85fr)"
      : "76px minmax(0, 1.55fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.95fr)";
  }
  if (modeTextEl) {
    modeTextEl.textContent = isLuckMode ? "Luck" : "Math";
  }

  if (validItems.length === 0) {
    listEl.innerHTML = `<div class="px-3 py-2.5 text-[11px] text-[#6b7280] text-center">No pinned runes yet (max ${MAX_PINNED_RUNES}). Hover any rune in Rune Pool or Farm Guide and click the pin icon to track it here.</div>`;
    return;
  }

  listEl.innerHTML = validItems
    .map((item) =>
      renderRuneRow(
        item.drop,
        item.prof.luck,
        item.prof.runesPerSec,
        item.packObj,
        item.prof.bulk,
        { realm: item.realm, packName: item.packName, showPackBadge: false },
      ),
    )
    .join("");
}

function renderGuideStatPills() {
  const coreEl = document.getElementById("guideCoreStatPills");
  const eventEl = document.getElementById("guideEventStatPills");
  const clearStatsBtn = document.getElementById("guideClearStatsBtn");
  const toggleEvBtn = document.getElementById("guideToggleEventStatsBtn");
  if (!coreEl || !eventEl) return;

  const selected = Array.isArray(state.guideStats) ? state.guideStats : [];
  const makePill = (s) => {
    const active = selected.includes(s.key);
    const iconSrc =
      s.icon && GUIDE_STAT_ICONS[s.icon] ? GUIDE_STAT_ICONS[s.icon] : "";
    const iconImg = iconSrc
      ? `<img src="${iconSrc}" alt="" class="guide-stat-icon" />`
      : "";
    const gradStyle = getGuideStatGradientStyle(s.key);
    return `<button type="button" class="guide-stat-pill${active ? " is-selected" : ""}" data-guide-stat="${s.key}" aria-pressed="${active ? "true" : "false"}">${iconImg}<span class="guide-stat-grad-text" style="${gradStyle}">${s.label}</span></button>`;
  };

  coreEl.innerHTML = GUIDE_CORE_STATS.map(makePill).join("");
  eventEl.innerHTML = GUIDE_EVENT_STATS.map(makePill).join("");

  const hasEventSelected = selected.some((k) =>
    GUIDE_EVENT_STATS.some((e) => e.key === k),
  );
  const showEv = Boolean(state.guideShowEventStats || hasEventSelected);
  eventEl.classList.toggle("hidden", !showEv);
  if (toggleEvBtn) {
    toggleEvBtn.textContent = showEv ? "− Event Stats" : "+ Event Stats";
  }
  if (clearStatsBtn) {
    clearStatsBtn.classList.toggle("hidden", selected.length === 0);
  }
}

function isWorkerStatMaxedAtLevel(row, lvl, maxLvl, maxKnown) {
  if (Boolean(row && row.capped)) return true;
  const rawCap = Number(
    row && (row.capLevel ?? row.maxAtLevel ?? row.statMaxLevel),
  );
  if (Number.isFinite(rawCap) && rawCap >= 1 && lvl >= Math.floor(rawCap))
    return true;
  if (maxKnown && isFinite(maxLvl) && lvl >= maxLvl) return true;
  return false;
}

function renderGuideRowsHtml(
  pageItems,
  startIdx,
  horizonLabel,
  selectedNorms,
  useCurrLvl,
) {
  return pageItems
    .map((ev, i) => {
      const rank = startIdx + i + 1;
      const rankBadge = `<span class="w-6 text-center font-mono text-[11px] font-bold ${rank <= 3 ? "text-amber-400" : "text-[#6b7280]"} shrink-0">#${rank}</span>`;

      let statusPill = "";
      if (ev.isMaxableInWindow) {
        const tMax = ev.timeToMaxSec.lt(0.5)
          ? "Instant"
          : formatEta(ev.timeToMaxSec);
        statusPill = `<span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 whitespace-nowrap" title="Maxes in ${tMax}${useCurrLvl && ev.currLvl > 0 ? ` from Lv. ${ev.currLvl}` : ""}">Maxes in ${tMax}</span>`;
      } else if (ev.isFarmable) {
        const maxStr = isFinite(ev.maxLvl)
          ? formatGameNumber(ev.maxLvl, 0)
          : "???";
        const fromNote =
          useCurrLvl && ev.currLvl > 0 ? ` (from Lv. ${ev.currLvl})` : "";
        statusPill = `<span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35 whitespace-nowrap" title="Estimated Lv. ${ev.reachableLevel} in ${horizonLabel}${fromNote}">Lv. ${formatGameNumber(ev.reachableLevel, 0)}/${maxStr} in ${horizonLabel}</span>`;
      } else {
        statusPill = `<span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-500/10 text-red-300/90 border border-red-500/30 whitespace-nowrap" title="Less than 1 expected copy in ${horizonLabel} at current RPS">Too rare for RPS</span>`;
      }

      // Render live Worker-fetched stat badges (colored by official stat gradient)
      let boostHtml = "";
      if (Array.isArray(ev.workerBoosts) && ev.workerBoosts.length > 0) {
        const matchingRows =
          selectedNorms.length > 0
            ? ev.workerBoosts.filter((r) =>
                selectedNorms.includes(normalizeLookupKey(r.cur)),
              )
            : ev.workerBoosts;
        const rowsToShow = (
          matchingRows.length > 0 ? matchingRows : ev.workerBoosts
        ).slice(0, 4);
        boostHtml = rowsToShow
          .map((r) => {
            const norm = normalizeLookupKey(r.cur);
            const statDef = GUIDE_STAT_BY_NORM[norm];
            const label = statDef
              ? statDef.label
              : formatRuneCurrencyLabel(r.cur);
            const gradStyle = getGuideStatGradientStyle(r.cur);
            const iconSrc =
              statDef && statDef.icon && GUIDE_STAT_ICONS[statDef.icon]
                ? GUIDE_STAT_ICONS[statDef.icon]
                : "";
            const iconImg = iconSrc
              ? `<img src="${iconSrc}" alt="" class="w-2.5 h-2.5 object-contain shrink-0" />`
              : "";
            const valText = r.text ? `${escapeHtmlText(r.text)} ` : "";
            return `<span class="inline-flex items-center gap-0.5 text-[9px] leading-tight font-mono px-1 py-[1px] rounded bg-[#101114] border border-[#282b33] whitespace-nowrap shrink-0">${iconImg}<span class="guide-stat-grad-text" style="${gradStyle}">${valText}${escapeHtmlText(label)}</span></span>`;
          })
          .join("");
      } else if (ev.workerBoosts === null && isRuneStatsApiConfigured()) {
        boostHtml = `<span class="text-[10px] text-[#6b7280] font-mono whitespace-nowrap">Loading stats…</span>`;
      } else {
        boostHtml = `<span class="text-[10px] text-[#6b7280] font-mono whitespace-nowrap">Click pack to view stats</span>`;
      }

      const prestTag = ev.isEvent ? "Event" : `P${ev.prestige}`;
      const currLvlTag =
        useCurrLvl && ev.currLvl > 0
          ? `<span class="text-[9.5px] leading-tight font-mono px-1.5 py-[1px] rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 whitespace-nowrap shrink-0">Lv. ${formatGameNumber(ev.currLvl, 0)}</span>`
          : "";

      return `
        <div class="farm-guide-row${!ev.isFarmable ? " is-unreachable" : ""} flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2">
          <div class="flex-1 flex items-start sm:items-center gap-1.5 min-w-0">
            ${rankBadge}
            ${renderPinButtonHtml(ev.pinKey)}
            ${renderRuneLevelControlHtml(ev.packName, ev.drop)}
            <div class="flex-1 min-w-0 flex flex-col gap-0.5">
              <div class="flex flex-nowrap items-center gap-1.5 min-w-0">
                <span class="font-bold text-sm truncate" style="${getRuneColorStyle(ev.drop)}">${escapeHtmlText(ev.drop.name)}</span>
                <button type="button" class="guide-pack-jump text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#101114] text-[#9ca3af] border border-[#282b33] whitespace-nowrap shrink-0" data-jump-realm="${escapeHtmlAttr(ev.realm)}" data-jump-pack="${escapeHtmlAttr(ev.packName)}" title="Open ${escapeHtmlAttr(ev.packName)} in Rune Pool">${escapeHtmlText(ev.packName)} · ${prestTag}</button>
                ${currLvlTag}
              </div>
              <div class="flex flex-nowrap items-center gap-1 overflow-x-auto" style="scrollbar-width: none;">${boostHtml}</div>
            </div>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-7 sm:pl-0">
            ${statusPill}
            <span class="font-mono text-xs font-semibold tabular-nums min-w-[62px] text-right ${ev.etaBadge.colorClass}" title="${escapeHtmlAttr(ev.etaBadge.title)}">${ev.etaBadge.text}</span>
          </div>
        </div>`;
    })
    .join("");
}

async function renderFarmGuide() {
  renderGuideStatPills();
  const listEl = document.getElementById("farmGuideList");
  const scopeEl = document.getElementById("guideScopeLabel");
  const orderEl = document.getElementById("farmGuideOrderLabel");
  const countEl = document.getElementById("farmGuideResultCount");
  const rpsSummaryEl = document.getElementById("farmGuideRpsSummary");
  const clearPrestBtn = document.getElementById("guidePrestigeClearBtn");
  const pagEl = document.getElementById("farmGuidePagination");
  const pageInfoEl = document.getElementById("farmGuidePageInfo");
  const prevBtn = document.getElementById("farmGuidePrevBtn");
  const nextBtn = document.getElementById("farmGuideNextBtn");
  const useCurrCb = document.getElementById("guideUseCurrentLevelCheckbox");
  if (!listEl || typeof RUNE_DATABASE === "undefined") return;

  // Skip heavy Worker fetching while user is on Rune Pool tab
  if (state.runePoolPage !== "guide") return;

  syncCurrentInputsToRpsProfile();
  const reqId = ++guideActiveRequestId;

  const useCurrLvl = Boolean(state.guideUseCurrentLevel);
  if (useCurrCb) useCurrCb.checked = useCurrLvl;

  const rawPrest = String(state.guidePrestige || "").trim();
  const hasPrestige = rawPrest !== "" && Number.isFinite(Number(rawPrest));
  const prestigeVal = hasPrestige
    ? Math.max(0, Math.min(31, Math.floor(Number(rawPrest))))
    : null;
  if (clearPrestBtn) clearPrestBtn.classList.toggle("hidden", !hasPrestige);

  const selectedStats = Array.isArray(state.guideStats) ? state.guideStats : [];
  const selectedNorms = selectedStats.map((k) => normalizeLookupKey(k));
  const hasEventStatSelected = selectedStats.some(
    (k) => GUIDE_STAT_BY_KEY[k] && GUIDE_STAT_BY_KEY[k].isEvent,
  );
  const hasPrismStatSelected = selectedStats.some(
    (k) => GUIDE_STAT_BY_KEY[k] && GUIDE_STAT_BY_KEY[k].rpsCat === "Prism RPS",
  );
  const horizonSec = [60, 600, 3600].includes(Number(state.guideHorizonSec))
    ? Number(state.guideHorizonSec)
    : 600;
  const horizonLabel =
    horizonSec === 60 ? "1m" : horizonSec === 3600 ? "1h" : "10m";

  document.querySelectorAll(".guide-horizon-btn").forEach((btn) => {
    btn.classList.toggle(
      "guide-horizon-active",
      Number(btn.dataset.horizon) === horizonSec,
    );
  });

  if (rpsSummaryEl) {
    let summaryCat = "Normal RPS";
    if (hasEventStatSelected) {
      const firstEv = selectedStats.find(
        (k) => GUIDE_STAT_BY_KEY[k] && GUIDE_STAT_BY_KEY[k].rpsCat,
      );
      summaryCat =
        (firstEv && GUIDE_STAT_BY_KEY[firstEv].rpsCat) || "Normal RPS";
    } else if (hasPrismStatSelected) {
      summaryCat = "Prism RPS";
    }
    const p = state.rpsProfiles[summaryCat] || {
      bulk: "1",
      luck: "1",
      speed: "0.05",
    };
    const bulkBN = BigNumber.max(1, parseBigGameNumber(p.bulk, 1));
    const spd = Math.max(MIN_SPEED_SECONDS, parseFloat(p.speed) || 0.05);
    const rpsBN = bulkBN.div(spd);
    rpsSummaryEl.textContent = `${summaryCat}: ${formatGameNumber(rpsBN)}/s · Luck ${p.luck || "1"}x`;
  }

  // Build candidate pack list (only pack prestige numbers are local; stats come from Cloudflare Worker)
  const candidatePacks = [];
  for (const [realm, rdata] of Object.entries(RUNE_DATABASE)) {
    for (const [packName, packObj] of Object.entries(rdata.packs || {})) {
      const pm = PACK_PRESTIGE_MAP[packName] || {
        p: 1,
        e: realm === "Events" ? 1 : 0,
      };
      if (pm.e) {
        if (hasEventStatSelected) {
          candidatePacks.push({ realm, packName, packObj });
        }
        continue;
      }
      if (hasPrestige) {
        if (pm.p <= prestigeVal) {
          candidatePacks.push({ realm, packName, packObj });
        }
      } else {
        candidatePacks.push({ realm, packName, packObj });
      }
    }
  }

  // Local RPS pass: compute ETA, hide <3s maxable & already-maxed-by-level runes, sort by easiest to get
  let candidates = [];
  let hiddenFastCount = 0;
  let hiddenMaxedCount = 0;
  candidatePacks.forEach(({ realm, packName, packObj }) => {
    (packObj.drops || []).forEach((drop) => {
      if (isRuneMarkedMaxed(packName, drop)) {
        hiddenMaxedCount += 1;
        return;
      }
      const ev = evaluateGuideRuneBase(
        realm,
        packName,
        packObj,
        drop,
        horizonSec,
        useCurrLvl,
      );
      if (ev.alreadyMaxedByLevel) {
        hiddenMaxedCount += 1;
        return;
      }
      if (ev.isInstantMax) {
        hiddenFastCount += 1;
        return;
      }
      candidates.push(ev);
    });
  });

  candidates.sort((a, b) => {
    const cmpEta = a.etaSeconds.cmp(b.etaSeconds);
    if (cmpEta !== 0) return cmpEta;
    const cmpDps = b.dropsPerSec.cmp(a.dropsPerSec);
    if (cmpDps !== 0) return cmpDps;
    return b.prestige - a.prestige;
  });

  const updateHeaders = (totalCount, statusNote) => {
    const hiddenParts = [`hiding ${hiddenFastCount} maxed &lt;3s`];
    if (hiddenMaxedCount > 0)
      hiddenParts.push(`${hiddenMaxedCount} already maxed`);
    const scopeText = hasPrestige
      ? `Prestige ≤ ${prestigeVal} (${candidatePacks.length} packs)${hasEventStatSelected ? " + Events" : ""} · ${hiddenParts.join(" · ")}`
      : `All Non-Event (${candidatePacks.length} packs)${hasEventStatSelected ? " + Events" : ""} · ${hiddenParts.join(" · ")}`;
    if (scopeEl) scopeEl.innerHTML = scopeText;
    if (orderEl) {
      orderEl.textContent =
        statusNote || `Sorted by Easiest to Get (Smart RPS · ${horizonLabel})`;
    }
    if (countEl)
      countEl.textContent = `${totalCount} rune${totalCount === 1 ? "" : "s"}`;
  };

  const paintPage = (list, statusNote) => {
    updateHeaders(list.length, statusNote);
    if (list.length === 0) {
      listEl.innerHTML = `<div class="px-3 py-6 text-xs text-[#6b7280] text-center">No matching unmaxed runes found for this filter.</div>`;
      if (pagEl) pagEl.classList.add("hidden");
      return;
    }
    const totalPages = Math.max(1, Math.ceil(list.length / GUIDE_PAGE_SIZE));
    if (guideCurrentPage > totalPages) guideCurrentPage = totalPages;
    if (guideCurrentPage < 1) guideCurrentPage = 1;
    const startIdx = (guideCurrentPage - 1) * GUIDE_PAGE_SIZE;
    const pageItems = list.slice(startIdx, startIdx + GUIDE_PAGE_SIZE);
    if (pagEl) {
      pagEl.classList.toggle("hidden", totalPages <= 1);
      if (pageInfoEl)
        pageInfoEl.textContent = `Page ${guideCurrentPage} / ${totalPages}`;
      if (prevBtn) prevBtn.disabled = guideCurrentPage <= 1;
      if (nextBtn) nextBtn.disabled = guideCurrentPage >= totalPages;
    }
    listEl.innerHTML = renderGuideRowsHtml(
      pageItems,
      startIdx,
      horizonLabel,
      selectedNorms,
      useCurrLvl,
    );
  };

  // Helper to fetch one rune's stats from Cloudflare Worker at the appropriate level
  const hydrateOne = async (ev) => {
    const queryLvl =
      useCurrLvl && ev.currLvl > 0
        ? ev.currLvl
        : Math.max(1, ev.reachableLevel);
    const res = await fetchCalculatedRuneStats(
      ev.packName,
      ev.drop.name,
      queryLvl,
    );
    const boosts = Array.isArray(res && res.boosts) ? res.boosts : [];
    ev.workerBoosts = boosts;
    guideWorkerStatKeysCache.set(
      `${ev.packName}::${ev.drop.name}`,
      boosts.map((b) => normalizeLookupKey(b.cur)),
    );
    // Check if selected stat(s) (or all stats) are already maxed at currLvl
    if (useCurrLvl && ev.currLvl > 0 && boosts.length > 0) {
      const relevant =
        selectedNorms.length > 0
          ? boosts.filter((b) =>
              selectedNorms.includes(normalizeLookupKey(b.cur)),
            )
          : boosts;
      if (
        relevant.length > 0 &&
        relevant.every((b) =>
          isWorkerStatMaxedAtLevel(b, ev.currLvl, ev.maxLvl, ev.maxKnown),
        )
      ) {
        ev.alreadyMaxedStat = true;
      }
    }
    // Also check if selected stat caps in < 3s (when capLevel is returned by Worker)
    if (selectedNorms.length > 0 && boosts.length > 0) {
      const relevant = boosts.filter((b) =>
        selectedNorms.includes(normalizeLookupKey(b.cur)),
      );
      if (relevant.length === 0) {
        ev.noMatchingStat = true;
      } else {
        const caps = relevant
          .map((b) => Number(b.capLevel ?? b.maxAtLevel ?? b.statMaxLevel))
          .filter((n) => Number.isFinite(n) && n >= 1);
        if (caps.length === relevant.length) {
          const maxStatCap = Math.max(...caps);
          if (useCurrLvl && ev.currLvl >= maxStatCap) {
            ev.alreadyMaxedStat = true;
          } else {
            const copiesAtCurr =
              useCurrLvl && ev.currLvl > 0
                ? getCopiesForRuneLevel(ev.drop, ev.currLvl)
                : new BigNumber(0);
            const rem = BigNumber.max(
              0,
              getCopiesForRuneLevel(ev.drop, maxStatCap).minus(copiesAtCurr),
            );
            const tStatMax = ev.dropsPerSec.gt(0)
              ? rem.div(ev.dropsPerSec)
              : new BigNumber(Infinity);
            if (tStatMax.lt(GUIDE_MIN_MAX_SECONDS)) {
              ev.instantMaxStat = true;
            }
          }
        }
      }
    }
  };

  // CASE 1: No stats selected -> paint immediately, then hydrate visible 9 runes via Worker
  if (selectedNorms.length === 0) {
    paintPage(candidates);
    if (!isRuneStatsApiConfigured() || candidates.length === 0) return;

    const totalPages = Math.max(
      1,
      Math.ceil(candidates.length / GUIDE_PAGE_SIZE),
    );
    const page = Math.max(1, Math.min(guideCurrentPage, totalPages));
    const startIdx = (page - 1) * GUIDE_PAGE_SIZE;
    const pageSlice = candidates.slice(startIdx, startIdx + GUIDE_PAGE_SIZE);

    let rateLimited = false;
    for (let i = 0; i < pageSlice.length; i += 3) {
      if (reqId !== guideActiveRequestId) return;
      const chunk = pageSlice.slice(i, i + 3);
      await Promise.all(
        chunk.map(async (ev) => {
          try {
            await hydrateOne(ev);
          } catch (err) {
            if (
              String(err && err.message).includes("429") ||
              String(err && err.message).includes("Too many")
            ) {
              rateLimited = true;
            }
            ev.workerBoosts = [];
          }
        }),
      );
      if (rateLimited) break;
    }
    if (reqId !== guideActiveRequestId) return;
    if (useCurrLvl) {
      const before = candidates.length;
      candidates = candidates.filter((ev) => !ev.alreadyMaxedStat);
      hiddenMaxedCount += before - candidates.length;
    }
    paintPage(
      candidates,
      rateLimited ? "Rate limit reached — some stats skipped" : null,
    );
    return;
  }

  // CASE 2: Stat(s) selected -> filter live via Cloudflare Worker (using session cache first!)
  if (!isRuneStatsApiConfigured()) {
    listEl.innerHTML = `<div class="px-3 py-6 text-xs text-[#6b7280] text-center">Rune Stats API is not configured.</div>`;
    if (pagEl) pagEl.classList.add("hidden");
    return;
  }

  const matched = [];
  const needCount = guideCurrentPage * GUIDE_PAGE_SIZE;
  let checked = 0;
  let rateLimited = false;

  updateHeaders(0, `Fetching stats from Cloudflare… (0/${candidates.length})`);
  listEl.innerHTML = `<div class="px-3 py-6 text-xs text-[#9ca3af] text-center font-mono">Checking rune stats via Cloudflare Worker…</div>`;
  if (pagEl) pagEl.classList.add("hidden");

  for (let i = 0; i < candidates.length; i += 4) {
    if (reqId !== guideActiveRequestId) return;
    // Fast-skip runes already known in session cache not to have any selected stat
    const batch = [];
    for (let j = i; j < Math.min(i + 4, candidates.length); j++) {
      const ev = candidates[j];
      const knownKeys = guideWorkerStatKeysCache.get(
        `${ev.packName}::${ev.drop.name}`,
      );
      if (knownKeys && !selectedNorms.some((n) => knownKeys.includes(n))) {
        checked += 1;
        continue;
      }
      batch.push(ev);
    }

    if (batch.length > 0) {
      await Promise.all(
        batch.map(async (ev) => {
          try {
            await hydrateOne(ev);
          } catch (err) {
            if (
              String(err && err.message).includes("429") ||
              String(err && err.message).includes("Too many")
            ) {
              rateLimited = true;
            }
            ev.noMatchingStat = true;
          }
        }),
      );
      checked += batch.length;
      batch.forEach((ev) => {
        if (ev.alreadyMaxedStat) {
          hiddenMaxedCount += 1;
        } else if (ev.instantMaxStat) {
          hiddenFastCount += 1;
        } else if (!ev.noMatchingStat) {
          matched.push(ev);
        }
      });
    }

    if (reqId !== guideActiveRequestId) return;
    if (matched.length > 0) {
      paintPage(
        matched,
        rateLimited
          ? `Rate limit reached — showing ${matched.length} loaded`
          : `Sorted by Easiest to Get (checking ${checked}/${candidates.length}…)`,
      );
    } else {
      updateHeaders(
        0,
        `Fetching stats from Cloudflare… (${checked}/${candidates.length})`,
      );
    }
    if (rateLimited) break;
    // Once we have enough for current page + 1 extra page of preview, keep gentle pacing
    if (batch.length > 0 && matched.length < needCount + GUIDE_PAGE_SIZE) {
      await new Promise((r) => setTimeout(r, 40));
    } else if (matched.length >= needCount + GUIDE_PAGE_SIZE * 2) {
      break;
    }
  }

  if (reqId !== guideActiveRequestId) return;
  paintPage(
    matched,
    rateLimited
      ? `Rate limit reached — showing ${matched.length} loaded`
      : `Sorted by Easiest to Get (Smart RPS · ${horizonLabel})`,
  );
}

function initFarmGuideControls() {
  const poolBtn = document.getElementById("runePoolTabBtn");
  const guideBtn = document.getElementById("farmGuideTabBtn");
  const pinnedBtn = document.getElementById("pinnedRunesTabBtn");
  if (poolBtn) poolBtn.addEventListener("click", () => setRunePoolPage("pool"));
  if (guideBtn)
    guideBtn.addEventListener("click", () => setRunePoolPage("guide"));
  if (pinnedBtn)
    pinnedBtn.addEventListener("click", () => setRunePoolPage("pinned"));

  const prestInput = document.getElementById("guidePrestigeInput");
  if (prestInput) {
    prestInput.value = state.guidePrestige || "";
    prestInput.addEventListener("input", () => {
      state.guidePrestige = prestInput.value.trim();
      guideCurrentPage = 1;
      renderFarmGuide();
      saveSettings();
    });
  }

  const prestClearBtn = document.getElementById("guidePrestigeClearBtn");
  if (prestClearBtn) {
    prestClearBtn.addEventListener("click", () => {
      state.guidePrestige = "";
      if (prestInput) prestInput.value = "";
      guideCurrentPage = 1;
      renderFarmGuide();
      saveSettings();
    });
  }

  const useCurrCb = document.getElementById("guideUseCurrentLevelCheckbox");
  if (useCurrCb) {
    useCurrCb.checked = Boolean(state.guideUseCurrentLevel);
    useCurrCb.addEventListener("change", () => {
      state.guideUseCurrentLevel = Boolean(useCurrCb.checked);
      guideCurrentPage = 1;
      renderFarmGuide();
      saveSettings();
    });
  }

  const horizonGroup = document.getElementById("guideHorizonGroup");
  if (horizonGroup) {
    horizonGroup.addEventListener("click", (e) => {
      const btn = e.target.closest(".guide-horizon-btn[data-horizon]");
      if (!btn) return;
      const sec = Number(btn.dataset.horizon);
      if ([60, 600, 3600].includes(sec)) {
        state.guideHorizonSec = sec;
        guideCurrentPage = 1;
        renderFarmGuide();
        saveSettings();
      }
    });
  }

  const toggleEvBtn = document.getElementById("guideToggleEventStatsBtn");
  if (toggleEvBtn) {
    toggleEvBtn.addEventListener("click", () => {
      state.guideShowEventStats = !state.guideShowEventStats;
      renderGuideStatPills();
      saveSettings();
    });
  }

  const clearStatsBtn = document.getElementById("guideClearStatsBtn");
  if (clearStatsBtn) {
    clearStatsBtn.addEventListener("click", () => {
      state.guideStats = [];
      guideCurrentPage = 1;
      renderFarmGuide();
      saveSettings();
    });
  }

  const clearPinnedBtn = document.getElementById("clearPinnedRunesBtn");
  if (clearPinnedBtn) {
    clearPinnedBtn.addEventListener("click", () => {
      state.pinnedRunes = [];
      renderAll();
    });
  }

  const pinnedEtaBtn = document.getElementById("pinnedEtaModeToggleBtn");
  if (pinnedEtaBtn) {
    pinnedEtaBtn.addEventListener("click", () => {
      state.etaMode = state.etaMode === "math" ? "luck" : "math";
      renderAll();
    });
  }

  const prevBtn = document.getElementById("farmGuidePrevBtn");
  const nextBtn = document.getElementById("farmGuideNextBtn");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (guideCurrentPage > 1) {
        guideCurrentPage -= 1;
        renderFarmGuide();
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      guideCurrentPage += 1;
      renderFarmGuide();
    });
  }

  ["guideCoreStatPills", "guideEventStatPills"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      const btn = e.target.closest(".guide-stat-pill[data-guide-stat]");
      if (!btn) return;
      const statKey = btn.dataset.guideStat;
      if (!Array.isArray(state.guideStats)) state.guideStats = [];
      const idx = state.guideStats.indexOf(statKey);
      if (idx >= 0) state.guideStats.splice(idx, 1);
      else state.guideStats.push(statKey);
      guideCurrentPage = 1;
      renderFarmGuide();
      saveSettings();
    });
  });

  ["combinedRunesList", "pinnedRunesList", "farmGuideList"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      const pinBtn = e.target.closest(".rune-pin-btn[data-pin-key]");
      if (pinBtn) {
        e.stopPropagation();
        toggleRunePin(pinBtn.dataset.pinKey);
        return;
      }
      const maxBtn = e.target.closest(".rune-lvl-max-btn");
      if (maxBtn) {
        e.stopPropagation();
        const ctrl = maxBtn.closest(".rune-lvl-ctrl[data-lvl-pack]");
        if (ctrl) {
          handleInlineRuneLevelUpdate(
            ctrl.getAttribute("data-lvl-pack"),
            ctrl.getAttribute("data-lvl-drop"),
            "",
            true,
            null,
          );
        }
        return;
      }
      if (e.target.closest(".rune-lvl-ctrl")) {
        e.stopPropagation();
        return;
      }
      const jumpBtn = e.target.closest(".guide-pack-jump[data-jump-pack]");
      if (jumpBtn) {
        e.stopPropagation();
        jumpToRunePack(jumpBtn.dataset.jumpRealm, jumpBtn.dataset.jumpPack);
      }
    });
    el.addEventListener("input", (e) => {
      const inp = e.target.closest(".rune-lvl-input");
      if (!inp) return;
      const ctrl = inp.closest(".rune-lvl-ctrl[data-lvl-pack]");
      if (!ctrl) return;
      handleInlineRuneLevelUpdate(
        ctrl.getAttribute("data-lvl-pack"),
        ctrl.getAttribute("data-lvl-drop"),
        inp.value,
        false,
        inp,
      );
    });
  });

  const markPackMaxBtn = document.getElementById("btnMarkPackMax");
  if (markPackMaxBtn) {
    markPackMaxBtn.addEventListener("click", toggleMarkCurrentPackMax);
  }
  updateMarkPackMaxButton();
  setRunePoolPage(state.runePoolPage || "pool");

  // Header Scientific Notation (1e100+) vs Abbreviations toggle (Rune Mode)
  const btnNotationAbbr = document.getElementById("btnNotationAbbr");
  const btnNotationSci = document.getElementById("btnNotationSci");
  function syncNotationToggleUI() {
    const isSci = Boolean(window.__runeSciNotation);
    const activeCls =
      "px-2 py-1 rounded text-[11px] font-medium text-center transition btn-primary";
    const idleCls =
      "px-2 py-1 rounded text-[11px] font-medium text-center transition text-[#9ca3af] hover:text-white";
    if (btnNotationAbbr) {
      btnNotationAbbr.className = isSci ? idleCls : activeCls;
      btnNotationAbbr.setAttribute("aria-pressed", String(!isSci));
    }
    if (btnNotationSci) {
      btnNotationSci.className = isSci ? activeCls : idleCls;
      btnNotationSci.setAttribute("aria-pressed", String(isSci));
    }
  }
  function setRuneScientificNotation(enabled) {
    window.__runeSciNotation = Boolean(enabled);
    try {
      localStorage.setItem(
        "ni_rune_sci_notation",
        window.__runeSciNotation ? "1" : "0",
      );
    } catch (e) {}
    syncNotationToggleUI();
    if (typeof updateAll === "function") updateAll();
    else {
      if (typeof renderTable === "function") renderTable();
      if (typeof updateChanceCalculator === "function")
        updateChanceCalculator();
      if (typeof renderPinnedRunes === "function") renderPinnedRunes();
      if (typeof updateSacrificeCalculator === "function")
        updateSacrificeCalculator();
      if (typeof renderFarmGuide === "function") renderFarmGuide();
    }
  }
  if (btnNotationAbbr) {
    btnNotationAbbr.addEventListener("click", () =>
      setRuneScientificNotation(false),
    );
  }
  if (btnNotationSci) {
    btnNotationSci.addEventListener("click", () =>
      setRuneScientificNotation(true),
    );
  }
  syncNotationToggleUI();
}
