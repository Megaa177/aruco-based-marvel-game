/**
 * ============================================================================
 * INFINITY QUEST — SHARED CROSS-STAGE STATE & HANDOFF CONTRACT
 * ============================================================================
 * Persists collected Infinity Stones and stage progress across windows via:
 *   1) localStorage ("infinity_quest_state_v1")
 *   2) URL query parameters (?power=1&space=1&reality=0&from=stage1)
 *   3) window.InfinityQuest.onStageComplete(gameState) hook
 *   4) Custom DOM event: window "infinityQuest:stageComplete"
 *
 * Teammates building Stage 2 (Vormir), Stage 3 (Titan / Doctor Strange),
 * or Stage 4 (Wakanda / Vision) can read state via:
 *   const state = window.InfinityQuest.loadState();
 * And optionally register a navigation hook before Stage 1 finishes:
 *   window.InfinityQuest.nextStageUrl = './stage2/index.html';
 *   window.InfinityQuest.onStageComplete = (gameState) => { ... };
 */
(function (global) {
  const STORAGE_KEY = 'infinity_quest_state_v1';

  const DEFAULT_STATE = {
    currentStage: 1,
    completedStages: [],
    stones: {
      power: true,    // Thanos starts Stage 1 with the Power Stone
      space: false,   // Earned in Stage 1 (Loki)
      reality: false, // Bonus in Stage 1 (Aether Red Light) — required to shatter Strange's illusion on Titan!
      time: false,    // Earned in Stage 2 (Titan — Doctor Strange)
      soul: false,    // Stage 3 (Vormir — Gamora)
      mind: false     // Stage 4 (Wakanda — Vision)
    },
    stage1: {
      lokiDefeated: false,
      aetherAnswered: false,
      aetherCorrect: false,
      realityRollbackClue: 'Not the ruler of Sakaar\'s arena — the hoarder of Knowhere.'
    },
    stage2: {
      strangeDefeated: false,
      usedRollback: false,
      timeRemaining: null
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
        }
      }
    } catch (_) {
      // Ignore storage access errors in restricted frames
    }

    // URL query parameters override stored stone flags when provided
    try {
      const params = new URLSearchParams(global.location.search);
      base.stones.power = parseBoolParam(params, 'power', base.stones.power);
      base.stones.space = parseBoolParam(params, 'space', base.stones.space);
      base.stones.reality = parseBoolParam(params, 'reality', base.stones.reality);
      base.stones.time = parseBoolParam(params, 'time', base.stones.time);
      base.stones.soul = parseBoolParam(params, 'soul', base.stones.soul);
      base.stones.mind = parseBoolParam(params, 'mind', base.stones.mind);
    } catch (_) {
      // Ignore URL parsing issues
    }

    return base;
  }

  function saveState(nextState) {
    const merged = clone(DEFAULT_STATE);
    Object.assign(merged, nextState);
    merged.stones = Object.assign(clone(DEFAULT_STATE.stones), nextState.stones || {});
    merged.stage1 = Object.assign(clone(DEFAULT_STATE.stage1), nextState.stage1 || {});
    merged.updatedAt = new Date().toISOString();

    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (_) {
      // Ignore storage quota / privacy errors
    }
    return merged;
  }

  function buildHandoffQuery(gameState) {
    const s = gameState.stones || {};
    const params = new URLSearchParams({
      from: 'stage1',
      nextStage: '2',
      power: s.power ? '1' : '0',
      space: s.space ? '1' : '0',
      reality: s.reality ? '1' : '0',
      needsRealityRollback: s.reality ? '0' : '1'
    });
    return params.toString();
  }

  function buildNextStageUrl(baseUrl, gameState) {
    if (!baseUrl) return null;
    const sep = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${sep}${buildHandoffQuery(gameState)}`;
  }

  function getConfiguredNextUrl() {
    try {
      const params = new URLSearchParams(global.location.search);
      const fromQuery = params.get('next');
      if (fromQuery) return fromQuery;
    } catch (_) {}
    return api.nextStageUrl || 'level2.html';
  }

  function completeStage2({ stones, usedRollback = false, timeRemaining = 0 }) {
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
        time: Boolean(stones.time)
      },
      stage2: {
        strangeDefeated: true,
        usedRollback: Boolean(usedRollback),
        timeRemaining
      }
    });

    const params = new URLSearchParams({
      from: 'stage2',
      nextStage: '3',
      power: payload.stones.power ? '1' : '0',
      space: payload.stones.space ? '1' : '0',
      reality: payload.stones.reality ? '1' : '0',
      time: payload.stones.time ? '1' : '0'
    });

    const handoff = {
      ...payload,
      handoffQuery: `?${params.toString()}`,
      nextStageUrl: null
    };

    try {
      if (global.history && global.history.replaceState) {
        global.history.replaceState(null, '', `${global.location.pathname}?${params.toString()}`);
      }
    } catch (_) {}

    if (typeof api.onStageComplete === 'function') {
      try { api.onStageComplete(handoff); } catch (_) {}
    }
    try {
      global.dispatchEvent(new CustomEvent('infinityQuest:stageComplete', { detail: handoff }));
    } catch (_) {}

    return handoff;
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

    const queryString = buildHandoffQuery(payload);
    const nextUrl = buildNextStageUrl(getConfiguredNextUrl(), payload);
    const handoff = {
      ...payload,
      handoffQuery: `?${queryString}`,
      nextStageUrl: nextUrl
    };

    // Update browser URL query string without reloading so teammates/inspectors can read it directly
    try {
      if (global.history && global.history.replaceState) {
        const cleanPath = global.location.pathname;
        global.history.replaceState(null, '', `${cleanPath}?${queryString}`);
      }
    } catch (_) {
      // file:// protocols may disallow replaceState in some browsers
    }

    // 1. Fire registered JS hook if teammates attached one
    if (typeof api.onStageComplete === 'function') {
      try {
        api.onStageComplete(handoff);
      } catch (err) {
        console.error('[InfinityQuest] onStageComplete hook threw an error:', err);
      }
    }

    // 2. Dispatch standard DOM CustomEvent for decoupled listeners
    try {
      global.dispatchEvent(new CustomEvent('infinityQuest:stageComplete', { detail: handoff }));
    } catch (_) {}

    return handoff;
  }

  const existing = global.InfinityQuest || {};
  const api = {
    STORAGE_KEY,
    nextStageUrl: existing.nextStageUrl || null,
    onStageComplete: existing.onStageComplete || null,
    loadState,
    saveState,
    buildHandoffQuery,
    buildNextStageUrl,
    completeStage1,
    completeStage2
  };

  global.InfinityQuest = api;
})(window);
