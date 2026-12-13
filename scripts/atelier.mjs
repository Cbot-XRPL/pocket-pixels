// Pocket Pixels Atelier: roll painted-token recipes, build their prompts,
// paint them with Grok. Separate from the pixel-art pipeline.
//
//   node scripts/atelier.mjs roll --count 6 --seed 1        -> atelier/recipes/seed-1.json + a table
//   node scripts/atelier.mjs prompt 1 3                      -> print recipe #3 of seed 1 as a prompt
//   node scripts/atelier.mjs paint 1 3                       -> cclu draw it, record the path in the recipe
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = promisify(execFile);
const T = JSON.parse(await readFile(path.join(root, "atelier/traits.json"), "utf8"));
const [cmd, ...rest] = process.argv.slice(2);
const args = {}; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) { args[rest[i].slice(2)] = rest[i + 1]; i++; }
const pos = rest.filter((r, i) => !r.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--")));

// Adjacent seeds share their first few outputs in plain mulberry32 (seeds 201
// and 202 rolled the same pirate look), so scramble the seed first.
function scramble(seed) { let x = (seed ^ 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0; return (x ^ (x >>> 16)) >>> 0; }
function mulberry32(seed) { let a = scramble(seed); for (let i = 0; i < 4; i++) { a = (a + 0x6d2b79f5) >>> 0; } return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const values = (trait) => Object.entries(T.traits[trait]).filter(([k]) => !k.startsWith("_"));
function pick(rand, trait) {
  const vs = values(trait); const total = vs.reduce((s, [, v]) => s + v.weight, 0);
  let r = rand() * total; for (const [k, v] of vs) if ((r -= v.weight) < 0) return k; return vs.at(-1)[0];
}
function applies() { return true; }
// Scene values are filtered by the rolled format (subject names for busts and
// figures, places for scenes, master pictures for homages).
function pickScene(rand, recipe) {
  const vs = values("scene").filter(([, v]) => v.formats.includes(recipe.format));
  const total = vs.reduce((s, [, v]) => s + v.weight, 0);
  let r = rand() * total; for (const [k, v] of vs) if ((r -= v.weight) < 0) return k; return vs.at(-1)[0];
}
const choice = (rand, arr) => arr[Math.floor(rand() * arr.length)];
export function roll(rand, pins = {}) {
  const recipe = {};
  for (const trait of T.order) {
    if (!applies(trait, recipe)) continue;
    if (pins[trait]) { recipe[trait] = pins[trait]; continue; }
    let v = trait === "scene" ? pickScene(rand, recipe) : pick(rand, trait);
    if (trait === "impossible" && recipe.format === "Homage") v = "None";
    if (trait === "impossible" && recipe.manner === "Figurative Surreal" && recipe.format !== "Homage") while (v === "None") v = pick(rand, "impossible");
    if (trait === "impossible" && recipe.scene === "Squid") while (v === "Squid") v = pick(rand, "impossible"); // a squid with a squid head is no substitution
    recipe[trait] = v;
  }
  // Details, not traits: a distinct look and pose per subject so no two pirates
  // or squids come out alike, and a way of hiding the squid.
  if (T.looks[recipe.scene]) { recipe.look = choice(rand, T.looks[recipe.scene]); recipe.pose = choice(rand, T.poses); }
  recipe.hide = choice(rand, T.hides);
  return recipe;
}
export function prompt(recipe) {
  const p = (trait) => (recipe[trait] ? T.traits[trait][recipe[trait]].prompt ?? "" : "");
  const sentence = (s) => (s ? s.trim().replace(/[.;,]?$/, ".") : "");
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  // Order matters to the model: how it is painted first, what it shows second,
  // then materials and light, and the paint handling again to close.
  const parts = [
    cap(sentence(p("manner"))),
    cap(sentence(`${recipe.look ?? p("scene")}${recipe.pose ? ", " + recipe.pose : ""}, ${p("format")}`)),
    cap(sentence([p("medium"), p("metal")].filter(Boolean).join("; "))),
    cap(sentence([`a palette of ${p("palette")}, used boldly and saturated where the light hits`, p("light"), p("surface")].filter(Boolean).join("; "))),
    cap(sentence(p("impossible"))),
    cap(sentence(recipe.hide ? `${recipe.hide}; the squid is a tiny detail, not a subject` : "")),
    T.closing,
    "No text, no border, no visible frame.",
  ].filter(Boolean);
  return parts.join(" ").replace(/\s+/g, " ");
}
const ar = (recipe) => T.traits.format[recipe.format].ar;
export function name(recipe) {
  const sc = T.traits.scene[recipe.scene];
  const base = recipe.format === "Bust" ? `Portrait of a ${recipe.scene}`
    : recipe.format === "Figure" ? `Seated ${recipe.scene}`
    : recipe.format === "Homage" ? `${recipe.scene}, after ${sc.after}`
    : recipe.scene;
  const N = T.naming;
  const epithet = (recipe.metal !== "None" && N.metal[recipe.metal]) || (recipe.impossible !== "None" && N.impossible[recipe.impossible]) || N.light[recipe.light];
  return epithet ? `${base}${recipe.format === "Homage" ? "," : ""} ${epithet}` : base;
}
const file = (seed) => path.join(root, "atelier/recipes", `seed-${String(seed)}.json`);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (cmd === "roll") {
  const seed = Number(args.seed ?? 1), count = Number(args.count ?? 6);
  if (args.stats) { // distribution check: node scripts/atelier.mjs roll --stats 5000
    const n = Number(args.stats), rand = mulberry32(seed), tally = {};
    for (let i = 0; i < n; i++) for (const [k, v] of Object.entries(roll(rand))) ((tally[k] ??= {})[v] = (tally[k][v] ?? 0) + 1);
    for (const [k, t] of Object.entries(tally)) console.log(k.padEnd(11), Object.entries(t).sort((a, b) => b[1] - a[1]).map(([v, c]) => `${v} ${(100 * c / n).toFixed(0)}%`).join("  "));
    process.exit(0);
  }
  const rand = mulberry32(seed);
  // Freeze the prompt and aspect into the recipe: later manifest edits must
  // never silently change what an already-rolled token gets painted from.
  const pins = Object.fromEntries((args.pin ?? "").split(",").filter(Boolean).map((kv) => kv.split("=").map((x) => x.trim())));
  if (pins.scene && !pins.format) pins.format = T.traits.scene[pins.scene]?.formats[0];
  const recipes = Array.from({ length: count }, (_, i) => { const r = { id: i + 1, ...roll(rand, pins) }; return { ...r, name: name(r), ar: ar(r), prompt: prompt(r) }; });
  await mkdir(path.dirname(file(seed)), { recursive: true });
  await writeFile(file(seed), JSON.stringify({ seed, recipes }, null, 2) + "\n");
  for (const r of recipes) console.log(`#${String(r.id).padEnd(3)} ${r.name.padEnd(44)} ${r.format.padEnd(6)} ${r.manner.padEnd(20)} ${r.medium.padEnd(20)} ${r.metal.padEnd(21)} ${r.palette.padEnd(14)} ${r.light.padEnd(13)} ${r.surface.padEnd(18)} ${r.impossible}`);
  console.log(`\nwrote ${path.relative(root, file(seed))}`);
} else if (cmd === "prompt") {
  const [seed, id] = pos.map(Number);
  const { recipes } = JSON.parse(await readFile(file(seed), "utf8"));
  const r = recipes.find((x) => x.id === id); console.log(r.prompt ?? prompt(r)); console.log("\n--ar", r.ar ?? ar(r));
} else if (cmd === "paint") {
  const [seed, id] = pos.map(Number);
  const data = JSON.parse(await readFile(file(seed), "utf8"));
  const r = data.recipes.find((x) => x.id === id);
  const label = `atelier-s${seed}-${id}-${slug(r.scene)}`;
  const { stdout } = await run("cclu", ["draw", "--engine", "grok", "--n", "1", "--ar", r.ar ?? ar(r), "--label", label, "--json", r.prompt ?? prompt(r)], { maxBuffer: 1 << 24 });
  const line = stdout.trim().split("\n").pop();
  const out = JSON.parse(line);
  r.image = out.paths?.[0] ?? null; r.drawId = out.id; r.errors = out.errors?.length ? out.errors : undefined;
  await writeFile(file(seed), JSON.stringify(data, null, 2) + "\n");
  console.log(r.image ?? `no image: ${JSON.stringify(out.errors)}`);
} else {
  console.log("usage: atelier.mjs roll [--count N] [--seed S] | prompt <seed> <id> | paint <seed> <id>");
}
