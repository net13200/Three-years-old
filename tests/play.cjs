/* End-to-end play-through with a mocked speechSynthesis.
 *
 *   npx http-server -p 8080 -c-1 -s &   (from the repo root)
 *   node tests/play.cjs [out-dir]
 *
 * Plays every skill at every level on the right path, the wrong-answer path
 * for a few skills, a full mixed session to the sticker, the parent area,
 * every phrase in the voice check, and finally reloads offline.
 * The recorded Hebrew voice (js/player.js) is replaced by a stub that logs each
 * line; at the end every Hebrew line said during the run must have a clip in
 * voice/clips.json. tests/voice.cjs tests the real player. */
const path = require("path");
let pw;
try {
  pw = require("playwright");
} catch (_) {
  pw = require("/opt/node22/lib/node_modules/playwright");
}
const { chromium, devices } = pw;

const BASE = process.env.BASE || "http://localhost:8080/";
const OUT = process.argv[2] || path.join(__dirname, "out");
require("fs").mkdirSync(OUT, { recursive: true });

// Fake voices: every utterance "ends" ~15 ms later and is logged.
const MOCK = () => {
  window.__said = [];
  const voices = [{ name: "Carmit", lang: "he-IL", localService: true, default: true }];
  let pending = [];
  window.SpeechSynthesisUtterance = function (text) {
    this.text = text;
  };
  const synth = {
    speak(u) {
      if (u.text.trim()) window.__said.push({ text: u.text, lang: u.lang });
      const t = setTimeout(() => {
        pending = pending.filter((x) => x !== t);
        u.onend && u.onend();
      }, 15);
      pending.push(t);
    },
    cancel() {
      pending.forEach(clearTimeout);
      pending = [];
    },
    getVoices: () => voices,
    addEventListener() {},
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
};

// Stands in for the kit's js/player.js: logs each Hebrew text, "ends" ~15 ms later.
const PLAYER_STUB = `
  let turn = 0;
  export function unlock() {}
  export function hush() { turn++; }
  export async function say(texts) {
    hush();
    const mine = turn;
    for (const t of [texts].flat()) {
      window.__said.push({ text: t, lang: "he-IL" });
      window.__hear && window.__hear(t);
    }
    await new Promise((r) => setTimeout(r, 15));
    return mine === turn;
  }`;

const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(cond, msg) {
  if (!cond) throw new Error("FAILED: " + msg);
  console.log("  ok -", msg);
}
const PRAISE = ["כׇּל הַכָּבוֹד!", "יָפֶה מְאוֹד!", "מְצֻיָּן!", "נָכוֹן!", "יוֹפִי!", "Well done!", "Very good!", "Great job!", "That's right!", "Awesome!"];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 12 Pro"], deviceScaleFactor: 1 });
  await ctx.addInitScript(MOCK);
  await ctx.route("**/js/player.js", (r) => r.fulfill({ contentType: "text/javascript", body: PLAYER_STUB }));
  const page = await ctx.newPage();
  const heardSet = new Set(); // every Hebrew text said, kept across reloads
  await page.exposeFunction("__hear", (t) => heardSet.add(t));
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));

  const said = () => page.evaluate(() => window.__said.map((s) => s.text));
  const clearSaid = () => page.evaluate(() => (window.__said = []));
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + ".png") });
  const answer = () => page.evaluate(() => window.App.debug.answer);
  const dotsOn = () => page.evaluate(() => document.querySelectorAll(".dots i.on").length);
  const skillOf = () => page.evaluate(() => document.querySelector(".stage").dataset.skill);
  const waitSaid = (fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, { timeout });
  const praised = () => waitSaid((p) => window.__said.some((s) => p.includes(s.text)), PRAISE);

  // Wins the round on screen; returns once the next round (or the end) shows.
  async function winRound() {
    const before = await dotsOn();
    const skill = await skillOf();
    if (skill === "memory") {
      const ids = await page.$$eval(".mcard", (cs) => cs.map((c) => c.dataset.id));
      const done = new Set();
      for (let i = 0; i < ids.length; i++) {
        if (done.has(i)) continue;
        const j = ids.findIndex((id, k) => k !== i && id === ids[i]);
        await page.click(`.mcard[data-i="${i}"]`);
        await sleep(60);
        await page.click(`.mcard[data-i="${j}"]`);
        done.add(i).add(j);
        await page.waitForFunction(() => !document.querySelector(".mcard.up:not(.matched)"), null, { timeout: 8000 });
        await sleep(120);
      }
    } else {
      if (skill === "count") {
        for (const it of await page.$$(".item")) {
          await it.click();
          await sleep(40);
        }
      }
      const id = await answer();
      await page.click(skill === "body" ? `[data-opt="${id}"] .hit` : `[data-opt="${id}"]`);
    }
    await praised();
    await page.waitForFunction((b) => document.querySelectorAll(".dots i.on").length > b || document.querySelector(".screen.end"), before, { timeout: 15000 });
  }

  await page.goto(BASE);
  await page.click("#splash");
  await page.waitForSelector(".welcome");
  await shot("01-welcome");
  await page.click("#go");
  check(await page.$eval('#lang .on', (b) => b.dataset.v) === "en", "English is the default language");
  check(await page.$eval('#gender-field', (e) => e.hidden), "boy/girl choice is hidden in English");
  await page.click('#lang button[data-v="he"]');
  await page.fill("#name", "נועה");
  await page.click('#gender button[data-v="f"]');
  await shot("02-settings");
  await page.click("#save");
  await page.waitForSelector("#play");
  await sleep(600);
  await shot("03-home");
  check(!(await said()).includes("נועה"), "a typed name is shown, not spoken, in Hebrew");
  check(await page.$eval(".bubble", (b) => b.textContent.includes("נועה")), "the bubble greets the child by name");
  check((await said()).includes("בּוֹאִי נְשַׂחֵק!"), "girl form: בּוֹאִי נְשַׂחֵק");
  check((await page.$$(".topic")).length === 12, "12 topic tiles on the home screen");

  // ---------- Every skill, every level ----------
  const skills = await page.evaluate(() => window.App.store.SKILLS);
  for (const skill of skills) {
    console.log(skill);
    for (let lv = 0; lv < 3; lv++) {
      await page.evaluate(([s, l]) => window.App.store.setLevel(s, l), [skill, lv]);
      await clearSaid();
      await page.click(`.topic[data-skill="${skill}"]`);
      await page.waitForSelector(`.stage.ex-${skill}`, { timeout: 8000 });
      await sleep(250);
      await shot(`skill-${skill}-${lv + 1}`);
      // Every tap target is big enough for a 3-year-old.
      const small = await page.$$eval(".opt, .mcard, .zone, .item", (els) =>
        els.map((e) => e.getBoundingClientRect()).filter((r) => r.width < 60 || r.height < 60).length
      );
      check(small === 0, `${skill} L${lv + 1}: all targets ≥ 60px`);
      // Nothing spills off the screen.
      const off = await page.evaluate(() =>
        [...document.querySelectorAll(".opt, .mcard, .zone, .item, .kid, .seq, .target, .scene")].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < 0;
        }).length
      );
      check(off === 0, `${skill} L${lv + 1}: everything fits on screen`);
      const ask = await said();
      check(ask.length > 1 && ask.every((t) => t.trim()), `${skill} L${lv + 1}: asked "${ask.slice(1).join(" ")}"`);
      await clearSaid();
      await winRound();
      check((await dotsOn()) === 2, `${skill} L${lv + 1}: right answer → next round`);
      await page.click("#close");
      await page.waitForSelector("#play");
    }
  }

  // ---------- Wrong answers ----------
  console.log("wrong-answer path");
  const goTopic = async (skill, lv) => {
    await page.evaluate(([s, l]) => window.App.store.setLevel(s, l), [skill, lv]);
    await page.click(`.topic[data-skill="${skill}"]`);
    await page.waitForSelector(`.stage.ex-${skill}`);
    await sleep(200);
    await clearSaid();
  };
  const wrongIds = () => page.evaluate(() => [...document.querySelectorAll("[data-opt]")].map((e) => e.dataset.opt).filter((id) => id !== window.App.debug.answer));

  // Colors L2 (4 balloons): wrong, wrong → shown, level drops.
  await goTopic("colors", 1);
  let w = await wrongIds();
  await page.click(`[data-opt="${w[0]}"]`);
  await waitSaid(() => window.__said.filter((s) => s.text.startsWith("אֵיפֹה")).length >= 1 && window.__said.some((s) => s.text.startsWith("זֶה בָּלוֹן")));
  check(true, "colors: first wrong → names the tapped color, asks again");
  await shot("20-colors-wrong");
  await page.click(`[data-opt="${w[1]}"]`);
  await waitSaid(() => window.__said.some((s) => s.text.startsWith("הִנֵּה הַבָּלוֹן")));
  await shot("21-colors-reveal");
  check(true, "colors: second wrong → shows the right balloon");
  await page.waitForFunction(() => document.querySelectorAll(".dots i.on").length === 2, null, { timeout: 10000 });
  check((await page.evaluate(() => window.App.store.level("colors"))) === 0, "colors: level goes down after the answer is shown");
  await page.click("#close");
  await page.waitForSelector("#play");

  // Counting: wrong → count together → right.
  await goTopic("count", 1);
  w = await wrongIds();
  await page.click(`[data-opt="${w[0]}"]`);
  await waitSaid(() => window.__said.some((s) => s.text === "בּוֹאִי נִסְפֹּר יַחַד.") && window.__said.filter((s) => s.text.startsWith("כַּמָּה")).length >= 1);
  await waitSaid(() => window.__said.filter((s) => s.text.startsWith("כַּמָּה")).length >= 1 && window.__said[window.__said.length - 1].text.startsWith("כַּמָּה"));
  check(true, "count: first wrong → counts together, asks again");
  await shot("22-count-hint");
  await page.click(`[data-opt="${await answer()}"]`);
  await praised();
  check(true, "count: then right");
  await page.click("#close");
  await page.waitForSelector("#play");

  // Body: tapping another part names it.
  await goTopic("body", 1);
  w = await wrongIds();
  const box = await (await page.$(`[data-opt="${w[0]}"] .hit`)).boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await waitSaid(() => window.__said.some((s) => /^(זֶה|זֹאת|אֵלֶּה) /.test(s.text)));
  check(true, "body: wrong part is named");
  await page.click("#close");
  await page.waitForSelector("#play");

  // Spatial: the pet goes where it was put, then comes back.
  await goTopic("spatial", 1);
  w = await wrongIds();
  await page.click(`[data-opt="${w[0]}"]`);
  await waitSaid(() => window.__said.some((s) => s.text.startsWith("עַכְשָׁיו")));
  await shot("23-spatial-wrong");
  check(true, "spatial: wrong place → 'now the … is …'");
  await page.click("#close");
  await page.waitForSelector("#play");

  // Patterns: wrong → the row is said together.
  await goTopic("patterns", 1);
  w = await wrongIds();
  await page.click(`[data-opt="${w[0]}"]`);
  await waitSaid(() => window.__said.some((s) => s.text === "בּוֹאִי נַגִּיד יַחַד.") && window.__said[window.__said.length - 1].text === "מָה בָּא אַחַר כָּךְ?");
  check(true, "patterns: wrong → says the row together, asks again");
  await page.click("#close");
  await page.waitForSelector("#play");

  // ---------- A full mixed session ----------
  console.log("mixed session");
  await page.click("#play");
  const seen = new Set();
  for (let r = 0; r < 6; r++) {
    await page.waitForSelector(".stage");
    await sleep(150);
    seen.add(await skillOf());
    await winRound();
  }
  check(seen.size === 6, `mixed session: 6 different skills (${[...seen].join(", ")})`);
  await page.waitForSelector(".screen.end", { timeout: 15000 });
  await sleep(900);
  await shot("30-celebrate");
  check((await said()).some((t) => t.includes("כׇּל הַכָּבוֹד")), "celebration praises");
  check((await page.evaluate(() => window.App.store.progress().stickers.length)) === 1, "got a sticker");

  // ---------- Parent area ----------
  console.log("parent area");
  await page.click("#home");
  await page.waitForSelector("#lock");
  const lock = await (await page.$("#lock")).boundingBox();
  await page.mouse.move(lock.x + lock.width / 2, lock.y + lock.height / 2);
  await page.mouse.down();
  await sleep(1400);
  await page.mouse.up();
  await page.waitForSelector(".gate");
  const q = await page.$eval(".q", (e) => e.textContent);
  const [a, b] = q.match(/\d+/g).map(Number);
  for (const d of String(a * b)) await page.click(`.key[data-k="${d}"]`);
  await page.click('.key[data-k="✓"]');
  await page.waitForSelector(".dash");
  await shot("40-parent");
  check((await page.$$(".skill-row")).length === 12, "parent area lists 12 skills");
  // Turn memory off: it disappears from home.
  await page.click('.skill-row[data-skill="memory"] .switch input');
  await page.click('.skill-row[data-skill="shapes"] .lv button[data-l="2"]');
  await page.waitForSelector('.skill-row[data-skill="shapes"] .lv button.on[data-l="2"]');
  check((await page.evaluate(() => window.App.store.level("shapes"))) === 2, "parent can set a level");
  await page.click("#voices");
  await page.waitForSelector(".voice-row");
  const rows = await page.$$(".voice-row");
  check(rows.length > 600, `voice check lists ${rows.length} phrases`);
  const keys = await page.$$eval(".voice-row small", (els) => els.map((e) => e.textContent));
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  check(dup.length === 0, "every phrase key is unique" + (dup.length ? ": " + dup.slice(0, 5).join(", ") : ""));
  const texts = await page.$$eval(".voice-row span", (els) => els.map((e) => e.textContent));
  check(texts.every((t) => t && !t.includes("undefined") && /[\u05B0-\u05C7]/.test(t)), "every phrase has text with niqqud");
  await shot("41-voice-check");
  await clearSaid();
  await rows[0].click();
  await sleep(100);
  check((await said()).length === 1, "voice check plays a phrase");
  await page.click("#back");
  await page.click("#back");
  await page.waitForSelector("#play");
  check(!(await page.$('.topic[data-skill="memory"]')), "a skill turned off is not on the home screen");

  // ---------- English ----------
  console.log("english");
  const openParent = async () => {
    const lb = await (await page.$("#lock")).boundingBox();
    await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2);
    await page.mouse.down();
    await sleep(1400);
    await page.mouse.up();
    await page.waitForSelector(".gate");
    const qq = await page.$eval(".q", (e) => e.textContent);
    const [x, y] = qq.match(/\d+/g).map(Number);
    for (const d of String(x * y)) await page.click(`.key[data-k="${d}"]`);
    await page.click('.key[data-k="✓"]');
    await page.waitForSelector(".dash");
  };
  await openParent();
  await page.click("#settings");
  await page.click('#lang button[data-v="en"]');
  await page.click("#save");
  await page.waitForSelector(".dash");
  await page.click("#back");
  await page.waitForSelector("#play");
  await sleep(600);
  await shot("50-home-en");
  check((await page.$eval(".bubble", (e) => e.textContent)) === "Hello נועה!", "English greeting bubble");
  check((await page.evaluate(() => window.App.store.level("shapes"))) === 0, "English levels start at level 1, separately");
  check((await page.evaluate(() => window.App.store.skill("shapes", "he").level)) === 2, "Hebrew levels are kept");
  check(await page.$eval(".bubble bdi", (e) => e.textContent === "נועה"), "the name is isolated, so the ! stays at the end");
  check((await said()).includes("Let's play!"), "the owl speaks English");
  check((await page.$eval("#app", (e) => e.dir)) === "ltr", "English screens run left to right");
  const HEB = /[\u0590-\u05FF]/;
  await page.evaluate(() => {
    const s = window.App.store.settings();
    window.App.store.saveSettings(Object.assign({}, s, { skills: Object.assign({}, s.skills, { memory: true }) }));
  });
  await page.reload();
  await page.click("#splash");
  await page.waitForSelector("#play");
  for (const skill of skills) {
    for (const lv of [0, 2]) {
      await page.evaluate(([sk, l]) => window.App.store.setLevel(sk, l), [skill, lv]);
      await clearSaid();
      await page.click(`.topic[data-skill="${skill}"]`);
      await page.waitForSelector(`.stage.ex-${skill}`, { timeout: 8000 });
      await sleep(250);
      if (lv === 2) await shot(`en-${skill}`);
      const ask = (await said()).slice(1);
      check(ask.length > 0 && ask.every((t) => !HEB.test(t)), `${skill} L${lv + 1} in English: "${ask.join(" ")}"`);
      await clearSaid();
      await winRound();
      const after = await said();
      check(after.every((t) => !HEB.test(t)), `${skill} L${lv + 1}: answer phrases in English too` + JSON.stringify(after.filter((t) => HEB.test(t))));
      await page.click("#close");
      await page.waitForSelector("#play");
    }
  }
  await openParent();
  await page.click("#voices");
  await page.waitForSelector(".voice-row");
  const enKeys = await page.$$eval(".voice-row small", (els) => els.map((e) => e.textContent));
  const enTexts = await page.$$eval(".voice-row span", (els) => els.map((e) => e.textContent));
  check(enKeys.length > 600 && enKeys.every((k) => k.startsWith("en.")), `English voice check lists ${enKeys.length} phrases, keys start with en.`);
  check(new Set(enKeys).size === enKeys.length, "English phrase keys are unique");
  const bad = enTexts.filter((t) => !t || HEB.test(t) || t.includes("undefined") || t.includes("null"));
  check(bad.length === 0, "every English phrase is English" + (bad.length ? ": " + bad.slice(0, 5).join(" | ") : ""));
  require("fs").writeFileSync(path.join(OUT, "english-phrases.txt"), enTexts.join("\n"));
  await page.click("#back");
  await page.click("#back");
  await page.waitForSelector("#play");

  // ---------- Offline ----------
  console.log("offline");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await sleep(500);
  await ctx.setOffline(true);
  await page.reload();
  await page.click("#splash");
  await page.waitForSelector("#play", { timeout: 8000 });
  check(true, "reloads with the network off");
  await ctx.setOffline(false);

  // Every Hebrew line said in the run has a recorded clip.
  const heard = [...heardSet];
  const clips = JSON.parse(require("fs").readFileSync(path.join(__dirname, "..", "voice", "clips.json"), "utf8")).clips;
  const { find } = await import(require("url").pathToFileURL(path.join(__dirname, "..", "js", "voice.js")).href);
  const none = heard.filter((t) => !find(clips, t));
  check(heard.length > 100 && !none.length, `all ${heard.length} Hebrew lines said in the run have a clip` + (none.length ? ": " + none.join(" | ") : ""));

  check(errors.length === 0, "no page or console errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
  console.log("ALL PASSED");
})().catch((e) => {
  console.error(e);
  if (errors.length) console.error(errors);
  process.exit(1);
});
