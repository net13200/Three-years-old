/* Every Hebrew line the app can say, so that each has a clip. Reads lines.json:
 *   { "numbers": 99, "groups": { "main": { "title": "…", "lines": ["…", { "text": "…", "say": "…", "after": 0.3 }] } } }
 * text: as the app passes it to say(), with full niqqud. say: only if the voice must read something else.
 * after: silence after the clip, in seconds. numbers: also record 0 to 99, or to 999 (hundreds and rest are joined).
 * An app that builds its sentences from data should collect them here in code instead of listing them by hand. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { keyOf } from "../../js/voice.js";
import { words } from "../../js/numbers.js";

export function lines() {
  const { groups, numbers = 0 } = JSON.parse(readFileSync(new URL("lines.json", import.meta.url), "utf8"));
  const out = new Map();
  const add = (pack, title, { text, say = text, after = /[.!?]$/.test(text) ? 0.22 : 0.06 }) => {
    const key = keyOf(text);
    if (!key) throw new Error("empty line in " + pack);
    const had = out.get(key);
    if (had && had.say !== say && had.say.replace(/[.!?]$/, "") !== say.replace(/[.!?]$/, "")) console.error(`two readings of "${key}": the first is used`);
    if (!had) out.set(key, { key, say, pack, title, after });
  };
  for (const [pack, { title, lines }] of Object.entries(groups)) for (const x of lines) add(pack, title, typeof x === "string" ? { text: x } : x);
  if (numbers) {
    const num = (t, after = 0.12) => add("numbers", "מספרים", { text: t + ".", after });
    for (let n = 0; n <= Math.min(numbers, 99); n++) num(words(n));
    for (let h = 100; h <= Math.min(numbers, 999); h += 100) num(words(h), 0.02);
    if (numbers > 100) for (let n = 1; n < 100; n++) if (n < 20 || n % 10 === 0) num(words(100 + n).slice(words(100).length + 1));
  }
  return [...out.values()];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(lines(), null, 1));
