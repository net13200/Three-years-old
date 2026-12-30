/* Writes tools/voice/lines.json from the game itself: every Hebrew line that
 * allPhrases() lists, in both forms of address, packed by topic.
 *   npx http-server -p 8080 -c-1 -s &      (from the repo root)
 *   node tools/voice/export-lines.cjs        then build.py records what is new
 * --check: only tells whether lines.json is up to date (for the tests). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:8080/";
const OUT = path.join(__dirname, "lines.json");

// The pack of a line, by its key. "main" is loaded first.
const PACKS = [
  ["main", "משפטים קבועים, נושאים ומספרים", /^(p\.|topic\.|num\.|already\.)/],
  ["colors", "צבעים וצורות", /^(color|shape)\./],
  ["count", "ספירה, גודל וכמות", /^(count|qty|size|more|snake|sg)\./],
  ["animals", "חיות, צללים וזיכרון", /^(animal|shadow)\./],
  ["things", "מה מתאים, רגשות והגוף", /^(cat|thing|feel|body)\./],
  ["places", "על ומתחת", /^place\./],
];

async function collect() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(BASE);
  await page.evaluate(() => {
    const S = window.App.store;
    S.saveSettings(Object.assign(S.newSettings(), { name: "נועה", lang: "he" }));
  });
  await page.reload();
  const segs = await page.evaluate(() =>
    ["m", "f"].flatMap((g) => window.App.debug.allPhrases(g).filter((r) => r.seg).map((r) => r.seg))
  );
  await browser.close();
  const groups = Object.fromEntries(PACKS.map(([name, title]) => [name, { title, lines: [] }]));
  const seen = new Set();
  for (const s of segs) {
    if (s.lang !== "he") throw new Error("not Hebrew: " + s.key);
    const pack = PACKS.find(([, , re]) => re.test(s.key));
    if (!pack) throw new Error("no pack for " + s.key);
    if (seen.has(s.text)) continue;
    seen.add(s.text);
    groups[pack[0]].lines.push(s.text);
  }
  return { numbers: 0, groups };
}

(async () => {
  const data = JSON.stringify(await collect(), null, 1) + "\n";
  if (process.argv.includes("--check")) {
    const ok = fs.existsSync(OUT) && fs.readFileSync(OUT, "utf8") === data;
    console.log(ok ? "lines.json is up to date" : "lines.json is out of date: run node tools/voice/export-lines.cjs and build.py");
    process.exit(ok ? 0 : 1);
  }
  fs.writeFileSync(OUT, data);
  const n = Object.values(JSON.parse(data).groups).reduce((a, g) => a + g.lines.length, 0);
  console.log(`${n} lines written to ${OUT}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
