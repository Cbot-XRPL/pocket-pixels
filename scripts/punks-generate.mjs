// Generate the Xahau Punks draft collection: N unique punks, seeded and
// weighted, with trait counts and a rarity rank. Writes punks/collection.json.
//   node scripts/punks-generate.mjs [--supply 10000] [--seed 2026]
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { roll, mulberry32, KEYS, accessories, SIZE } from "../punks/sprites.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const supply = arg("supply", 10000), seed = arg("seed", 2026);
const rand = mulberry32(seed), seen = new Set(), punks = [];
let tries = 0;
while (punks.length < supply && tries++ < supply * 50) {
  const p = roll(rand);
  const key = KEYS.map((k) => p[k] ?? "-").join("|");
  if (seen.has(key)) continue;
  seen.add(key);
  punks.push({ id: punks.length, ...p, accessories: accessories(p) });
}
const RANKED = ["type", "gender", "background", "head", "eyes", "mouth", "beard", "ear", "neck", "clothes", "accessories"];
const counts = {};
for (const p of punks) for (const k of [...KEYS, "accessories"]) if (p[k] !== undefined) ((counts[k] ??= {})[p[k]] = (counts[k][p[k]] ?? 0) + 1);
for (const p of punks) p.score = Math.round(RANKED.reduce((s, k) => s + punks.length / (counts[k]?.[p[k]] ?? punks.length), 0));
[...punks].sort((a, b) => b.score - a.score).forEach((p, i) => (p.rank = i + 1));
const cols = ["id", ...KEYS, "accessories", "score", "rank"];
const out = { name: "Xahau Punks", status: "draft", supply: punks.length, seed, size: SIZE, cols, rows: punks.map((p) => cols.map((c) => p[c] ?? null)), counts };
await writeFile(path.join(root, "punks/collection.json"), JSON.stringify(out));
console.log(`${punks.length} punks (seed ${seed}) -> punks/collection.json`);
for (const [k, v] of Object.entries(counts.type)) console.log(`  ${k.padEnd(8)} ${v}`);
