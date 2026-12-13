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

function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const values = (trait) => Object.entries(T.traits[trait]).filter(([k]) => !k.startsWith("_"));
function pick(rand, trait) {
  const vs = values(trait); const total = vs.reduce((s, [, v]) => s + v.weight, 0);
  let r = rand() * total; for (const [k, v] of vs) if ((r -= v.weight) < 0) return k; return vs.at(-1)[0];
}
function applies(trait, recipe) {
  const when = T.traits[trait]._when; if (!when) return true;
  return Object.entries(when).every(([t, allowed]) => allowed.includes(recipe[t]));
}
export function roll(rand) {
  const recipe = {};
  for (const trait of T.order) {
    if (!applies(trait, recipe)) continue;
    let v = pick(rand, trait);
    if (trait === "impossible" && recipe.manner === "Figurative Surreal") while (v === "None") v = pick(rand, "impossible");
    if (trait === "impossible" && recipe.subject === "Squid") while (v === "Squid") v = pick(rand, "impossible"); // a squid with a squid head is no substitution
    recipe[trait] = v;
  }
  return recipe;
}
export function prompt(recipe) {
  const p = (trait) => (recipe[trait] ? T.traits[trait][recipe[trait]].prompt ?? "" : "");
  const what = recipe.format === "Scene" ? p("scene") : p("subject");
  const sentence = (s) => (s ? s.trim().replace(/[.;,]?$/, ".") : "");
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const parts = [
    cap(sentence(`${p("manner")}`)),
    cap(sentence(`${what}, ${p("format")}`)),
    cap(sentence([p("medium"), p("metal")].filter(Boolean).join("; "))),
    cap(sentence([p("palette"), p("light"), p("surface")].filter(Boolean).join("; "))),
    cap(sentence(p("impossible"))),
    cap(sentence(p("cameo"))),
    "No text, no border, no visible frame.",
  ].filter(Boolean);
  return parts.join(" ").replace(/\s+/g, " ");
}
const ar = (recipe) => T.traits.format[recipe.format].ar;
const file = (seed) => path.join(root, "atelier/recipes", `seed-${seed}.json`);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (cmd === "roll") {
  const seed = Number(args.seed ?? 1), count = Number(args.count ?? 6);
  const rand = mulberry32(seed);
  // Freeze the prompt and aspect into the recipe: later manifest edits must
  // never silently change what an already-rolled token gets painted from.
  const recipes = Array.from({ length: count }, (_, i) => { const r = { id: i + 1, ...roll(rand) }; return { ...r, ar: ar(r), prompt: prompt(r) }; });
  await mkdir(path.dirname(file(seed)), { recursive: true });
  await writeFile(file(seed), JSON.stringify({ seed, recipes }, null, 2) + "\n");
  for (const r of recipes) console.log(`#${r.id}  ${r.format.padEnd(6)} ${(r.scene ?? r.subject).padEnd(12)} ${r.manner.padEnd(20)} ${r.medium.padEnd(20)} ${r.metal.padEnd(21)} ${r.palette.padEnd(14)} ${r.light.padEnd(13)} ${r.surface.padEnd(18)} ${r.impossible}`);
  console.log(`\nwrote ${path.relative(root, file(seed))}`);
} else if (cmd === "prompt") {
  const [seed, id] = pos.map(Number);
  const { recipes } = JSON.parse(await readFile(file(seed), "utf8"));
  const r = recipes.find((x) => x.id === id); console.log(r.prompt ?? prompt(r)); console.log("\n--ar", r.ar ?? ar(r));
} else if (cmd === "paint") {
  const [seed, id] = pos.map(Number);
  const data = JSON.parse(await readFile(file(seed), "utf8"));
  const r = data.recipes.find((x) => x.id === id);
  const label = `atelier-s${seed}-${id}-${slug(r.scene ?? r.subject)}`;
  const { stdout } = await run("cclu", ["draw", "--engine", "grok", "--n", "1", "--ar", r.ar ?? ar(r), "--label", label, "--json", r.prompt ?? prompt(r)], { maxBuffer: 1 << 24 });
  const line = stdout.trim().split("\n").pop();
  const out = JSON.parse(line);
  r.image = out.paths?.[0] ?? null; r.drawId = out.id; r.errors = out.errors?.length ? out.errors : undefined;
  await writeFile(file(seed), JSON.stringify(data, null, 2) + "\n");
  console.log(r.image ?? `no image: ${JSON.stringify(out.errors)}`);
} else {
  console.log("usage: atelier.mjs roll [--count N] [--seed S] | prompt <seed> <id> | paint <seed> <id>");
}
