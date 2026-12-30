/* The recorded Hebrew voice, with the real js/voice.js and js/player.js, in
 * Chromium and WebKit:
 *   node tests/voice.cjs
 * It serves the game itself, and stops serving it to test offline play.
 * Also runs tools/voice/missing.mjs (every line has a clip and niqqud) and
 * checks that tools/voice/lines.json still matches the game's lines. */
const path = require("path");
const fs = require("fs");
const { execFile } = require("child_process");
const runNode = (...args) =>
  new Promise((ok, no) => execFile("node", args, { env: { ...process.env, BASE } }, (e, out, err) => (process.stdout.write(out + err), e ? no(e) : ok())));
const http = require("http");
const { chromium, webkit } = require("playwright");

const PORT = 8093;
const BASE = `http://localhost:${PORT}/`;
const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
let published = null; // a clips.json "published" in place of the real one
const server = http.createServer((req, res) => {
  if (published && req.url.startsWith("/voice/clips.json")) return res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" }).end(published);
  let f = path.join(ROOT, decodeURIComponent(new URL(req.url, BASE).pathname));
  if (f.endsWith(path.sep)) f = path.join(f, "index.html");
  if (!f.startsWith(ROOT)) return res.writeHead(403).end();
  fs.readFile(f, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" }).end(data);
  });
});
const serve = () => new Promise((r) => server.listen(PORT, r));
const unplug = () => new Promise((r) => (server.close(r), server.closeAllConnections()));
const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, "voice", "clips.json"), "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(cond, msg) {
  if (!cond) throw new Error("FAILED: " + msg);
  console.log("  ok -", msg);
}

// Logs every play() of a media element and every use of the device's voice.
const SPY = () => {
  window.__media = [];
  window.__device = [];
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const src = this.src;
    const e = { src: src.slice(0, 5), playing: false, ended: false, paused: false, error: null };
    window.__media.push(e);
    this.__now = e;
    const mine = () => this.src === src;
    this.addEventListener("playing", () => mine() && (e.playing = true));
    this.addEventListener("ended", () => mine() && (e.ended = true));
    return play.call(this).catch((x) => {
      e.error = String(x);
      throw x;
    });
  };
  const pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function () {
    if (this.__now && !this.ended && !this.paused) this.__now.paused = true;
    return pause.call(this);
  };
  if (window.speechSynthesis) {
    const speak = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => (u.text.trim() && window.__device.push(u.text), speak(u));
  }
};

const clips = (page) => page.evaluate(() => window.__media.filter((m) => m.src === "blob:"));

async function run(type, name) {
  console.log(name);
  const browser = await type.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 } });
  await ctx.addInitScript(SPY);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(BASE);
  // Headless WebKit can leave a service worker installing for good when the
  // page reloads during its first install, so let it finish first.
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
  await page.evaluate(() => {
    const S = window.App.store;
    S.saveSettings(Object.assign(S.newSettings(), { name: "נועה", lang: "he", gender: "f" }));
  });
  await page.reload();
  const packs = Object.values(LIST.packs);
  await page.waitForFunction(
    async (files) => {
      const keys = await (await caches.open("hebrew-voice")).keys();
      return files.every((f) => keys.some((k) => k.url.endsWith("/" + f)));
    },
    packs,
    { timeout: 60000, polling: 500 }
  );
  check(true, `all ${packs.length} voice packs load in the background`);

  // A line plays after the first tap.
  await page.click("#splash");
  await page.waitForFunction(() => window.__media.some((m) => m.src === "blob:" && m.playing), null, { timeout: 15000 });
  check(true, "after the first tap the greeting plays as a recorded clip");
  await page.waitForFunction(() => window.__media.some((m) => m.src === "blob:" && m.ended), null, { timeout: 15000 });
  check(true, "the clip plays to its end");
  check((await page.evaluate(() => window.__device)).length === 0, "the device's voice is not used");

  // A new line stops the old one.
  await sleep(500);
  const before = (await clips(page)).length;
  const [first, second] = await page.evaluate(async () => {
    const say = (t) => window.App.audio.say([{ key: "x", text: t, lang: "he" }]);
    const a = say("בּוֹאִי נִסְפֹּר יַחַד.");
    await new Promise((r) => setTimeout(r, 350));
    const b = say("כׇּל הַכָּבוֹד!");
    return [await a, await b];
  });
  const after = (await clips(page)).slice(before);
  check(first === false && second === true, "the first line reports it was cut off, the second ran to the end");
  check(after.length === 2 && after[0].paused && !after[0].ended && after[1].ended, "a new line stops the clip that was playing");

  // A line made of two segments is one sound with no gap.
  const n = (await clips(page)).length;
  await page.evaluate(() => window.App.audio.say([{ text: "כׇּל הַכָּבוֹד!", lang: "he" }, { text: "קִבַּלְתְּ מַדְבֵּקָה!", lang: "he" }]));
  check((await clips(page)).length === n + 1, "Hebrew segments in a row play as one clip");

  // It speaks offline: the site is no longer served.
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
  await unplug();
  await page.reload();
  await page.click("#splash");
  await page.waitForFunction(() => window.__media.some((m) => m.src === "blob:" && m.ended), null, { timeout: 15000 });
  check(true, "offline, after a reload, the greeting still plays as a recorded clip");
  await page.click("#play");
  await page.waitForSelector(".stage");
  await page.waitForFunction(() => window.__media.filter((m) => m.src === "blob:" && m.ended).length >= 2, null, { timeout: 15000 });
  check((await page.evaluate(() => window.__device)).length === 0, "offline, a round's question plays as a clip too");
  await serve();

  // listen.html lists every clip, and shows new and changed ones after an update.
  await page.goto(BASE + "listen.html");
  await page.waitForSelector(".line", { state: "attached" });
  const rows = await page.$$eval(".line", (r) => r.length);
  check(rows === Object.keys(LIST.clips).length, `listen.html lists all ${rows} clips`);
  await page.click("#groups summary");
  await page.click("#groups details[open] .line .say");
  await page.waitForFunction(() => window.__media.some((m) => m.src === "blob:" && m.playing), null, { timeout: 15000 });
  await page.waitForSelector(".line.heard", { state: "attached", timeout: 15000 });
  check(true, "listen.html plays a line and marks it heard");
  // An update: the line just heard was made again, and a line was added.
  const changed = await page.$eval(".line.heard .say", (b) => b.textContent);
  const updated = JSON.parse(JSON.stringify(LIST));
  updated.clips["שׁוּרָה חֲדָשָׁה"] = LIST.clips[changed];
  updated.clips[changed] = [...LIST.clips[changed].slice(0, 3), "new00000"];
  published = JSON.stringify(updated);
  await page.reload();
  await page.waitForSelector(".line", { state: "attached" });
  const fresh = await page.$eval("#groups details", (d) => [d.querySelector("summary").textContent, [...d.querySelectorAll(".say")].map((b) => b.textContent)]);
  check(fresh[0].startsWith("תוקן או חדש") && fresh[1].includes("שׁוּרָה חֲדָשָׁה") && fresh[1].includes(changed), "after an update listen.html shows the new and the changed line first");

  published = null;
  check(!errors.length, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
}

(async () => {
  await serve();
  await runNode(path.join(ROOT, "tools/voice/missing.mjs"));
  await runNode(path.join(ROOT, "tools/voice/export-lines.cjs"), "--check");
  await run(chromium, "Chromium");
  await run(webkit, "WebKit");
  await unplug();
  console.log("ALL PASSED");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
