/* קטנטנים — screens, the twelve skills and the parent area. */
(() => {
  "use strict";

  const App = window.App;
  let D = App.dataHe; // the current language's data; see applySettings()
  const S = App.store;
  const A = App.audio;
  let T = D.T;

  const $app = document.getElementById("app");
  const ROUNDS = 6;
  App.debug = {};

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // n distinct picks from a pool, never the same answer twice in a row.
  const recent = {};
  function pickAnswer(skill, pool) {
    const fresh = pool.filter((x) => x.id !== recent[skill]);
    const a = pick(fresh.length ? fresh : pool);
    recent[skill] = a.id;
    return a;
  }
  const others = (pool, answer, k) => shuffle(pool.filter((x) => x.id !== answer.id)).slice(0, k);

  // ---------- Speech segments ----------
  const settings = () => S.settings() || S.newSettings();
  const gender = () => (settings().gender === "f" ? "f" : "m");
  // A spoken segment in the current language. English keys get "en.".
  const sp = (key, text) => ({ key: key && D.lang === "en" ? "en." + key : key, text, lang: D.lang });

  const seg = {
    p(name, g = gender()) {
      const v = D.PHRASES[name];
      return typeof v === "string" ? sp("p." + name, v) : sp(`p.${name}.${g}`, v[g]);
    },
    praise() {
      const i = Math.floor(Math.random() * D.PHRASES.praise.length);
      return sp("p.praise." + i, D.PHRASES.praise[i]);
    },
    // A typed name cannot be recorded in advance, so in Hebrew it is shown, not spoken.
    name: () => (D.lang === "he" ? null : { key: null, text: settings().name, lang: D.lang }),
    num: (n) => sp("num." + n, D.NUM[n]),
    topic: (id) => sp("topic." + id, D.TOPICS[id].name),
  };

  // ---------- Guide character (the owl from Aleph and אחת שתיים שלוש) ----------
  const GUIDE = `
  <svg class="guide" viewBox="0 0 120 124" aria-hidden="true">
    <path d="M60 22 C 66 10, 78 7, 84 9 C 80 18, 70 24, 60 22 Z" fill="#2fae64"/>
    <path d="M60 24 L60 30" stroke="#7c4e30" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 44 L28 20 L46 36 Z" fill="#8a5a44"/>
    <path d="M94 44 L92 20 L74 36 Z" fill="#8a5a44"/>
    <ellipse cx="60" cy="72" rx="40" ry="44" fill="#a06a4c"/>
    <path class="wing" d="M21 70 C 12 84, 16 98, 26 104 C 28 92, 28 80, 21 70 Z" fill="#8a5a44"/>
    <path class="wing" d="M99 70 C 108 84, 104 98, 94 104 C 92 92, 92 80, 99 70 Z" fill="#8a5a44"/>
    <ellipse cx="60" cy="86" rx="25" ry="27" fill="#f6e2c0"/>
    <path d="M50 84 q4 4 8 0 M62 84 q4 4 8 0 M56 94 q4 4 8 0" stroke="#e2c497" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="56" r="15" fill="#fff"/>
    <circle cx="76" cy="56" r="15" fill="#fff"/>
    <circle class="pupil" cx="46" cy="57" r="6.5" fill="#3a2e5c"/>
    <circle class="pupil" cx="74" cy="57" r="6.5" fill="#3a2e5c"/>
    <circle cx="48" cy="54.5" r="2" fill="#fff"/>
    <circle cx="76" cy="54.5" r="2" fill="#fff"/>
    <path class="beak" d="M54 68 L66 68 L60 77 Z" fill="#ff9f43"/>
    <path d="M44 114 l-4 6 M48 115 l0 6 M52 114 l4 6 M68 114 l-4 6 M72 115 l0 6 M76 114 l4 6" stroke="#ff9f43" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

  async function talk(segments) {
    const g = document.querySelector(".guide");
    g && g.classList.add("talking");
    const done = await A.say(segments);
    g && g.classList.remove("talking");
    return done;
  }

  // ---------- Icons ----------
  const ICON = {
    speaker: `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    home: `<svg viewBox="0 0 24 24"><path d="M3 11.5L12 4l9 7.5M5.5 9.8V20h13V9.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`,
    book: `<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" fill="currentColor"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" fill="currentColor" opacity=".55"/><path d="M12 7.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#fff"/></svg>`,
  };

  // ---------- Pictures ----------
  function balloon(hex) {
    return `<svg class="balloon" viewBox="0 0 60 92" aria-hidden="true">
      <path d="M30 64 q -4 12 2 26" stroke="#9a8f80" stroke-width="1.8" fill="none"/>
      <path d="M25.5 61 l4.5 6 l4.5 -6 z" fill="${hex}" stroke="rgba(0,0,0,.2)" stroke-width="1.2"/>
      <ellipse cx="30" cy="32" rx="25" ry="30" fill="${hex}" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>
      <ellipse cx="21" cy="20" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(-20 21 20)"/>
    </svg>`;
  }

  function starPath(cx, cy, R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)} `;
    }
    return d + "Z";
  }
  const SHAPE_SVG = {
    circle: `<circle cx="50" cy="50" r="40"/>`,
    square: `<rect x="13" y="13" width="74" height="74" rx="6"/>`,
    triangle: `<path d="M50 10 L92 85 L8 85 Z"/>`,
    star: `<path d="${starPath(50, 54, 44, 19)}"/>`,
    heart: `<path d="M50 88 C 20 66, 6 48, 10 30 C 14 14, 36 10, 50 28 C 64 10, 86 14, 90 30 C 94 48, 80 66, 50 88 Z"/>`,
    rectangle: `<rect x="5" y="27" width="90" height="46" rx="5"/>`,
    diamond: `<path d="M50 5 L84 50 L50 95 L16 50 Z"/>`,
  };
  function shape(id, hex, rot = 0) {
    return `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><g fill="${hex}" stroke="rgba(0,0,0,.18)" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${rot} 50 50)">${SHAPE_SVG[id]}</g></svg>`;
  }

  // The child for "my body". Each part has an invisible, larger hit shape
  // (.hit) that also glows when the part is shown.
  const BODY_SVG = `
  <svg class="kid" viewBox="0 0 200 300" aria-hidden="true">
    <g data-opt="ears"><circle cx="54" cy="70" r="10" fill="#f0b98c"/><circle cx="146" cy="70" r="10" fill="#f0b98c"/>
      <circle class="hit" cx="52" cy="70" r="15"/><circle class="hit" cx="148" cy="70" r="15"/></g>
    <g data-opt="neck"><rect x="89" y="106" width="22" height="26" fill="#f0b98c"/><rect class="hit" x="82" y="110" width="36" height="20" rx="6"/></g>
    <rect x="35" y="134" width="24" height="64" rx="12" fill="#3f9ad8"/>
    <rect x="141" y="134" width="24" height="64" rx="12" fill="#3f9ad8"/>
    <rect x="70" y="204" width="27" height="64" rx="9" fill="#3c4b7d"/>
    <rect x="103" y="204" width="27" height="64" rx="9" fill="#3c4b7d"/>
    <rect x="57" y="126" width="86" height="86" rx="20" fill="#4aa8e6"/>
    <g data-opt="tummy"><ellipse cx="100" cy="180" rx="22" ry="16" fill="#6dbcf0"/><circle cx="100" cy="182" r="2.4" fill="#2f7fb8"/>
      <ellipse class="hit" cx="100" cy="179" rx="30" ry="22"/></g>
    <g data-opt="shoulders"><circle class="hit" cx="63" cy="140" r="16"/><circle class="hit" cx="137" cy="140" r="16"/></g>
    <g data-opt="hands"><circle cx="47" cy="205" r="12" fill="#f7c9a0"/><circle cx="153" cy="205" r="12" fill="#f7c9a0"/>
      <circle class="hit" cx="47" cy="207" r="19"/><circle class="hit" cx="153" cy="207" r="19"/></g>
    <g data-opt="knees"><circle cx="83" cy="238" r="8" fill="#5466a0"/><circle cx="117" cy="238" r="8" fill="#5466a0"/>
      <circle class="hit" cx="83" cy="238" r="15"/><circle class="hit" cx="117" cy="238" r="15"/></g>
    <g data-opt="feet"><ellipse cx="79" cy="277" rx="17" ry="9" fill="#ff5e8a"/><ellipse cx="121" cy="277" rx="17" ry="9" fill="#ff5e8a"/>
      <ellipse class="hit" cx="79" cy="277" rx="22" ry="15"/><ellipse class="hit" cx="121" cy="277" rx="22" ry="15"/></g>
    <circle cx="100" cy="66" r="46" fill="#f7c9a0"/>
    <g data-opt="hair"><path d="M54 62 C 50 26, 80 14, 100 16 C 124 14, 152 28, 146 62 C 136 44, 120 38, 100 40 C 82 38, 64 44, 54 62 Z" fill="#7c4e30"/>
      <path class="hit" d="M52 64 C 48 22, 80 10, 100 12 C 126 10, 154 26, 148 64 C 136 44, 120 38, 100 40 C 82 38, 64 44, 52 64 Z"/></g>
    <g data-opt="cheeks"><circle cx="71" cy="86" r="9" fill="#ff8fa8" opacity=".55"/><circle cx="129" cy="86" r="9" fill="#ff8fa8" opacity=".55"/>
      <circle class="hit" cx="70" cy="87" r="13"/><circle class="hit" cx="130" cy="87" r="13"/></g>
    <g data-opt="mouth"><path d="M86 94 Q100 108 114 94" stroke="#c0392b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse class="hit" cx="100" cy="99" rx="17" ry="10"/></g>
    <g data-opt="nose"><ellipse cx="100" cy="79" rx="5.5" ry="4.5" fill="#e8a27a"/><circle class="hit" cx="100" cy="79" r="10"/></g>
    <g data-opt="eyes"><circle cx="82" cy="64" r="6.5" fill="#3a2e5c"/><circle cx="118" cy="64" r="6.5" fill="#3a2e5c"/>
      <circle cx="84" cy="62" r="2" fill="#fff"/><circle cx="120" cy="62" r="2" fill="#fff"/>
      <circle class="hit" cx="82" cy="63" r="12.5"/><circle class="hit" cx="118" cy="63" r="12.5"/></g>
  </svg>`;

  const TABLE_SVG = `<svg class="obj table" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect x="22" y="50" width="56" height="7" rx="2" fill="#b07a50"/>
    <rect x="26" y="56" width="5" height="32" fill="#8a5a44"/><rect x="69" y="56" width="5" height="32" fill="#8a5a44"/>
  </svg>`;
  const BOX_BACK = `<svg class="obj" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M30 58 L36 52 L72 52 L66 58 Z" fill="#b8854f"/>
  </svg>`;
  const BOX_FRONT = `<svg class="obj box-front" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect x="30" y="58" width="36" height="28" fill="#d9a066"/><path d="M66 58 L72 52 L72 80 L66 86 Z" fill="#c08a55"/>
    <path d="M30 58 L66 58" stroke="#a8713f" stroke-width="1.5"/>
  </svg>`;

  // ---------- Router ----------
  let view = null; // the current screen; .dead once it is left
  function show(html, cls) {
    A.stop();
    const cap = document.getElementById("caption");
    if (cap) cap.hidden = true;
    if (view) {
      view.dead = true;
      if (view.cleanup) view.cleanup();
    }
    view = {};
    const parent = /\bparent\b/.test(cls || "");
    $app.dir = parent || D.lang === "he" ? "rtl" : "ltr";
    $app.lang = parent ? "he" : D.lang;
    $app.className = "screen " + (cls || "");
    $app.innerHTML = html;
    $app.scrollTop = 0;
    return view;
  }
  const $ = (sel) => $app.querySelector(sel);
  const $$ = (sel) => [...$app.querySelectorAll(sel)];
  function on(sel, evt, fn) {
    const e = typeof sel === "string" ? $(sel) : sel;
    if (e) e.addEventListener(evt, fn);
  }

  function setLang(l) {
    D = l === "he" ? App.dataHe : App.dataEn;
    T = D.T;
  }
  function applySettings() {
    const s = settings();
    setLang(s.lang);
    A.setRate(s.rate);
    A.setVoices({ he: s.voiceHe, en: s.voiceEn });
    if (s.lang === "he" && App.voice) App.voice.load();
  }

  // When no voice at all can be heard, the line is shown for a moment.
  A.onSilent = (text) => {
    let c = document.getElementById("caption");
    if (!c) {
      c = document.createElement("div");
      c.id = "caption";
      c.className = "caption";
      c.setAttribute("aria-live", "polite");
      document.body.appendChild(c);
    }
    c.dir = "rtl";
    c.textContent = text;
    c.hidden = false;
    clearTimeout(c.timer);
    c.timer = setTimeout(() => (c.hidden = true), 1800 + text.length * 70);
  };

  function start() {
    if (!S.settings()) return welcome();
    applySettings();
    home();
  }

  // ---------- First run (parent-facing) ----------
  function welcome() {
    show(
      `<div class="parent-page welcome">
        <div class="hero">${GUIDE}</div>
        <h1 class="brand">קטנטנים</h1>
        <p>ברוכים הבאים! משחק לימוד רגוע לגיל 3–4, באנגלית או בעברית: צבעים, צורות, חיות, ספירה, גדול וקטן, הגוף שלי, רגשות, מיון, צללים, זיכרון, מושגי מקום וסדרות.</p>
        <p class="muted">הינשוף מדבר, אז לא צריך לקרוא. אין טיימר, אין ניקוד ואין ✗ אדום. כל המידע נשמר על המכשיר הזה בלבד.</p>
        <button class="btn primary" id="go">הגדרות ראשונות</button>
      </div>`,
      "parent"
    );
    on("#go", "click", () => settingsForm(true));
  }

  // ---------- Home ----------
  function home() {
    const s = S.settings();
    if (!s) return welcome();
    const tiles = S.enabledSkills()
      .map((id) => `<button class="topic" data-skill="${id}" aria-label="${esc(D.SKILL_INFO[id].title)}"><span class="topic-emo">${D.TOPICS[id].emoji}</span></button>`)
      .join("");
    const v = show(
      `<button class="corner lock" id="lock" aria-label="אזור הורים (לחיצה ארוכה)">
        <svg class="ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg>${ICON.lock}
      </button>
      <div class="home-top">
        <div class="home-guide" id="guide">${GUIDE}<div class="bubble">${D.UI.hello(`<bdi>${esc(s.name)}</bdi>`)}</div></div>
        <button class="play-btn" id="play" aria-label="מתחילים">${ICON.play}</button>
      </div>
      <div class="topics">${tiles}</div>
      <button class="round-btn stickers-btn" id="stickers" aria-label="המדבקות שלי">${ICON.book}<span>${S.progress().stickers.length}</span></button>`,
      "home"
    );
    const greet = () => talk([seg.p("hello"), seg.name(), seg.p("letsPlay")]);
    on("#guide", "click", () => {
      A.unlock();
      greet();
    });
    on("#play", "click", () => {
      A.unlock();
      A.sfx.tap();
      startSession(null);
    });
    $$(".topic").forEach((b) =>
      b.addEventListener("click", async () => {
        A.unlock();
        A.sfx.tap();
        if (v.busy) return;
        v.busy = true;
        b.classList.add("chosen");
        await talk([seg.topic(b.dataset.skill)]);
        if (!v.dead) startSession(b.dataset.skill);
      })
    );
    on("#stickers", "click", () => {
      A.unlock();
      A.sfx.tap();
      stickerBook();
    });
    longPress($("#lock"), () => parentGate());
    // Browsers that allow it (e.g. after the splash tap) greet right away.
    v.timer = setTimeout(greet, 400);
    v.cleanup = () => clearTimeout(v.timer);
  }

  function longPress(btn, fn) {
    let t = null;
    const cancel = () => {
      clearTimeout(t);
      btn.classList.remove("holding");
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btn.classList.add("holding");
      t = setTimeout(() => {
        btn.classList.remove("holding");
        fn();
      }, 1200);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, cancel));
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // ---------- Sticker book ----------
  function stickerBook() {
    const got = S.progress().stickers;
    const cells = D.STICKERS.map((st) => `<div class="sticker ${got.includes(st) ? "got" : ""}">${got.includes(st) ? st : ""}</div>`).join("");
    show(
      `<div class="topbar"><button class="icon-btn" id="back" aria-label="הביתה">${ICON.home}</button></div>
       <div class="sticker-grid">${cells}</div>`,
      "stickers"
    );
    on("#back", "click", home);
  }

  // ---------- Session ----------
  let session = null;

  // A mixed session takes six different skills; a topic session repeats one.
  function startSession(only) {
    let plan;
    if (only) plan = Array(ROUNDS).fill(only);
    else {
      plan = [];
      const on = S.enabledSkills();
      while (plan.length < ROUNDS) {
        for (const id of shuffle(on)) {
          if (plan.length < ROUNDS && plan[plan.length - 1] !== id) plan.push(id);
        }
        if (on.length === 1) while (plan.length < ROUNDS) plan.push(on[0]);
      }
    }
    session = { round: 0, plan };
    nextRound();
  }

  function nextRound() {
    if (!session) return home();
    if (session.round >= session.plan.length) return celebrate();
    const skill = session.plan[session.round];
    session.round++;
    SKILL_FN[skill](S.level(skill));
  }

  async function roundDone(v, skill, result) {
    if (result) S.recordRound(skill, result);
    await wait(700);
    if (!v.dead) nextRound();
  }

  // The frame every round shares: speaker (always in the same place), the
  // owl, progress dots and a way home.
  function roundScreen(skill, body, extra = "") {
    const dots = session.plan.map((_, i) => `<i class="${i < session.round ? "on" : ""}"></i>`).join("");
    const v = show(
      `<div class="topbar">
        <button class="icon-btn speaker" id="speaker" aria-label="שוב">${ICON.speaker}</button>
        <div class="mini-guide">${GUIDE}</div>
        <div class="dots">${dots}</div>
        <button class="icon-btn" id="close" aria-label="הביתה">${ICON.close}</button>
      </div>
      <div class="stage ex-${skill} ${extra}" data-skill="${skill}">${body}</div>`,
      "round"
    );
    v.busy = false;
    v.instruction = () => [];
    on("#speaker", "click", () => {
      A.unlock();
      if (!v.busy) talk(v.instruction());
    });
    on("#close", "click", () => {
      session = null;
      home();
    });
    return v;
  }

  // ---------- The choice engine ----------
  // Most skills are "find the right one". q describes the round:
  //   ask        what the owl asks (also replayed by the speaker button)
  //   intro      first thing said, if different from ask
  //   options    [{id, html}] for answer cards, or body: custom HTML whose
  //              targets carry data-opt
  //   answer     the right option's id
  //   yes        said after the praise
  //   wrongSay   (id) => what to say about a wrong pick ("this is blue.")
  //   reveal     said when the answer is shown after a second miss
  //   hint, onRight, onWrong, onReveal, mount: optional async hooks
  // First miss: soft sound, name what was tapped, optional hint, ask again.
  // Second miss: show the answer and move on. No timer, no red ✗.
  function choiceRound(skill, q) {
    const opts =
      q.body ||
      `${q.top || ""}<div class="opts n${q.options.length} ${q.optsCls || ""}" id="opts" ${q.ltr ? 'dir="ltr"' : ""}>${q.options
        .map((o) => `<button class="opt ${q.optCls || ""}" data-opt="${o.id}">${o.html}</button>`)
        .join("")}</div>`;
    const v = roundScreen(skill, opts, q.stageCls || "");
    v.instruction = () => q.ask;
    App.debug.answer = q.answer; // read by tests/play.cjs
    if (q.mount) q.mount(v);
    let misses = 0;
    const missCls = q.missCls || "wrong";

    $$("[data-opt]").forEach((el) => el.addEventListener("click", () => choose(el)));

    async function choose(el) {
      A.unlock();
      if (v.busy || el.classList.contains("wrong")) return;
      const id = el.dataset.opt;
      v.busy = true;
      if (id === q.answer) {
        el.classList.add("right");
        A.sfx.chime();
        if (q.onRight) await q.onRight(v, el);
        await talk([seg.praise(), { pause: 150 }, ...q.yes]);
        if (!v.dead) roundDone(v, skill, misses ? "hint" : "ok");
        return;
      }
      misses++;
      el.classList.add(missCls);
      A.sfx.soft();
      if (q.onWrong) await q.onWrong(v, el, id);
      if (v.dead) return;
      await wait(250);
      await talk(q.wrongSay(id));
      if (v.dead) return;
      if (q.onWrongDone) await q.onWrongDone(v, el, id);
      if (missCls !== "wrong") el.classList.remove(missCls);
      if (misses === 1) {
        if (q.hint) await q.hint(v);
        if (v.dead) return;
        v.busy = false;
        talk(q.ask);
      } else {
        const right = $(`[data-opt="${q.answer}"]`);
        right.classList.add("reveal");
        if (q.onReveal) await q.onReveal(v, right);
        if (v.dead) return;
        await talk(q.reveal);
        if (!v.dead) roundDone(v, skill, "shown");
      }
    }
    talk(q.intro || q.ask);
    return v;
  }

  const emo = (e, cls = "") => `<span class="emo ${cls}">${e}</span>`;
  const BRIGHT = D.COLORS.filter((c) => !["white", "black", "brown"].includes(c.id)).map((c) => c.hex);

  // ---------- 1. Colors ----------
  function exColors(lv) {
    const pool = D.COLORS.filter((c) => c.level <= lv);
    const c = pickAnswer("colors", pool);
    const opts = shuffle([c, ...others(pool, c, [2, 3, 4][lv] - 1)]);
    const byId = (id) => D.COLORS.find((x) => x.id === id);
    choiceRound("colors", {
      ask: [sp(`color.ask.${c.id}`, T.colorAsk(c))],
      options: opts.map((o) => ({ id: o.id, html: balloon(o.hex) })),
      optCls: "float",
      answer: c.id,
      yes: [sp(`color.yes.${c.id}`, T.colorYes(c))],
      wrongSay: (id) => [sp(`color.is.${id}`, T.colorIs(byId(id)))],
      reveal: [sp(`color.here.${c.id}`, T.colorHere(c))],
    });
  }

  // ---------- 2. Shapes ----------
  function exShapes(lv) {
    const pool = D.SHAPES.filter((s) => s.level <= lv);
    const s = pickAnswer("shapes", pool);
    const opts = shuffle([s, ...others(pool, s, [2, 3, 4][lv] - 1)]);
    const hues = shuffle(BRIGHT);
    const byId = (id) => D.SHAPES.find((x) => x.id === id);
    choiceRound("shapes", {
      ask: [sp(`shape.ask.${s.id}`, T.shapeAsk(s))],
      options: opts.map((o, i) => ({ id: o.id, html: shape(o.id, hues[i], lv === 2 && o.id !== "circle" ? randInt(-30, 30) : 0) })),
      answer: s.id,
      yes: [sp(`shape.yes.${s.id}`, T.shapeYes(s))],
      wrongSay: (id) => [sp(`shape.is.${id}`, T.shapeIs(byId(id)))],
      reveal: [sp(`shape.here.${s.id}`, T.shapeHere(s))],
    });
  }

  // ---------- 3. Big and small, long and short, more and fewer ----------
  function exCompare(lv) {
    const mode = lv === 0 ? "two" : lv === 1 ? pick(["three", "snake"]) : pick(["more", "more", "three", "snake"]);
    const it = pickAnswer("compare", D.ITEMS);
    const sizeSeg = (word) => sp(`size.is.${it.id}.${word}`, T.sizeIs(it, word));

    if (mode === "two" || mode === "three") {
      const word = mode === "two" ? pick(["big", "small"]) : pick(["biggest", "smallest"]);
      const sizes = mode === "two" ? { big: 1, small: 0.48 } : { biggest: 1, mid: 0.68, smallest: 0.4 };
      const opposite = { big: "small", small: "big", biggest: "smallest", smallest: "biggest" };
      return choiceRound("compare", {
        ask: [sp(`size.ask.${it.id}.${word}`, T.sizeAsk(it, word))],
        options: shuffle(Object.keys(sizes)).map((k) => ({ id: k, html: `<span class="emo sized" style="--k:${sizes[k]}">${it.emoji}</span>` })),
        optsCls: "row",
        answer: word,
        yes: [sizeSeg(word)],
        wrongSay: (id) => (id === "mid" ? [] : [sizeSeg(opposite[word])]),
        reveal: [seg.p("here"), sizeSeg(word)],
      });
    }
    if (mode === "snake") {
      const long = Math.random() < 0.5;
      const hue = pick(BRIGHT);
      const snake = (pct) => `<span class="snake" style="width:${pct}%;background:${hue}"><i></i></span>`;
      const ask = sp(`snake.ask.${long ? "long" : "short"}`, T.snakeAsk(long));
      return choiceRound("compare", {
        ask: [ask],
        options: shuffle([
          { id: "long", html: snake(92) },
          { id: "short", html: snake(randInt(34, 48)) },
        ]),
        optsCls: "col",
        answer: long ? "long" : "short",
        yes: [sp(`snake.is.${long ? "long" : "short"}`, T.snakeIs(long))],
        wrongSay: (id) => [sp(`snake.is.${id}`, T.snakeIs(id === "long"))],
        reveal: [seg.p("here"), sp(`snake.is.${long ? "long" : "short"}`, T.snakeIs(long))],
      });
    }
    // more / fewer: two plates
    const more = Math.random() < 0.5;
    const [lo, hi] = pick([[1, 4], [2, 5], [1, 3], [2, 4], [3, 6], [1, 5]]);
    const counts = shuffle([lo, hi]);
    const ids = ["a", "b"];
    const answer = ids[counts.indexOf(more ? hi : lo)];
    return choiceRound("compare", {
      ask: [sp(`more.ask.${it.id}.${more ? "more" : "less"}`, T.moreAsk(it, more))],
      options: ids.map((id, i) => ({ id, html: `<span class="plate">${emo(it.emoji).repeat(counts[i])}</span>` })),
      optsCls: "row",
      answer,
      yes: [seg.p(more ? "hereMore" : "hereLess")],
      wrongSay: (id) => {
        const k = counts[ids.indexOf(id)];
        return [sp(`qty.here.${it.id}.${k}`, T.hereQty(it, k))];
      },
      reveal: [seg.p(more ? "hereMore" : "hereLess")],
    });
  }

  // ---------- 4. Counting ----------
  // Scatter n items over the field: a jittered grid with spare cells, so
  // they look random but never overlap and every target stays big.
  function placeItems(field, emoji, n) {
    const W = field.clientWidth;
    const H = field.clientHeight;
    let size = n <= 3 ? 112 : n <= 5 ? 96 : 84;
    let cols, rows;
    for (;;) {
      const cell = size * 1.12;
      cols = Math.max(1, Math.floor(W / cell));
      rows = Math.max(1, Math.floor(H / cell));
      if (cols * rows >= Math.ceil(n * 1.25) || size <= 64) break;
      size -= 4;
    }
    const cw = W / cols;
    const ch = H / rows;
    const cells = shuffle([...Array(cols * rows).keys()]).slice(0, n);
    return cells.map((c, i) => {
      const col = c % cols;
      const row = Math.floor(c / cols);
      const x = col * cw + Math.random() * Math.max(0, cw - size);
      const y = row * ch + Math.random() * Math.max(0, ch - size);
      const b = document.createElement("button");
      b.className = "item";
      b.dataset.i = i;
      b.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;font-size:${size * 0.62}px`;
      b.innerHTML = emo(emoji);
      field.appendChild(b);
      return b;
    });
  }

  function bounce(el) {
    el.classList.remove("bounce");
    void el.offsetWidth;
    el.classList.add("bounce");
  }

  // The voice counts these elements one by one, lighting each up.
  async function countTogether(v, els) {
    els.forEach((el) => el.classList.remove("counted", "lit"));
    for (let i = 0; i < els.length; i++) {
      if (v.dead) return;
      els[i].classList.add("lit", "counted");
      bounce(els[i]);
      A.sfx.pop();
      await talk([seg.num(i + 1)]);
      await wait(150);
    }
  }

  function pips(k) {
    return `<span class="pips">${"<i></i>".repeat(k)}</span>`;
  }

  function exCount(lv) {
    const [lo, hi] = [[1, 3], [1, 5], [3, 8]][lv];
    const it = pickAnswer("count", D.ITEMS);
    let n = randInt(lo, hi);
    const near = shuffle([n - 1, n + 1, n - 2, n + 2].filter((k) => k >= 1 && k <= Math.max(hi, 3)));
    const options = [n, ...near.slice(0, lv === 0 ? 1 : 2)].sort((a, b) => a - b);
    const howMany = sp(`count.ask.${it.id}`, T.howMany(it));
    const total = sp(`count.total.${it.id}.${n}`, T.total(it, n));
    let items = [];
    choiceRound("count", {
      ask: [howMany],
      intro: [howMany, seg.p("canCount")],
      top: `<div class="field" id="field"></div>`,
      options: options.map((k) => ({ id: String(k), html: `<span class="digit">${k}</span>${pips(k)}` })),
      optsCls: "cards",
      optCls: "num-card",
      ltr: true,
      stageCls: "has-field",
      answer: String(n),
      yes: [total],
      wrongSay: () => [],
      hint: async (v) => {
        await talk([seg.p("countTogether")]);
        await countTogether(v, items);
      },
      onReveal: async (v) => {
        await talk([seg.p("countTogether")]);
        await countTogether(v, items);
      },
      reveal: [total],
      mount(v) {
        items = placeItems($("#field"), it.emoji, n);
        let count = 0;
        items.forEach((b) =>
          b.addEventListener("click", () => {
            A.unlock();
            if (v.busy) return;
            if (b.classList.contains("counted")) {
              A.sfx.tap();
              bounce(b);
              talk([sp("already." + (it.g === "f" ? "f" : "m"), D.ALREADY[it.g === "f" ? "f" : "m"])]);
              return;
            }
            count++;
            b.classList.add("counted");
            bounce(b);
            A.sfx.pop();
            talk([seg.num(count)]);
          })
        );
      },
    });
  }

  // ---------- 5. Animals ----------
  function exAnimals(lv) {
    const byId = (id) => D.ANIMALS.find((a) => a.id === id);
    const isSay = (id) => sp(`animal.is.${id}`, T.animalIs(byId(id)));
    if (lv === 2 && Math.random() < 0.5) {
      const a = pickAnswer("animals", D.ANIMALS.filter((x) => x.sound));
      const opts = shuffle([a, ...others(D.ANIMALS.filter((x) => x.sound !== a.sound), a, 2)]);
      const yes = sp(`animal.sound.yes.${a.id}`, T.soundYes(a));
      return choiceRound("animals", {
        ask: [sp(`animal.sound.ask.${a.id}`, T.soundAsk(a))],
        options: opts.map((o) => ({ id: o.id, html: emo(o.emoji) })),
        answer: a.id,
        yes: [yes],
        wrongSay: (id) => [isSay(id)],
        reveal: [seg.p("here"), yes],
      });
    }
    const pool = lv === 0 ? D.ANIMALS.filter((x) => x.easy) : D.ANIMALS;
    const a = pickAnswer("animals", pool);
    const opts = shuffle([a, ...others(pool, a, lv === 0 ? 1 : 2)]);
    const yes = sp(`animal.yes.${a.id}`, T.animalYes(a));
    choiceRound("animals", {
      ask: [sp(`animal.ask.${a.id}`, T.animalAsk(a))],
      options: opts.map((o) => ({ id: o.id, html: emo(o.emoji) })),
      answer: a.id,
      yes: [yes],
      wrongSay: (id) => [isSay(id)],
      reveal: [seg.p("here"), yes],
    });
  }

  // ---------- 6. Categories: what do we eat / wear / ride … ----------
  const fits = (c, d) => c.id !== d.id && !c.excl.includes(d.id) && !d.excl.includes(c.id);
  const allThings = () => D.CATEGORIES.flatMap((c) => c.items);
  const thingById = (id) => allThings().find((t) => t.id === id);
  const thingIs = (id) => sp(`thing.is.${id}`, T.thingIs(thingById(id)));
  const thingYes = (id) => sp(`thing.yes.${id}`, T.thingYes(thingById(id)));

  function exCategories(lv) {
    const cats = lv === 0 ? D.CATEGORIES.filter((c) => c.easy) : D.CATEGORIES;
    const c = pickAnswer("categories", cats);
    if (lv === 2 && Math.random() < 0.5) {
      // What doesn't belong? Three from one group and one from another.
      const d = pick(D.CATEGORIES.filter((x) => fits(c, x)));
      const odd = pick(d.items);
      const opts = shuffle([...shuffle(c.items).slice(0, 3), odd]);
      const rest = sp(`cat.rest.${c.id}`, c.rest);
      return choiceRound("categories", {
        ask: [seg.p("oddOne")],
        options: opts.map((o) => ({ id: o.id, html: emo(o.emoji) })),
        answer: odd.id,
        yes: [thingYes(odd.id), rest],
        wrongSay: (id) => [thingIs(id)],
        reveal: [seg.p("here"), thingYes(odd.id), rest],
      });
    }
    const t = pick(c.items);
    const k = lv === 0 ? 1 : 2;
    const distractors = shuffle(cats.filter((x) => fits(c, x)))
      .slice(0, k)
      .map((x) => pick(x.items));
    const opts = shuffle([t, ...distractors]);
    choiceRound("categories", {
      ask: [sp(`cat.ask.${c.id}`, c.ask)],
      options: opts.map((o) => ({ id: o.id, html: emo(o.emoji) })),
      answer: t.id,
      yes: [thingYes(t.id)],
      wrongSay: (id) => [thingIs(id)],
      reveal: [seg.p("here"), thingYes(t.id)],
    });
  }

  // ---------- 7. Feelings ----------
  function exEmotions(lv) {
    const pool = D.EMOTIONS.filter((e) => e.level <= lv);
    const e = pickAnswer("emotions", pool);
    const opts = shuffle([e, ...others(pool, e, lv === 0 ? 1 : 2)]);
    const byId = (id) => D.EMOTIONS.find((x) => x.id === id);
    const story = lv === 2 && Math.random() < 0.5;
    const yes = sp(`feel.yes.${e.id}`, T.feelYes(e));
    choiceRound("emotions", {
      ask: story ? [sp(`feel.story.${e.id}`, e.story), seg.p("howFeel")] : [sp(`feel.ask.${e.id}`, T.feelAsk(e))],
      options: opts.map((o) => ({ id: o.id, html: emo(o.emoji) })),
      answer: e.id,
      yes: [yes],
      wrongSay: (id) => [sp(`feel.is.${id}`, T.feelIs(byId(id)))],
      reveal: [seg.p("here"), yes],
    });
  }

  // ---------- 8. My body ----------
  function exBody(lv) {
    const pool = D.BODY.filter((b) => b.level <= lv);
    const b = pickAnswer("body", pool);
    const byId = (id) => D.BODY.find((x) => x.id === id);
    choiceRound("body", {
      ask: [sp(`body.ask.${b.id}`, T.bodyAsk(b))],
      body: `<div class="kid-wrap">${BODY_SVG}</div>`,
      missCls: "missed",
      answer: b.id,
      yes: [sp(`body.yes.${b.id}`, T.bodyYes(b))],
      wrongSay: (id) => [sp(`body.is.${id}`, T.bodyIs(byId(id)))],
      reveal: [sp(`body.here.${b.id}`, T.bodyHere(b))],
    });
  }

  // ---------- 9. Shadows ----------
  function exShadows(lv) {
    const a = pickAnswer("shadows", D.ANIMALS);
    // Top level: shadows of animals with a similar outline are harder, so no
    // filtering; lower levels avoid near-twins by drawing from fewer.
    const opts = shuffle([a, ...others(D.ANIMALS, a, [1, 2, 3][lv])]);
    const byId = (id) => D.ANIMALS.find((x) => x.id === id);
    const unshade = (el) => el.querySelector(".shadow") && el.querySelector(".shadow").classList.remove("shadow");
    choiceRound("shadows", {
      ask: [sp(`shadow.ask.${a.id}`, T.shadowAsk(a))],
      top: `<div class="target">${emo(a.emoji)}</div>`,
      options: opts.map((o) => ({ id: o.id, html: emo(o.emoji, "shadow") })),
      stageCls: "has-target",
      answer: a.id,
      yes: [sp(`animal.yes.${a.id}`, T.animalYes(a))],
      wrongSay: (id) => [sp(`shadow.is.${id}`, T.shadowIs(byId(id)))],
      onWrong: async (v, el) => unshade(el),
      onRight: async (v, el) => unshade(el),
      onReveal: async (v, el) => unshade(el),
      reveal: [sp(`shadow.here.${a.id}`, T.shadowHere(a))],
    });
  }

  // ---------- 10. Patterns: what comes next? ----------
  const PATTERN_IDS = ["apple", "banana", "star", "flower", "fish", "balloon", "car", "cat", "ball", "duck", "strawberry", "frog"];
  function exPatterns(lv) {
    const type = pick([["AB"], ["AB", "AAB"], ["ABC", "ABB", "AABB"]][lv]);
    const [a, b, c] = shuffle(D.ITEMS.filter((i) => PATTERN_IDS.includes(i.id)));
    const sym = { A: a, B: b, C: c };
    const full = (type.repeat(6)).slice(0, 6).split("").map((ch) => sym[ch]);
    const shown = full.slice(0, 5);
    const ans = full[5];
    const choices = shuffle(lv === 0 ? [a, b] : [a, b, c]);
    const sg = (it) => sp(`sg.${it.id}`, it.sg);
    const yesSeg = sp(`sg.yes.${ans.id}`, T.sgYes(ans));
    const cells = shown.map((it) => `<span class="cell">${emo(it.emoji)}</span>`).join("") + `<span class="cell slot" id="slot">?</span>`;
    // Name the row out loud, lighting each picture.
    async function sayRow(v, withAnswer) {
      const els = $$(".seq .cell");
      const list = withAnswer ? full : shown;
      for (let i = 0; i < list.length; i++) {
        if (v.dead) return;
        els.forEach((e) => e.classList.remove("lit"));
        els[i].classList.add("lit");
        await talk([sg(list[i])]);
      }
      els.forEach((e) => e.classList.remove("lit"));
    }
    const fill = () => {
      const s = $("#slot");
      s.innerHTML = emo(ans.emoji);
      s.classList.add("filled", "pop");
    };
    choiceRound("patterns", {
      ask: [seg.p("whatNext")],
      top: `<div class="seq">${cells}</div>`,
      options: choices.map((o) => ({ id: o.id, html: emo(o.emoji) })),
      stageCls: "has-seq",
      answer: ans.id,
      yes: [yesSeg],
      wrongSay: () => [],
      hint: async (v) => {
        await talk([seg.p("sayTogether")]);
        await sayRow(v, false);
      },
      onRight: async () => fill(),
      onReveal: async (v) => {
        fill();
        await sayRow(v, true);
      },
      reveal: [yesSeg],
    });
  }

  // ---------- 11. Where is it? on / under / next to / in ----------
  function exSpatial(lv) {
    const obj = lv < 2 ? "table" : pick(["table", "box"]);
    const rels = obj === "table" ? (lv === 0 ? ["on", "under"] : ["on", "under", "next"]) : ["in", "on", "next"];
    const pet = pick(D.PLACE_ANIMALS);
    const fresh = rels.filter((r) => `${obj}.${r}` !== recent.spatial);
    const rel = pick(fresh.length ? fresh : rels);
    recent.spatial = `${obj}.${rel}`;
    const g = gender();
    const where = (r) => D.PLACE_OBJECTS[obj][r];
    const nowSay = (r) => sp(`place.now.${pet.id}.${obj}.${r}`, T.placeNow(pet, where(r)));
    const yes = sp(`place.yes.${pet.id}.${obj}.${rel}`, T.placeYes(pet, where(rel)));
    const art = obj === "table" ? TABLE_SVG : BOX_BACK;
    const zones = shuffle(rels)
      .map((r) => `<button class="zone z-${obj}-${r}" data-opt="${r}" aria-label="${r}"></button>`)
      .join("");
    const move = (r) => {
      const p = $("#pet");
      if (p) p.className = `pet at-${obj}-${r}`;
    };
    choiceRound("spatial", {
      ask: [sp(`place.ask.${g}.${pet.id}.${obj}.${rel}`, T.placeAsk[g](pet, where(rel)))],
      body: `<div class="scene scene-${obj}" id="scene">${art}<span class="pet at-wait" id="pet">${pet.emoji}</span>${obj === "box" ? BOX_FRONT : ""}${zones}</div>`,
      missCls: "missed",
      answer: rel,
      yes: [yes],
      wrongSay: (r) => [nowSay(r)],
      onWrong: async (v, el, r) => {
        move(r);
        await wait(450);
      },
      onWrongDone: async () => {
        await wait(300);
        move("wait");
        await wait(400);
      },
      onRight: async () => {
        move(rel);
        await wait(450);
      },
      onReveal: async () => {
        move(rel);
        await wait(450);
      },
      reveal: [seg.p("here"), yes],
      mount() {
        const sc = $("#scene");
        sc.style.setProperty("--u", sc.clientWidth / 100 + "px");
      },
    });
  }

  // ---------- 12. Memory: find the pairs ----------
  function exMemory(lv) {
    const pairs = lv + 2;
    const animals = shuffle(D.ANIMALS.filter((a) => a.easy || lv > 0)).slice(0, pairs);
    const deck = shuffle([...animals, ...animals]);
    const v = roundScreen(
      "memory",
      `<div class="mem n${deck.length}">${deck
        .map((a, i) => `<button class="mcard" data-i="${i}" data-id="${a.id}"><span class="back"></span><span class="face">${emo(a.emoji)}</span></button>`)
        .join("")}</div>`
    );
    const intro = [seg.p("memoryIntro")];
    v.instruction = () => intro;
    let open = [];
    let misses = 0;
    let matched = 0;
    $$(".mcard").forEach((card) =>
      card.addEventListener("click", async () => {
        A.unlock();
        if (v.busy || card.classList.contains("up")) return;
        card.classList.add("up");
        A.sfx.tap();
        const a = D.ANIMALS.find((x) => x.id === card.dataset.id);
        open.push(card);
        if (open.length === 1) return talk([sp(`animal.name.${a.id}`, a.name)]);
        v.busy = true;
        const [c1, c2] = open;
        open = [];
        await talk([sp(`animal.name.${a.id}`, a.name)]);
        if (v.dead) return;
        if (c1.dataset.id === c2.dataset.id) {
          c1.classList.add("matched");
          c2.classList.add("matched");
          A.sfx.chime();
          matched++;
          if (matched === pairs) {
            await talk([seg.p("pair"), { pause: 200 }, seg.praise()]);
            if (!v.dead) roundDone(v, "memory", misses <= pairs ? "ok" : "hint");
            return;
          }
          await talk([seg.p("pair")]);
        } else {
          misses++;
          await wait(700);
          c1.classList.remove("up");
          c2.classList.remove("up");
          await wait(300);
        }
        v.busy = false;
      })
    );
    talk(intro);
  }

  const SKILL_FN = {
    colors: exColors,
    shapes: exShapes,
    compare: exCompare,
    count: exCount,
    animals: exAnimals,
    categories: exCategories,
    emotions: exEmotions,
    body: exBody,
    shadows: exShadows,
    patterns: exPatterns,
    spatial: exSpatial,
    memory: exMemory,
  };

  // ---------- End of session ----------
  function celebrate() {
    session = null;
    const sticker = S.finishSession(D.STICKERS);
    const s = settings();
    show(
      `<div class="confetti">${"<i></i>".repeat(14)}</div>
       <div class="end-guide">${GUIDE}</div>
       <h1>${D.UI.bravo(`<bdi>${esc(s.name)}</bdi>`)}</h1>
       <div class="sticker got big pop">${sticker}</div>
       <button class="round-btn" id="home" aria-label="הביתה">${ICON.home}</button>`,
      "end"
    );
    A.sfx.sticker();
    on("#home", "click", () => {
      A.sfx.tap();
      home();
    });
    talk([seg.p("bravo"), seg.name(), { pause: 200 }, seg.p("gotSticker")]);
  }

  // ---------- Parent gate ----------
  function parentGate() {
    const a = 3 + Math.floor(Math.random() * 7);
    const b = 3 + Math.floor(Math.random() * 7);
    let entry = "";
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map((k) => `<button class="key" data-k="${k}">${k}</button>`).join("");
    show(
      `<div class="topbar"><button class="icon-btn" id="back" aria-label="חזרה">${ICON.close}</button></div>
       <div class="gate">
         <p>להורים: כמה זה</p>
         <div class="q" dir="ltr">${a} × ${b} = <span id="entry">?</span></div>
         <div class="keypad" dir="ltr">${keys}</div>
       </div>`,
      "parent gate-screen"
    );
    on("#back", "click", home);
    $$(".key").forEach((btn) =>
      btn.addEventListener("click", () => {
        const k = btn.dataset.k;
        if (k === "⌫") entry = entry.slice(0, -1);
        else if (k === "✓") {
          if (Number(entry) === a * b) return parentHome();
          entry = "";
          $(".q").classList.add("shake");
          setTimeout(() => $(".q") && $(".q").classList.remove("shake"), 400);
        } else if (entry.length < 3) entry += k;
        $("#entry").textContent = entry || "?";
      })
    );
  }

  // ---------- Parent area ----------
  function voiceStatus() {
    if (D.lang === "en") {
      const enName = A.voiceName("en");
      return `<p>שפת המשחק: <b>English</b></p>` +
        (enName
          ? `<p>קול אנגלי: <b dir="auto">${esc(enName)}</b></p>`
          : `<p class="warn">לא נמצא קול אנגלי במכשיר. באייפון: הגדרות ← נגישות ← תוכן מדובר ← קולות ← English.</p>`);
    }
    return `<p>שפת המשחק: <b>עברית</b></p>
      <p>קול עברי: <b>נועה</b>, קול מוקלט מראש. ההקלטות יורדות ברקע בפעם הראשונה ואחר כך עובדות גם בלי רשת. עד שהן מגיעות מדבר קול המכשיר.</p>
      <p><a href="listen.html" target="_blank" rel="noopener">האזנה לכל ההקלטות</a></p>`;
  }

  function parentHome() {
    const s = settings();
    const p = S.progress();
    const rows = S.SKILLS.map((id) => {
      const k = S.skill(id);
      const info = D.SKILL_INFO[id];
      const pct = k.rounds ? Math.round((k.firstTry / k.rounds) * 100) + "%" : "—";
      const lv = [0, 1, 2].map((l) => `<button type="button" data-l="${l}" class="${k.level === l ? "on" : ""}">${l + 1}</button>`).join("");
      return `<div class="skill-row ${s.skills[id] === false ? "off" : ""}" data-skill="${id}">
        <label class="switch"><input type="checkbox" ${s.skills[id] === false ? "" : "checked"}><span></span></label>
        <div class="skill-main"><b>${D.TOPICS[id].emoji} ${esc(info.title)}</b><small>${esc(info.levels[k.level])} · ${k.rounds} סבבים · ${pct} בניסיון ראשון</small></div>
        <div class="lv seg-ctl">${lv}</div>
      </div>`;
    }).join("");
    show(
      `<div class="parent-page dash">
        <div class="dash-head">
          <h1>אזור הורים</h1>
          <button class="btn small" id="back">חזרה לילד</button>
        </div>
        <div class="card-box">
          <div class="stats">
            <div><b>${p.sessions}</b><span>משחקים שהושלמו</span></div>
            <div><b>${p.stickers.length}</b><span>מדבקות</span></div>
            <div><b>${S.enabledSkills().length}</b><span>נושאים פעילים</span></div>
          </div>
          <p class="muted">הרמות נשמרות בנפרד לכל שפה — עכשיו מוצגות הרמות ב${D.lang === "en" ? "אנגלית" : "עברית"}. כל נושא מתחיל ברמה 1. שלוש תשובות נכונות ברצף בניסיון הראשון — עולים רמה; כשצריך להראות את התשובה — יורדים רמה. אפשר גם לקבוע רמה ידנית.</p>
        </div>
        <h2>נושאים — ${D.lang === "en" ? "English" : "עברית"}</h2>
        <div class="skills">${rows}</div>
        <div class="card-box">${voiceStatus()}</div>
        <button class="btn primary" id="settings">הגדרות</button>
        <button class="btn" id="voices">בדיקת קול — כל המשפטים</button>
        <button class="btn danger" id="reset">איפוס התקדמות</button>
      </div>`,
      "parent"
    );
    on("#back", "click", home);
    on("#settings", "click", () => settingsForm(false));
    on("#voices", "click", voiceCheck);
    on("#reset", "click", () => {
      if (confirm("לאפס את ההתקדמות והמדבקות? ההגדרות יישמרו.")) {
        S.resetProgress();
        parentHome();
      }
    });
    $$(".skill-row").forEach((row) => {
      const id = row.dataset.skill;
      row.querySelector("input").addEventListener("change", (e) => {
        const ns = Object.assign({}, settings(), { skills: Object.assign({}, settings().skills, { [id]: e.target.checked }) });
        S.saveSettings(ns);
        row.classList.toggle("off", !e.target.checked);
      });
      row.querySelectorAll(".lv button").forEach((b) =>
        b.addEventListener("click", () => {
          S.setLevel(id, Number(b.dataset.l));
          parentHome();
        })
      );
    });
  }

  function segCtl(id, options, current) {
    return `<div class="seg-ctl" id="${id}">${options
      .map(([v, label]) => `<button type="button" data-v="${v}" class="${String(v) === String(current) ? "on" : ""}">${label}</button>`)
      .join("")}</div>`;
  }

  function voiceSelect(id, voiceLang, current) {
    const opts = A.voices(voiceLang)
      .map((v) => `<option value="${esc(v.name)}" ${v.name === current ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)}${v.local ? "" : ", רשת"})</option>`)
      .join("");
    return `<select id="${id}"><option value="">אוטומטי</option>${opts}</select>`;
  }

  function settingsForm(isNew) {
    const s = Object.assign(S.newSettings(), S.settings() || {});
    show(
      `<div class="parent-page form">
        <h1>${isNew ? "הגדרות ראשונות" : "הגדרות"}</h1>
        <div class="field"><span>שפת המשחק</span>${segCtl("lang", [["en", "English"], ["he", "עברית"]], s.lang)}
          <span class="sub">השפה שבה הינשוף מדבר אל הילד. אזור ההורים נשאר בעברית.</span></div>
        <label class="field"><span>שם הילד</span><input type="text" id="name" value="${esc(s.name)}" maxlength="20" autocomplete="off"></label>
        <div class="field" id="gender-field"><span>פנייה (בעברית)</span>${segCtl("gender", [["m", "בן — בּוֹא, שִׂים"], ["f", "בת — בּוֹאִי, שִׂימִי"]], s.gender)}</div>
        <div class="field"><span id="rate-label">קצב דיבור</span>
          <div class="rate-row"><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${s.rate}"><button type="button" class="btn small" id="try">נסו</button></div>
          <span class="sub" id="rate-en">לילדים בני 3 עדיף קצב איטי.</span>
          <span class="sub" id="rate-he">בעברית מדבר הקול המוקלט נועה, בקצב קבוע ונוח לילדים. הקצב כאן הוא לאנגלית.</span></div>
        <div class="field" id="voiceEn-field"><span>קול אנגלי</span>${voiceSelect("voiceEn", "en", s.voiceEn)}</div>
        <p class="error" id="err" hidden></p>
        <button class="btn primary" id="save">שמירה</button>
        ${isNew ? "" : `<button class="btn" id="cancel">ביטול</button>`}
      </div>`,
      "parent"
    );
    // Only the fields for the chosen language are shown.
    const showLangFields = () => {
      const l = $("#lang .on").dataset.v;
      $("#gender-field").hidden = l !== "he";
      $("#rate").hidden = $("#rate-en").hidden = l !== "en";
      $("#rate-he").hidden = l !== "he";
      $("#rate-label").textContent = l === "he" ? "קול" : "קצב דיבור";
      $("#voiceEn-field").hidden = l !== "en";
    };
    ["#gender", "#lang"].forEach((id) =>
      $$(`${id} button`).forEach((b) =>
        b.addEventListener("click", () => {
          $$(`${id} button`).forEach((x) => x.classList.remove("on"));
          b.classList.add("on");
          showLangFields();
        })
      )
    );
    showLangFields();
    const read = () => ({
      name: $("#name").value.trim(),
      lang: $("#lang .on").dataset.v,
      gender: $("#gender .on").dataset.v,
      rate: Number($("#rate").value),
      voiceHe: s.voiceHe || "",
      voiceEn: $("#voiceEn").value,
      skills: s.skills,
    });
    on("#try", "click", () => {
      A.unlock();
      const f = read();
      A.setRate(f.rate);
      A.setVoices({ he: f.voiceHe, en: f.voiceEn });
      const was = D.lang;
      setLang(f.lang);
      const c = D.COLORS[0];
      A.say([seg.p("hello", f.gender), seg.p("letsPlay", f.gender), sp(`color.ask.${c.id}`, T.colorAsk(c))]);
      setLang(was);
    });
    on("#cancel", "click", () => {
      applySettings();
      parentHome();
    });
    on("#save", "click", () => {
      const f = read();
      if (!f.name) {
        const err = $("#err");
        err.textContent = "צריך שם — הינשוף פונה אל הילד בשמו.";
        err.hidden = false;
        $("#name").focus();
        return;
      }
      S.saveSettings(f);
      applySettings();
      isNew ? home() : parentHome();
    });
  }

  // Every phrase the game can say, each with a play button, so a parent can
  // hear what the device voice does with the niqqud.
  function allPhrases(g) {
    const rows = [];
    const section = (title) => rows.push({ title });
    const add = (s) => rows.push({ seg: s });

    section("משפטים קבועים");
    Object.keys(D.PHRASES).forEach((k) => {
      const v = D.PHRASES[k];
      if (k === "praise") v.forEach((t, i) => add(sp("p.praise." + i, t)));
      else if (typeof v === "string") add(seg.p(k));
      else ["m", "f"].forEach((gg) => add(seg.p(k, gg)));
    });
    section("נושאים");
    S.SKILLS.forEach((id) => add(seg.topic(id)));
    section("🎨 צבעים");
    D.COLORS.forEach((c) => {
      add(sp(`color.ask.${c.id}`, T.colorAsk(c)));
      add(sp(`color.is.${c.id}`, T.colorIs(c)));
      add(sp(`color.yes.${c.id}`, T.colorYes(c)));
      add(sp(`color.here.${c.id}`, T.colorHere(c)));
    });
    section("🔺 צורות");
    D.SHAPES.forEach((s) => {
      add(sp(`shape.ask.${s.id}`, T.shapeAsk(s)));
      add(sp(`shape.is.${s.id}`, T.shapeIs(s)));
      add(sp(`shape.yes.${s.id}`, T.shapeYes(s)));
      add(sp(`shape.here.${s.id}`, T.shapeHere(s)));
    });
    section("🔢 ספירה");
    for (let n = 1; n <= 10; n++) add(seg.num(n));
    ["m", "f"].forEach((ig) => add(sp("already." + ig, D.ALREADY[ig])));
    section("🐘 גדול וקטן, ארוך וקצר");
    [true, false].forEach((l) => {
      add(sp(`snake.ask.${l ? "long" : "short"}`, T.snakeAsk(l)));
      add(sp(`snake.is.${l ? "long" : "short"}`, T.snakeIs(l)));
    });
    D.ITEMS.forEach((it) => {
      section(`${it.emoji} ${it.pl}`);
      add(sp(`count.ask.${it.id}`, T.howMany(it)));
      for (let n = 1; n <= 8; n++) add(sp(`count.total.${it.id}.${n}`, T.total(it, n)));
      ["big", "small", "biggest", "smallest"].forEach((w) => {
        add(sp(`size.ask.${it.id}.${w}`, T.sizeAsk(it, w)));
        add(sp(`size.is.${it.id}.${w}`, T.sizeIs(it, w)));
      });
      add(sp(`more.ask.${it.id}.more`, T.moreAsk(it, true)));
      add(sp(`more.ask.${it.id}.less`, T.moreAsk(it, false)));
      for (let n = 1; n <= 6; n++) add(sp(`qty.here.${it.id}.${n}`, T.hereQty(it, n)));
      add(sp(`sg.${it.id}`, it.sg));
    });
    section("🐶 חיות וצללים");
    D.ANIMALS.forEach((a) => {
      add(sp(`animal.name.${a.id}`, a.name));
      add(sp(`animal.ask.${a.id}`, T.animalAsk(a)));
      add(sp(`animal.is.${a.id}`, T.animalIs(a)));
      add(sp(`animal.yes.${a.id}`, T.animalYes(a)));
      if (a.sound) {
        add(sp(`animal.sound.ask.${a.id}`, T.soundAsk(a)));
        add(sp(`animal.sound.yes.${a.id}`, T.soundYes(a)));
      }
      add(sp(`shadow.ask.${a.id}`, T.shadowAsk(a)));
      add(sp(`shadow.is.${a.id}`, T.shadowIs(a)));
      add(sp(`shadow.here.${a.id}`, T.shadowHere(a)));
    });
    section("🧺 מה מתאים");
    D.CATEGORIES.forEach((c) => {
      add(sp(`cat.ask.${c.id}`, c.ask));
      add(sp(`cat.rest.${c.id}`, c.rest));
      c.items.forEach((t) => {
        add(sp(`thing.is.${t.id}`, T.thingIs(t)));
        add(sp(`thing.yes.${t.id}`, T.thingYes(t)));
      });
    });
    section("😊 רגשות");
    D.EMOTIONS.forEach((e) => {
      add(sp(`feel.ask.${e.id}`, T.feelAsk(e)));
      add(sp(`feel.is.${e.id}`, T.feelIs(e)));
      add(sp(`feel.yes.${e.id}`, T.feelYes(e)));
      add(sp(`feel.story.${e.id}`, e.story));
    });
    section("🖐️ הגוף שלי");
    D.BODY.forEach((b) => {
      add(sp(`body.ask.${b.id}`, T.bodyAsk(b)));
      add(sp(`body.is.${b.id}`, T.bodyIs(b)));
      add(sp(`body.yes.${b.id}`, T.bodyYes(b)));
      add(sp(`body.here.${b.id}`, T.bodyHere(b)));
    });
    section("📦 עַל וּמִתַּחַת");
    D.PLACE_ANIMALS.forEach((a) =>
      Object.keys(D.PLACE_OBJECTS).forEach((obj) =>
        Object.keys(D.PLACE_OBJECTS[obj]).forEach((r) => {
          const w = D.PLACE_OBJECTS[obj][r];
          add(sp(`place.ask.${g}.${a.id}.${obj}.${r}`, T.placeAsk[g](a, w)));
          add(sp(`place.now.${a.id}.${obj}.${r}`, T.placeNow(a, w)));
          add(sp(`place.yes.${a.id}.${obj}.${r}`, T.placeYes(a, w)));
        })
      )
    );
    return rows;
  }

  function voiceCheck() {
    const g = gender();
    const rows = allPhrases(g);
    const list = [];
    const html = rows
      .map((r) => {
        if (r.title) return `<h2>${esc(r.title)}</h2>`;
        list.push(r.seg);
        return `<button class="voice-row" data-k="${list.length - 1}">${ICON.speaker}<span dir="auto">${esc(r.seg.text)}</span><small>${esc(r.seg.key)}</small></button>`;
      })
      .join("");
    show(
      `<div class="parent-page">
        <div class="dash-head"><h1>בדיקת קול</h1><button class="btn small" id="back">חזרה</button></div>
        <p class="muted">כל משפט מושמע בקול של המכשיר, בשפת המשחק הנוכחית (${D.lang === "en" ? "English" : "עברית"})${D.lang === "he" ? `. הפנייה לפי ההגדרה הנוכחית (${g === "f" ? "בת" : "בן"})` : ""}.</p>
        <div class="voice-list">${html}</div>
      </div>`,
      "parent"
    );
    on("#back", "click", parentHome);
    $$(".voice-row").forEach((b) =>
      b.addEventListener("click", () => {
        A.unlock();
        A.say([list[Number(b.dataset.k)]]);
      })
    );
  }

  App.debug.allPhrases = allPhrases;
  // Plays a fixed list of skills as one session (for demos and tests).
  App.debug.session = (plan) => {
    session = { round: 0, plan };
    nextRound();
  };

  // Start once the splash is gone (or right away if there is none).
  if (document.getElementById("splash")) document.addEventListener("sugi-splash-done", start, { once: true });
  else start();
})();
