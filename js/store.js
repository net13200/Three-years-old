/* Settings and progress, kept in localStorage on this device only. */
(() => {
  "use strict";

  const App = (window.App = window.App || {});
  const KEY = "katantanim.v1";

  // Every skill, in the order they appear on the home screen.
  const SKILLS = ["colors", "shapes", "animals", "count", "compare", "body", "emotions", "categories", "shadows", "memory", "spatial", "patterns"];
  const LEVELS = 3; // 0, 1, 2

  function freshSkill() {
    return { level: 0, streak: 0, rounds: 0, firstTry: 0 };
  }
  const LANGS = ["en", "he"];
  function freshSkills() {
    const skills = {};
    SKILLS.forEach((id) => (skills[id] = freshSkill()));
    return skills;
  }
  // Levels are kept per language, so English climbs from level 1 on its
  // own; sessions and stickers are shared.
  function freshProgress() {
    return { byLang: { en: freshSkills(), he: freshSkills() }, sessions: 0, stickers: [] };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const old = s.progress || {};
        // Before levels were per language, everything was played in Hebrew.
        const byLang = old.byLang || { he: old.skills || {} };
        const progress = Object.assign(freshProgress(), { sessions: old.sessions || 0, stickers: old.stickers || [] });
        LANGS.forEach((l) =>
          SKILLS.forEach((id) => (progress.byLang[l][id] = Object.assign(freshSkill(), (byLang[l] && byLang[l][id]) || {})))
        );
        const settings = s.settings ? Object.assign(newSettings(), s.settings) : null;
        if (settings) settings.skills = Object.assign(allOn(), settings.skills);
        return { settings, progress };
      }
    } catch (_) {}
    return { settings: null, progress: freshProgress() };
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function allOn() {
    const o = {};
    SKILLS.forEach((id) => (o[id] = true));
    return o;
  }

  function newSettings() {
    return { name: "", lang: "en", gender: "m", rate: 0.85, voiceHe: "", voiceEn: "", skills: allOn() };
  }

  const lang = () => (state.settings && state.settings.lang === "he" ? "he" : "en");
  const skill = (id, l = lang()) => state.progress.byLang[l][id];
  const level = (id) => skill(id).level;

  // ok: right the first time. Three in a row move the skill up a level;
  // a round where the answer had to be shown moves it back down.
  function recordRound(id, result) {
    const p = skill(id);
    p.rounds++;
    if (result === "ok") {
      p.firstTry++;
      p.streak++;
      if (p.streak >= 3 && p.level < LEVELS - 1) {
        p.level++;
        p.streak = 0;
      }
    } else if (result === "hint") {
      p.streak = 0;
    } else if (result === "shown") {
      p.streak = 0;
      if (p.level > 0) p.level--;
    }
    save();
  }

  // Ends a session; returns the new sticker (or a repeat once all are owned).
  function finishSession(pool) {
    const p = state.progress;
    p.sessions++;
    const left = pool.filter((s) => !p.stickers.includes(s));
    const from = left.length ? left : pool;
    const sticker = from[Math.floor(Math.random() * from.length)];
    p.stickers.push(sticker);
    save();
    return sticker;
  }

  App.store = {
    SKILLS,
    LEVELS,
    settings: () => state.settings,
    progress: () => state.progress,
    newSettings,
    enabledSkills() {
      const s = state.settings;
      const on = SKILLS.filter((id) => !s || s.skills[id] !== false);
      return on.length ? on : SKILLS.slice();
    },
    saveSettings(s) {
      state.settings = s;
      save();
    },
    setLevel(id, lv) {
      const p = skill(id);
      p.level = Math.max(0, Math.min(LEVELS - 1, lv));
      p.streak = 0;
      save();
    },
    resetProgress() {
      state.progress = freshProgress();
      save();
    },
    skill,
    level,
    recordRound,
    finishSession,
  };
})();
