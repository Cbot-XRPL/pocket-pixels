// Gather painted Atelier recipes into the collection: copy each image into
// atelier/gallery/<token>.jpg, assign token numbers, compute rarity, write
// atelier/collection.json.  Recipes marked "retired": true are skipped
// (studies that were superseded). Re-running keeps existing token numbers.
//
//   node scripts/atelier-collect.mjs
import { readFile, writeFile, readdir, copyFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(await readFile(path.join(root, "atelier/traits.json"), "utf8"));
const galleryDir = path.join(root, "atelier/gallery");
const collFile = path.join(root, "atelier/collection.json");
await mkdir(galleryDir, { recursive: true });

let coll = { name: T.name, description: T.description, tokens: [] };
try { coll = JSON.parse(await readFile(collFile, "utf8")); } catch {}
coll.name = T.name; coll.description = T.description; // always follow the manifest
const byKey = new Map(coll.tokens.map((t) => [t.recipe, t]));
let next = coll.tokens.reduce((m, t) => Math.max(m, t.token), 0) + 1;

const recDir = path.join(root, "atelier/recipes");
const files = (await readdir(recDir)).filter((f) => f.endsWith(".json")).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
for (const f of files) {
  const d = JSON.parse(await readFile(path.join(recDir, f), "utf8"));
  for (const r of d.recipes) {
    if (!r.image || r.retired) continue;
    const key = `s${d.seed}-${r.id}`;
    let tok = byKey.get(key);
    if (!tok) {
      try { await stat(r.image); } catch { continue; }
      tok = { token: next++, recipe: key };
      coll.tokens.push(tok); byKey.set(key, tok);
    }
    const file = `${String(tok.token).padStart(3, "0")}.jpg`;
    await copyFile(r.image, path.join(galleryDir, file)).catch(() => {});
    Object.assign(tok, { name: r.name, image: `gallery/${file}`, prompt: r.prompt, look: r.look, pose: r.pose, hide: r.hide,
      traits: Object.fromEntries(T.order.map((k) => [k, r[k]]).filter(([, v]) => v)) , painted: (await stat(r.image)).mtimeMs });
  }
}
coll.tokens.sort((a, b) => a.token - b.token);

// Rarity: the manifest weight is the designed odds; the collection count is
// the realised odds. Scene odds are conditional on format, so fold them.
const designed = {};
for (const trait of T.order) {
  const vs = Object.entries(T.traits[trait]).filter(([k]) => !k.startsWith("_"));
  if (trait === "scene") {
    designed.scene = {};
    for (const [fmt, fv] of Object.entries(T.traits.format)) {
      const sub = vs.filter(([, v]) => v.formats.includes(fmt)); const tot = sub.reduce((s, [, v]) => s + v.weight, 0);
      const ftot = Object.values(T.traits.format).reduce((s, v) => s + v.weight, 0);
      for (const [k, v] of sub) designed.scene[k] = (designed.scene[k] ?? 0) + (fv.weight / ftot) * (v.weight / tot);
    }
  } else {
    const tot = vs.reduce((s, [, v]) => s + v.weight, 0);
    designed[trait] = Object.fromEntries(vs.map(([k, v]) => [k, v.weight / tot]));
  }
}
const n = coll.tokens.length || 1;
const counts = {};
for (const t of coll.tokens) for (const [k, v] of Object.entries(t.traits)) ((counts[k] ??= {})[v] = (counts[k][v] ?? 0) + 1);
for (const t of coll.tokens) {
  // rarity score: sum over traits of 1 / designed odds (classic OpenRarity-ish)
  t.rarity = Object.entries(t.traits).reduce((s, [k, v]) => s + 1 / Math.max(designed[k]?.[v] ?? 1, 1e-6), 0);
}
const ranked = [...coll.tokens].sort((a, b) => b.rarity - a.rarity);
ranked.forEach((t, i) => (t.rank = i + 1));
coll.traits = Object.fromEntries(T.order.map((k) => [k, Object.fromEntries(Object.keys(designed[k]).map((v) => [v, { designed: designed[k][v], count: counts[k]?.[v] ?? 0, actual: (counts[k]?.[v] ?? 0) / n }]))]));
coll.count = coll.tokens.length; coll.updated = Date.now();
await writeFile(collFile, JSON.stringify(coll, null, 2) + "\n");
console.log(`${coll.count} tokens -> atelier/collection.json`);
for (const t of ranked) console.log(`#${String(t.token).padStart(3)}  rank ${String(t.rank).padStart(2)}  ${t.rarity.toFixed(0).padStart(5)}  ${t.name}`);
