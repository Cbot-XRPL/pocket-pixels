// Edge check: no trait may touch the top, left or right edge of the 48px canvas.
// Every value of every category is rendered on a plain punk and must leave at least
// MARGIN clear pixels on those three sides. The bust is cropped by the bottom edge on
// purpose, and laser beams shoot out of frame on purpose, so both are exempt.
//   node scripts/punks-edges.mjs   (exits 1 on a violation)
import { render, TRAITS, SIZE as N } from "../punks/sprites.mjs";

const MARGIN = 2;
const EXEMPT = new Set(["eyes:Laser Eyes", "eyes:Gold Lasers"]);
const BASE = { type: "Human", skin: "Tan", background: "Slate", hair: "Brown" };
const bbox = (p) => {
  const a = render(p, { transparent: true });
  let t = N, l = N, r = -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (a[(y * N + x) * 4 + 3]) { t = Math.min(t, y); l = Math.min(l, x); r = Math.max(r, x); }
  return { t, l, r };
};
const bad = [];
for (const key of ["type", "head", "eyes", "face", "mouth", "beard", "ear", "neck", "clothes", "companion"]) {
  for (const v of Object.keys(TRAITS[key])) {
    if (EXEMPT.has(`${key}:${v}`)) continue;
    const p = { ...BASE, [key]: v };
    if (key === "type" && v !== "Human") { delete p.skin; p.head = "None"; }
    const { t, l, r } = bbox(p);
    if (t < MARGIN || l < MARGIN || r > N - 1 - MARGIN) bad.push(`${key}: ${v} (top ${t}, left ${l}, right ${N - 1 - r})`);
  }
}
if (bad.length) { console.error(`traits within ${MARGIN}px of the edge:\n  ${bad.join("\n  ")}`); process.exit(1); }
console.log(`edge check ok: every trait keeps ${MARGIN}px clear of the top and sides`);
