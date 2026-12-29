/**
 * ============================================================================
 * INFINITY QUEST — SHARED CROSS-STAGE STATE & CONTINUOUS 3-LEVEL HANDOFF
 * ============================================================================
 * Continuous Level Flow:
 *   Level 1 (index.html)  -> The First Conquer (Loki -> Space Stone + Aether Bonus)
 *   Level 2 (level2.html) -> Vormir (Red Skull & Gamora -> Soul Stone)
 *   Level 3 (level3.html) -> Titan (Doctor Strange -> Time Stone, checks Reality Stone)
 */
(function (global) {
  const STORAGE_KEY = 'infinity_quest_state_v1';

  const DEFAULT_STATE = {
    currentStage: 1,
    completedStages: [],
    stones: {
      power: true,    // Start equipped
      space: false,   // Level 1 (Loki)
      reality: false, // Level 1 Bonus (Aether) — required on Level 3 (Titan)
      soul: false,    // Level 2 (Vormir — Gamora sacrifice)
      time: false,    // Level 3 (Titan — Doctor Strange)
      mind: false     // Level 4 (Wakanda — Vision)
    },
    stage1: {
      lokiDefeated: false,
      aetherAnswered: false,
      aetherCorrect: false,
      realityRollbackClue: 'Not the ruler of Sakaar\'s arena — the hoarder of Knowhere.'
    },
    stage2: {
      vormirCompleted: false,
      usedRealityBubbles: false
    },
    stage3: {
      strangeDefeated: false,
      usedRollback: false,
      qteSurvived: false
    },
    updatedAt: null
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function parseBoolParam(params, key, fallback) {
    if (!params.has(key)) return fallback;
    const v = params.get(key).toLowerCase();
    return v === '1' || v === 'true' || v === 'yes';
  }

  function loadState() {
    const base = clone(DEFAULT_STATE);
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.assign(base, parsed);
          base.stones = Object.assign(clone(DEFAULT_STATE.stones), parsed.stones || {});
          base.stage1 = Object.assign(clone(DEFAULT_STATE.stage1), parsed.stage1 || {});
          base.stage2 = Object.assign(clone(DEFAULT_STATE.stage2), parsed.stage2 || {});
          base.stage3 = Object.assign(clone(DEFAULT_STATE.stage3), parsed.stage3 || {});
        }
      }
    } catch (_) {}

    try {
      const params = new URLSearchParams(global.location.search);
      base.stones.power = parseBoolParam(params, 'power', base.stones.power);
      base.stones.space = parseBoolParam(params, 'space', base.stones.space);
      base.stones.reality = parseBoolParam(params, 'reality', base.stones.reality);
      base.stones.soul = parseBoolParam(params, 'soul', base.stones.soul);
      base.stones.time = parseBoolParam(params, 'time', base.stones.time);
      base.stones.mind = parseBoolParam(params, 'mind', base.stones.mind);
    } catch (_) {}

    return base;
  }

  function saveState(nextState) {
    const merged = clone(DEFAULT_STATE);
    Object.assign(merged, nextState);
    merged.stones = Object.assign(clone(DEFAULT_STATE.stones), nextState.stones || {});
    merged.stage1 = Object.assign(clone(DEFAULT_STATE.stage1), nextState.stage1 || {});
    merged.stage2 = Object.assign(clone(DEFAULT_STATE.stage2), nextState.stage2 || {});
    merged.stage3 = Object.assign(clone(DEFAULT_STATE.stage3), nextState.stage3 || {});
    merged.updatedAt = new Date().toISOString();

    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (_) {}
    return merged;
  }

  function buildStoneQuery(fromStage, nextStage, stones) {
    const s = stones || {};
    const params = new URLSearchParams({
      from: `stage${fromStage}`,
      nextStage: String(nextStage),
      power: s.power ? '1' : '0',
      space: s.space ? '1' : '0',
      reality: s.reality ? '1' : '0',
      soul: s.soul ? '1' : '0',
      time: s.time ? '1' : '0'
    });
    return params.toString();
  }

  function buildNextStageUrl(baseUrl, queryString) {
    if (!baseUrl) return null;
    const sep = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${sep}${queryString}`;
  }

  function dispatchComplete(handoff, queryString) {
    try {
      if (global.history && global.history.replaceState) {
        global.history.replaceState(null, '', `${global.location.pathname}?${queryString}`);
      }
    } catch (_) {}

    if (typeof api.onStageComplete === 'function') {
      try { api.onStageComplete(handoff); } catch (_) {}
    }
    try {
      global.dispatchEvent(new CustomEvent('infinityQuest:stageComplete', { detail: handoff }));
    } catch (_) {}
  }

  function completeStage1({ stones, aetherCorrect }) {
    const current = loadState();
    const completed = Array.from(new Set([...(current.completedStages || []), 1]));
    const payload = saveState({
      ...current,
      currentStage: 2,
      completedStages: completed,
      stones: {
        ...current.stones,
        power: Boolean(stones.power),
        space: Boolean(stones.space),
        reality: Boolean(stones.reality)
      },
      stage1: {
        ...current.stage1,
        lokiDefeated: true,
        aetherAnswered: true,
        aetherCorrect: Boolean(aetherCorrect)
      }
    });

    const queryString = buildStoneQuery(1, 2, payload.stones);
    const nextUrl = buildNextStageUrl(api.nextStageUrl || 'level2.html', queryString);
    const handoff = { ...payload, handoffQuery: `?${queryString}`, nextStageUrl: nextUrl };
    dispatchComplete(handoff, queryString);
    return handoff;
  }

  function completeStage2({ stones, usedRealityBubbles = false }) {
    const current = loadState();
    const completed = Array.from(new Set([...(current.completedStages || []), 1, 2]));
    const payload = saveState({
      ...current,
      currentStage: 3,
      completedStages: completed,
      stones: {
        ...current.stones,
        power: Boolean(stones.power),
        space: Boolean(stones.space),
        reality: Boolean(stones.reality),
        soul: Boolean(stones.soul)
      },
      stage2: {
        vormirCompleted: true,
        usedRealityBubbles: Boolean(usedRealityBubbles)
      }
    });

    const queryString = buildStoneQuery(2, 3, payload.stones);
    const nextUrl = buildNextStageUrl('level3.html', queryString);
    const handoff = { ...payload, handoffQuery: `?${queryString}`, nextStageUrl: nextUrl };
    dispatchComplete(handoff, queryString);
    return handoff;
  }

  function completeStage3({ stones, usedRollback = false, qteSurvived = false }) {
    const current = loadState();
    const completed = Array.from(new Set([...(current.completedStages || []), 1, 2, 3]));
    const payload = saveState({
      ...current,
      currentStage: 4,
      completedStages: completed,
      stones: {
        ...current.stones,
        power: Boolean(stones.power),
        space: Boolean(stones.space),
        reality: Boolean(stones.reality),
        soul: Boolean(stones.soul),
        time: Boolean(stones.time)
      },
      stage3: {
        strangeDefeated: true,
        usedRollback: Boolean(usedRollback),
        qteSurvived: Boolean(qteSurvived)
      }
    });

    const queryString = buildStoneQuery(3, 4, payload.stones);
    const nextUrl = buildNextStageUrl('level4.html', queryString);
    const handoff = { ...payload, handoffQuery: `?${queryString}`, nextStageUrl: nextUrl };
    dispatchComplete(handoff, queryString);
    return handoff;
  }

  function completeStage4({ stones }) {
    const current = loadState();
    const completed = Array.from(new Set([...(current.completedStages || []), 1, 2, 3, 4]));
    const payload = saveState({
      ...current,
      currentStage: 4,
      completedStages: completed,
      stones: {
        power: true,
        space: true,
        reality: Boolean(stones.reality),
        soul: true,
        time: true,
        mind: true
      }
    });
    const queryString = buildStoneQuery(4, 4, payload.stones) + '&mind=1';
    const handoff = { ...payload, handoffQuery: `?${queryString}`, nextStageUrl: null };
    dispatchComplete(handoff, queryString);
    return handoff;
  }

  const existing = global.InfinityQuest || {};
  const api = {
    STORAGE_KEY,
    nextStageUrl: existing.nextStageUrl || null,
    onStageComplete: existing.onStageComplete || null,
    loadState,
    saveState,
    completeStage1,
    completeStage2,
    completeStage3,
    completeStage4
  };

  global.InfinityQuest = api;
})(window);
