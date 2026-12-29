// Xahau Punks sprite engine, 48x48.
//
// The template is a hand-finished pixel-art bust (punks/art/base.json): an
// eight-tone skin ramp, outline, eyes and a four-tone shirt. Every trait is
// painted against that template's measured geometry, so hats sit on the real
// skull, hair follows the real hairline, glasses land on the real eyes and
// earrings hang from the real lobe. Shading uses three-tone ramps lit from the
// top-left with a near-black outline that matches the template.
// Shared by the generator (node) and the website (browser).
export const SIZE = 48;
export const GRID = 48;
const N = 48;

// ---------------- template ----------------
const BASE = [
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "................................................",
  "...................ooooooooo....................",
  ".................oo577777744oo..................",
  "................o5788877777444o.................",
  "...............o468888777777444o................",
  "...............o5888877777777443o...............",
  "...............o7888677777777744o...............",
  "..............o568877777777777443o..............",
  "..............o577777777777777443o..............",
  "..............o577777777777777443o..............",
  "..............o557777777777774443o..............",
  "..............o557777777777755443o..............",
  ".............oo457111377772111543oo.............",
  "............o8247221113772121214313o............",
  "............o854635gp347723gp434344o............",
  "............o72477wppw5864wppw74314o............",
  "............o5237774477865644675223o............",
  ".............o53577777786577777424o.............",
  ".............o52577777786477774424o.............",
  "..............o155777724227777441o..............",
  "...............o4557777337777443o...............",
  "...............o3557567767557442o...............",
  "...............o2466623333275532o...............",
  "................o44666677677533o................",
  "................o13566633675431o................",
  ".................o145666665431o.................",
  ".................o414766654212o.................",
  ".................o631444443122o.................",
  "................oo664211111232oo................",
  "..............ooC36774422223322Coo..............",
  "............ooCKKC677744433332CCCCoo............",
  ".........oooKKKKccC7777754433CCCcccCoo..........",
  "........oCKKKccccccCC777774CCCCccccccCoo........",
  ".......oCKKKcccccccccCCCCCCcccccccccccCCo.......",
  ".......oKKKcccccccccccccccccCcccccccccCCo.......",
  "......oCKKcccccccccccccccccccccccccccCCCCo......",
  "......ocKccCccccckkccckkckkkccckkcccCCCCCo......",
  "......occccCcccckkkkkkkkkkkkkkkkcccCCCCCCo......",
  "......ockcCCCckkkkkkkkkkkckkkkkkkkCCCCCCCo......",
  "......ockkCCCCckkkkkkkkkkkkkkkkkkkCCCCCCCo......"
];
// The source art has a two-pixel shadow under the nose; it goes, so the nose ends on row 27 and
// the hook mouth's point (row 28) always has clear skin between it and the nose.
for (const c of [23, 24]) BASE[28] = BASE[28].slice(0, c) + "7" + BASE[28].slice(c + 1);
// Female template: the jaw and neck come in one pixel on each side and the brows thin to one row.
// It stays inside the male silhouette, so every trait still lands on it unchanged.
const BASE_F = BASE.map((row, r) => {
  const a = [...row];
  if (r >= 28 && r <= 35) { const L = row.indexOf("o"), R = row.lastIndexOf("o"); a[L] = "."; a[L + 1] = "o"; a[R] = "."; a[R - 1] = "o"; }
  if (r === 21) for (let c = 17; c <= 30; c++) if ((c <= 21 || c >= 25) && "12".includes(a[c])) a[c] = "3";
  return a.join("");
});
const LASHES = [[22, 18], [21, 17], [22, 29], [21, 30]];
const SKIN_REF = ["#744f33", "#946542", "#ae7a53", "#c59065", "#d49e71", "#e1ac7d", "#e4b080", "#f4caa1"];
const SHIRT_REF = { C: "#39393b", c: "#4e4f52", k: "#505154", K: "#5f5f61" };
const OUT = "#0e0e10";

// ---------------- colour ----------------
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), h.length > 7 ? parseInt(h.slice(7, 9), 16) : 255];
const hex = (r, g, b) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mul = (h, f) => { const [r, g, b] = hx(h); return hex(r * f, g * f, b * f); };
const lit = (h, t) => { const [r, g, b] = hx(h); return hex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
const al = (h, a) => h.slice(0, 7) + Math.round(a * 255).toString(16).padStart(2, "0");
const ramp = (m, o = OUT) => ({ o, d: mul(m, 0.72), m, l: lit(m, 0.22), h: lit(m, 0.5) });
function skinRamp(main) { const [R, G, B] = hx(main), [r7, g7, b7] = hx(SKIN_REF[6]); return SKIN_REF.map((c) => { const [r, g, b] = hx(c); return hex(R * r / r7, G * g / g7, B * b / b7); }); }

// ---------------- masks ----------------
const MK = (fn) => { const m = new Uint8Array(N * N); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fn(r, c)) m[r * N + c] = 1; return m; };
const has = (m, r, c) => r >= 0 && c >= 0 && r < N && c < N && m[r * N + c] === 1;
const U = (...ms) => MK((r, c) => ms.some((m) => has(m, r, c)));
const I = (a, b) => MK((r, c) => has(a, r, c) && has(b, r, c));
const D = (a, b) => MK((r, c) => has(a, r, c) && !has(b, r, c));
const ell = (cy, cx, ry, rx) => MK((r, c) => ((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1);
const box = (r0, c0, r1, c1) => MK((r, c) => r >= r0 && r <= r1 && c >= c0 && c <= c1);
const poly = (pts) => MK((r, c) => { let ins = false; const x = c + 0.5, y = r + 0.5; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; });
const dil = (m, n = 1) => { let a = m; for (let k = 0; k < n; k++) { const b = a; a = MK((r, c) => has(b, r, c) || has(b, r - 1, c) || has(b, r + 1, c) || has(b, r, c - 1) || has(b, r, c + 1)); } return a; };
const flipX = (m) => MK((r, c) => has(m, r, N - 1 - c));
const taper = (pts, w0, w1) => {
  const seg = pts.slice(1).map(([x1, y1], i) => Math.hypot(x1 - pts[i][0], y1 - pts[i][1])), total = seg.reduce((a, b) => a + b, 0) || 1;
  return MK((r, c) => { let acc = 0; for (let i = 0; i < seg.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((c - x0) * dx + (r - y0) * dy) / L2)); const w = w0 + ((w1 - w0) * (acc + t * seg[i])) / total; if (Math.hypot(c - (x0 + t * dx), r - (y0 + t * dy)) <= w / 2) return true; acc += seg[i]; } return false; });
};
const line = (pts, w = 1) => MK((r, c) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((c - x0) * dx + (r - y0) * dy) / L2)); if (Math.hypot(c - (x0 + t * dx), r - (y0 + t * dy)) <= w / 2) return true; } return false; });

// ---------------- template geometry ----------------
const BODY = MK((r, c) => BASE[r][c] !== ".");
const SHIRT = MK((r, c) => "CckK".includes(BASE[r][c]));
const HEAD = MK((r, c) => r <= 37 && BASE[r][c] !== "." && !"CckK".includes(BASE[r][c]) && !(r >= 34 && (c < 16 || c > 31)));
const EARS = MK((r, c) => has(HEAD, r, c) && r >= 20 && r <= 26 && (c <= 14 || c >= 33));
const SKULL = D(HEAD, EARS);
const span = (m, r) => { let L = -1, R = -1; for (let c = 0; c < N; c++) if (has(m, r, c)) { if (L < 0) L = c; R = c; } return [L, R]; };
const NECK = I(HEAD, box(33, 16, 38, 31));
const CX = 23.5;

// ---------------- painting ----------------
// A layer is a Map pixelIndex -> colour ("#rrggbb", "#rrggbbaa" or "BG").
function paint(m, rp, { outline = true, tex = null, flat = false } = {}) {
  const L = new Map();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!has(m, r, c)) continue;
    const edge = !has(m, r - 1, c) || !has(m, r + 1, c) || !has(m, r, c - 1) || !has(m, r, c + 1);
    let col;
    if (outline && edge) col = rp.o;
    else if (flat) col = rp.m;
    else {
      const k = outline ? 2 : 1;
      const tl = !has(m, r - k, c) || !has(m, r, c - k), br = !has(m, r + k, c) || !has(m, r, c + k);
      col = br && !tl ? rp.d : tl && !br ? rp.l : rp.m;
    }
    if (tex) col = tex(r, c, col, rp, edge && outline, m) ?? col;
    L.set(r * N + c, col);
  }
  return L;
}
const solid = (m, col) => { const L = new Map(); for (let i = 0; i < N * N; i++) if (m[i]) L.set(i, col); return L; };
const merge = (...ls) => { const L = new Map(); for (const l of ls) if (l) for (const [k, v] of l) L.set(k, v); return L; };
function sprite(rows, r0, c0, pal) { const L = new Map(); rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== "." && pal[ch] && r0 + r >= 0 && r0 + r < N && c0 + c >= 0 && c0 + c < N) L.set((r0 + r) * N + c0 + c, pal[ch]); })); return L; }
const stripes = (every, a, b) => (r, c, col, rp, isEdge) => (isEdge ? col : (r % every === 0 ? a : col === rp.m ? b ?? col : col));
const strands = (r, c, col, rp, isEdge, m) => {
  if (isEdge) return col;
  if (!has(m, r + 3, c) && c % 3 === 0) return rp.d; // fringe strands along the lower edge
  if (has(m, r - 2, c) && !has(m, r - 3, c) && c % 5 !== 0 && c < CX + 5) return rp.l; // sheen two rows under the crown
  if (has(m, r - 1, c) && !has(m, r - 2, c) && c % 4 === 1 && c < CX) return rp.h;
  return col;
};
const CURL = ["dmml", "mllm", "mlmd", "dmdd"];
const curls = (r, c, col, rp, isEdge) => (isEdge ? col : rp[CURL[r % 4][(c + (Math.floor(r / 4) % 2) * 2) % 4]]);


// 24-cell helpers, used only for background patterns
function parse24(spec) { let out = ""; for (const tok of spec.trim().split(/\s+/)) out += tok[0].repeat(tok.length > 1 ? Number(tok.slice(1)) : 1); if (out.length !== 24) throw new Error(`pattern row is ${out.length} wide: "${spec}"`); return out; }
function layer(rows) { const g = Array.from({ length: 24 }, () => ".".repeat(24)); for (const [key, spec] of Object.entries(rows)) { const row = parse24(spec); for (const part of key.split(",")) { const [a, b] = part.split("-").map(Number); for (let r = a; r <= (Number.isNaN(b) || b === undefined ? a : b); r++) g[r] = row; } } return g; }

// ---------------- palettes and types ----------------
const SKIN_MAIN = { Porcelain: "#f0c9a4", Honey: "#e4b080", Tan: "#c48a5a", Umber: "#8a5636", Ebony: "#5a3622" };
export const HAIR = { Black: "#2a2522", Brown: "#6a4428", Blonde: "#e0b85a", Ginger: "#c0592c", White: "#e8e4dc", Ash: "#8d9199", Crimson: "#8a1f1f" };
export const BACKGROUND = { "Ledger Blue": "#4a6a8a", "Hook Teal": "#2f7d78", Slate: "#5c6573", Oxblood: "#5a2630", Sand: "#b9a47e", Rust: "#7d4631", Gold: "#c9a227", Void: "#121317",
  Starfield: "#0f1024", Sunset: "#2b1f4a", "Ledger Grid": "#0e2a2f", Embers: "#1a0f0c", Snowfall: "#2b3a52", "Diamond Dust": "#0d1630" };
const BG_PATTERN = {
  "Diamond Dust": { pal: { "*": "#ffffff", "+": "#8fd8ff" }, rows: { "0": ".12 *1 .11", "2": ".4 +1 .19", "3": ".3 +1 *1 +1 .18", "4": ".4 +1 .19", "7": ".18 +1 .5", "8": ".17 +1 *1 +1 .4", "9": ".18 +1 .5", "12": ".1 *1 .22", "13": ".22 *1 .1", "16": ".2 +1 .21", "17": ".1 +1 *1 +1 .20", "18": ".2 +1 .21", "20": ".21 +1 .2", "21": ".20 +1 *1 +1 .1", "22": ".21 +1 .2" } },
  Starfield: { pal: { "*": "#f4f1d8", "+": "#8f93c8" }, rows: { "1": ".3 *1 .12 +1 .7", "3": ".19 *1 .4", "5": ".1 +1 .22", "7": ".21 *1 .2", "9": ".2 *1 .21", "12": ".22 +1 .1", "15": ".1 +1 .22", "18": ".2 *1 .21", "20": ".21 *1 .2" } },
  Sunset: { pal: { a: "#5a2f63", b: "#a8435a", c: "#e0704a", d: "#f2b45a" }, rows: { "6-10": "a24", "11-15": "b24", "16-19": "c24", "20-23": "d24" } },
  "Ledger Grid": { pal: { g: "#1d4d53" }, rows: { "0-2,4-6,8-10,12-14,16-18,20-22": "g1 .3 g1 .3 g1 .3 g1 .3 g1 .3 g1 .3", "3,7,11,15,19,23": "g24" } },
  Embers: { pal: { p: "#e0552a", P: "#ffb347" }, rows: { "1": ".2 p1 .14 P1 .6", "4": ".20 p1 .3", "6": ".1 P1 .22", "9": ".21 P1 .2", "11": ".2 p1 .21", "14": ".21 p1 .2", "17": ".1 P1 .22", "19": ".22 p1 .1" } },
  Snowfall: { pal: { o: "#eef3fa", O: "#9fb2cc" }, rows: { "0": ".5 o1 .11 O1 .6", "2": ".1 O1 .20 o1 .1", "4": ".20 o1 .3", "6": ".2 o1 .21", "8": ".22 O1 .1", "10": ".1 o1 .22", "13": ".21 o1 .2", "16": ".2 O1 .21", "18": ".21 o1 .2", "21": ".1 o1 .22" } },
};
for (const b of Object.values(BG_PATTERN)) b.art = layer(b.rows);

// ---------------- diamonds ----------------
const ICE = { o: "#0e1d36", d: "#5d8fbf", m: "#a9d3f2", l: "#e6f6ff", h: "#ffffff" };
// a cut gem: rhombus split into four facets (light top-left, dark bottom-right)
function gem(cy, cx, ry, rx, o = ICE.o) {
  const m = poly([[cx + 0.5, cy + 0.5 - ry], [cx + 0.5 + rx, cy + 0.5], [cx + 0.5, cy + 0.5 + ry], [cx + 0.5 - rx, cy + 0.5]]);
  const L = new Map();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!has(m, r, c)) continue;
    const e = !has(m, r - 1, c) || !has(m, r + 1, c) || !has(m, r, c - 1) || !has(m, r, c + 1);
    const up = r < cy, left = c < cx;
    L.set(r * N + c, e ? o : r === Math.floor(cy) || c === Math.floor(cx) ? ICE.h : up && left ? ICE.l : !up && !left ? ICE.d : ICE.m);
  }
  return L;
}
const sparkle = (r, c, big = false) => sprite(big ? ["..w..", "..w..", "wwWww", "..w..", "..w.."] : [".w.", "wWw", ".w."], r - (big ? 2 : 1), c - (big ? 2 : 1), { w: "#cfefff", W: "#ffffff" });

// alien eyes: almond, slanting up and out, sized to sit inside the template's eye area so eyewear covers them
const ALIEN_EYE_L = poly([[15, 21.5], [16.5, 20], [19.5, 19.8], [22, 21], [22.5, 23], [20.5, 24.5], [17.5, 24.2], [15.5, 23]]);
const ALIEN_EYES = U(ALIEN_EYE_L, flipX(ALIEN_EYE_L));

// Skin is one trait: the five human tones and every other base (Drowned, Skull, Robot, ...) sit side
// by side, so any punk can swap between them. kindOf() folds the human tones back into "Human" for the
// rules and the painter. (An older {type: "Human", skin: tone} punk still renders.)
export const kindOf = (p) => (p.type === "Human" || SKIN_MAIN[p.type] ? "Human" : p.type);
const TYPES = {
  Human: { skin: (p) => skinRamp(SKIN_MAIN[p.type] ?? SKIN_MAIN[p.skin] ?? SKIN_MAIN.Honey) },
  Drowned: { skin: () => skinRamp("#93b5a6"), pupil: "#3a1414" },
  Oni: { skin: () => skinRamp("#d4553f"), white: "#f6d860", pupil: "#3a0d08" },
  Ghost: { lashes: false, skin: () => skinRamp("#dfe8f6").map((c) => al(c, 0.8)), out: "#7c8fb0", white: "#26304a", pupil: "#26304a", glint: "#26304a" },
  Gilded: { hair: "#c9972a", skin: () => ["#5a3f10", "#7a5716", "#9a6f1c", "#b8892a", "#cf9f30", "#dfb23a", "#e8be45", "#fff1b8"], white: "#fff1b8", pupil: "#5a3f10" },
  Alien: { lashes: false, skin: () => skinRamp("#b6a8ee"), out: "#1a1430", eyes: ALIEN_EYES },
  Diamond: { hair: "#8fc4ee", skin: () => ["#1f4f86", "#3a78b8", "#5e9bd6", "#7fb8ea", "#9fd0f5", "#b5ddf9", "#c6e6fc", "#ffffff"], out: "#0e1d36", white: "#ffffff", pupil: "#1b4f8a", glint: "#ffffff" },
  Skull: { lashes: false, skin: () => ["#6d665a", "#8c8574", "#a89f8b", "#c4bba5", "#d6cdb6", "#e3dbc6", "#e8e1cd", "#f7f2e4"] },
  Robot: { lashes: false, hair: "#6b737c", skin: () => ["#3f454c", "#555c64", "#6b737c", "#808892", "#959ea8", "#a7b0ba", "#b4bdc6", "#e1e7ec"] },
  Squid: { skin: () => skinRamp("#2ee6d6"), white: "#f7f2de", pupil: "#0b1f1e" },
};
function typeExtras(p, sk, bgAt) {
  const t = p.type, L = [];
  const eye = (cy, cx, ry, rx) => ell(cy, cx, ry, rx);
  if (t === "Oni") {
    const horn = poly([[16.5, 12], [13, 7], [11.5, 1.5], [15.5, 5.5], [20.5, 10.5]]);
    L.push(paint(U(horn, flipX(horn)), ramp("#efe4c8")));
    L.push(solid(U(box(31, 22, 32, 22), box(31, 25, 32, 25)), "#f7f2e4"));
  }
  if (t === "Drowned") {
    L.push(sprite(["oWo", "WoW", ".o."], 27, 14, { o: "#8a8169", W: "#d9d2b8" }), sprite(["oW", "Wo"], 17, 31, { o: "#8a8169", W: "#d9d2b8" }));
    L.push(paint(line([[18, 9.5], [17, 13], [18.5, 16], [17.5, 20]], 2), ramp("#3f7a4a"), { outline: false }));
  }
  if (t === "Ghost") {
    L.push(paint(U(eye(22.5, 19.5, 2, 2.2), eye(22.5, 27.5, 2, 2.2)), ramp("#26304a", "#26304a"), { outline: false, flat: true }));
    // no mouth overlay: the template's own subtle mouth shows (a dark round mouth read as lipstick)
  }
  if (t === "Gilded") L.push(sprite([".w.", "wWw", ".w."], 11, 18, { w: "#fff7d6", W: "#ffffff" }), sprite(["w"], 15, 29, { w: "#fff7d6" }));
  if (t === "Alien") {
    // no ears, a taller smooth dome, big glossy almond eyes slanting up and out, slit nostrils,
    // a thin mouth and one glowing spot on the forehead
    L.push(solid(EARS, "BG"), solid(MK((r, c) => r >= 20 && r <= 26 && (c === 14 || c === 33)), "#1a1430"));
    L.push(paint(ALIEN_EYES, { o: "#07060d", d: "#0d0b18", m: "#151229", l: "#2b2552", h: "#3d3670" }));
    L.push(sprite(["ww", "w."], 20, 17, { w: "#ffffff" }), sprite(["ww", "w."], 20, 26, { w: "#ffffff" }), sprite(["w"], 23, 21, { w: "#8f86c8" }), sprite(["w"], 23, 30, { w: "#8f86c8" }));
    L.push(solid(I(SKULL, box(25, 21, 32, 26)), sk[6]), solid(U(box(27, 22, 27, 22), box(27, 25, 27, 25)), sk[1]));
    L.push(sprite([".g.", "gGg", ".g."], 12, 22, { g: "#8ff7c8aa", G: "#e6fff4" }));
  }
  if (t === "Diamond") {
    // cut facets across the skin: a diamond lattice of lighter and darker planes with bright seams
    const F = new Map();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const ch = BASE[r][c];
      if (!/[1-8]/.test(ch) || !has(HEAD, r, c)) continue;
      const u = Math.floor((c + r) / 8), v = Math.floor((c - r + 64) / 8), k = (u + v * 2) % 3;
      if ((c + r) % 8 === 0 || (c - r + 64) % 8 === 0) F.set(r * N + c, "#ffffffb0");
      else if (k === 0) F.set(r * N + c, "#ffffff55");
      else if (k === 2) F.set(r * N + c, "#0b2a5a48");
    }
    L.push(F, sparkle(12, 18, true), sparkle(17, 30), sparkle(31, 16), sparkle(40, 33));
  }
  if (t === "Skull") {
    L.push(solid(EARS, "BG"), solid(MK((r, c) => r >= 20 && r <= 26 && (c === 14 || c === 33)), OUT));
    const sockets = U(eye(22.5, 19.5, 2.4, 2.7), eye(22.5, 27.5, 2.4, 2.7));
    L.push(paint(sockets, ramp("#2a2620"), { outline: false }));
    L.push(solid(U(box(26, 23, 27, 24), box(27, 22, 27, 25)), "#2a2620"));
    // no teeth: the skull wears the hook mouth like everyone else
  }
  if (t === "Robot") {
    L.push(paint(U(eye(22.5, 19.5, 1.8, 2.6), eye(22.5, 27.5, 1.8, 2.6)), { o: "#16191d", d: "#1a7f9a", m: "#57e3f7", l: "#bff7ff", h: "#ffffff" }));
    // no speaker grille: the robot wears the hook mouth like everyone else
    L.push(solid(MK((r, c) => r === 15 && has(SKULL, r, c) && c > 14 && c < 33), sk[2]), solid(U(box(12, 18, 12, 18), box(12, 29, 12, 29), box(33, 19, 33, 19), box(33, 28, 33, 28)), "#e1e7ec"));
    if (!p.head || p.head === "None") L.push(paint(box(5, 23, 8, 24), ramp("#6b737c")), paint(ell(3.5, 23.5, 1.6, 1.6), ramp("#e0483d"), { outline: false }));
  }
  if (t === "Squid") {
    const sr = { o: OUT, d: sk[3], m: sk[6], l: sk[7], h: sk[7] };
    const fin = poly([[16, 13], [9.5, 10], [10.5, 6.5], [18, 6]]);
    L.push(paint(U(fin, flipX(fin)), { ...sr, m: sk[5] }));
    const mantle = U(poly([[14.5, 14], [21.5, 2.5], [25.5, 2.5], [32.5, 14]]), I(SKULL, box(9, 0, 14, N)));
    L.push(paint(mantle, sr, { tex: (r, c, col, rp, e) => (!e && (r * 3 + c * 5) % 13 === 0 && r > 3 ? sk[4] : col) }));
    L.push(solid(EARS, "BG"), solid(MK((r, c) => r >= 20 && r <= 26 && (c === 14 || c === 33)), OUT));
    L.push(solid(I(SKULL, box(28, 19, 32, 28)), sk[6]));
    // a hand-drawn skirt of tentacles hanging from the jaw: four 3px arms split by seams, a shadowed
    // back arm in the middle, outer tips flaring out and inner tips hooking in. It hangs over the chest,
    // so it renders above clothes and neck items (see render).
    const SKIRT = [
      "...mmmdmmmddmmmdmmm...",
      "...lmdolmdbblmdolmd...",
      "..olmdolmdbblmdolmdo..",
      "..olmdolmdbblmdolmdo..",
      "..olsdolmdbblmdolsdo..",
      "..olmdolmdoolmdolmdo..",
      ".olmdoolsdoolsdoolmdo.",
      "olmo..olmdoolmdo..olmo",
      ".oo...olmdoolmdo...oo.",
      ".......olmoolmo.......",
      "........oo..oo........"
    ];
    L.front = [sprite(SKIRT, 31, 13, { o: OUT, l: sk[7], m: sk[6], d: sk[3], b: sk[2], s: "#f7f2de" })];
  }
  return L;
}

// ---------------- traits: hair and hats ----------------
const HAIR_HEADS = new Set(["Buzz Cut", "Short Hair", "Messy Hair", "Mohawk", "Long Hair", "Bob", "Ponytail", "Topknot", "Dreads", "Big Curls"]);
// styles only females roll, and head items that leave the scalp bare (a female's hair shows in full under those)
export const FEMALE_HAIR = new Set(["Long Hair", "Bob", "Ponytail"]);
const SCALP_OPEN = new Set(["Halo", "Crown", "Diamond Crown", "Squid Buddy", "Kitsune Mask", "Node Headset", "Space Helmet"]);
const HAIRLESS = ["Robot", "Squid", "Gilded", "Diamond", "Alien"];
function hairCap(lineRow = 14, temple = 19, vol = 1) {
  const H1 = dil(SKULL, vol);
  return MK((r, c) => { if (!has(H1, r, c) || r > 23) return false; const [L, R] = span(SKULL, Math.min(Math.max(r, 12), 19)); const side = c <= L + 1 || c >= R - 1; return r <= lineRow || (side && r <= temple); });
}
const F_LONG = U(poly([[10.5, 15], [16, 15], [16, 33], [14, 40], [10, 40], [9.5, 30]]), poly([[37.5, 15], [32, 15], [32, 33], [34, 40], [38, 40], [38.5, 30]]));
const F_BOB = U(poly([[12, 15], [16, 15], [16, 31], [15, 33.5], [11, 33.5], [10.5, 30], [11.5, 24]]), poly([[36, 15], [32, 15], [32, 31], [33, 33.5], [37, 33.5], [37.5, 30], [36.5, 24]]));
const longTex = (r, c, col, rp, e, m) => (e ? col : r > 18 && (c === 12 || c === 35 || c === 14 || c === 33) ? rp.d : strands(r, c, col, rp, e, m));
// a female wearing a hat keeps her hair: the side lengths under a hat, the whole style under an open-scalp item
const femaleUnder = (hr, full) => paint(full ? U(hairCap(14, 21, 2), F_LONG) : F_LONG, hr, { tex: longTex });
const HEADS = {
  None: { w: 8 },
  "Buzz Cut": { w: 10, draw: (hr) => paint(hairCap(13, 17, 0), hr, { tex: (r, c, col, rp, e) => (e ? col : (r + c) % 2 ? rp.d : rp.m) }) },
  "Short Hair": { w: 14, draw: (hr) => paint(hairCap(14, 19, 1), hr, { tex: strands }) },
  "Messy Hair": { w: 12, draw: (hr) => paint(U(hairCap(15, 20, 1), poly([[15, 11], [14, 5], [18, 9], [19, 3], [22, 8], [24, 2], [26, 8], [29, 4], [29.5, 9], [33, 6], [32.5, 12]])), hr, { tex: strands }) },
  Mohawk: { w: 7, draw: (hr) => merge(paint(hairCap(11, 15, 0), { ...hr, m: hr.d, l: hr.d }, { tex: (r, c, col, rp, e) => (e ? col : (r + c) % 2 ? mul(rp.m, 0.6) : rp.d) }), paint(U(poly([[19.5, 12], [18.5, 5], [20.5, 7], [20, 2.5], [22.5, 4.5], [23.5, 2], [25, 4.5], [27.5, 2.5], [27, 7], [29, 5], [28, 12]]), box(9, 20, 14, 27)), hr, { tex: (r, c, col, rp, e) => (e ? col : c === 21 || c === 25 ? rp.d : c === 23 ? rp.l : col) })) },
  "Long Hair": { w: 30, draw: (hr) => paint(U(hairCap(14, 21, 2), F_LONG), hr, { tex: longTex }) },
  Bob: { w: 25, draw: (hr) => paint(U(hairCap(14, 21, 2), F_BOB), hr, { tex: strands }) },
  Ponytail: { w: 20, draw: (hr) => merge(paint(D(poly([[32.5, 10.5], [38.5, 9], [42.5, 14], [42.5, 26], [40, 34], [36.5, 35], [38, 26], [37, 18], [33, 15.5]]), HEAD), hr, { tex: strands }), paint(hairCap(13, 19, 1), hr, { tex: (r, c, col, rp, e) => (e ? col : c % 3 === 0 && r > 9 ? rp.d : col) }), solid(box(12, 34, 14, 35), "#1c1c20")) },
  Topknot: { w: 3, draw: (hr) => merge(paint(hairCap(13, 19, 1), hr, { tex: (r, c, col, rp, e) => (e ? col : c % 3 === 0 && r > 9 ? rp.d : col) }), paint(ell(5.5, 23.5, 3.5, 4), hr, { tex: curls }), paint(box(8, 21, 9, 26), ramp("#c0392b"))) },
  Dreads: { w: 4, draw: (hr) => { const side = U(box(13, 8, 36, 10), box(13, 11, 40, 13)), locks = U(side, flipX(side)); const rope = (r, c, col, rp, e) => { if (e) return col; const inner = c >= 11 && c <= 36, k = (r + (inner ? 1 : 0)) % 3; return k === 0 ? rp.d : c === 9 || c === 11 || c === 34 || c === 36 ? rp.l : rp.m; }; return merge(paint(locks, hr, { tex: rope }), paint(hairCap(14, 19, 1), hr, { tex: (r, c, col, rp, e) => (e ? col : c % 3 === 0 ? rp.d : r % 3 === 2 ? rp.l : col) })); } },
  "Big Curls": { w: 6, draw: (hr) => paint(D(U(ell(15, CX, 12, 15), MK((r, c) => r >= 15 && r <= 30 && (c <= 15 || c >= 32) && has(ell(18, CX, 14, 15), r, c))), MK((r, c) => r >= 16 && has(SKULL, r, c) && c > 15 && c < 32)), hr, { tex: curls }) },
  Bandana: { w: 6, draw: () => paint(U(I(dil(SKULL, 1), box(0, 0, 16, N)), poly([[32, 13], [39, 10], [40, 15], [34, 17]]), poly([[34, 16], [38, 23], [36.5, 23.5], [33, 18]])), ramp("#c0392b"), { tex: (r, c, col, rp, e) => (!e && (r * 5 + c * 3) % 11 === 0 ? "#f4efe6" : col) }) },
  Beanie: { w: 7, draw: () => merge(paint(I(dil(SKULL, 1), box(0, 0, 15, N)), ramp("#1d2a44"), { tex: (r, c, col, rp, e) => (!e && c % 3 === 0 ? rp.d : col) }), paint(box(14, 13, 17, 34), ramp("#1d2a44"), { tex: (r, c, col, rp, e) => (e ? col : r === 15 || r === 16 ? (c % 2 ? "#2ee6d6" : "#1fb5a8") : col) }), paint(ell(5.5, CX, 2.6, 2.6), ramp("#f3ecd6"))) },
  Tricorn: { w: 4, draw: () => { const hat = poly([[7, 16], [9, 10], [15, 11.5], [19, 6], [CX, 5], [28, 6], [32, 11.5], [38, 10], [40, 16], [34, 17.5], [13, 17.5]]); return merge(paint(hat, ramp("#24222a")), solid(MK((r, c) => has(hat, r, c) && !has(hat, r - 1, c)), "#d9ac2f"), solid(MK((r, c) => has(hat, r, c) && !has(hat, r - 2, c) && has(hat, r - 1, c)), "#9c7a1c"), sprite([".w.", "wkw", ".w."], 11, 22, { w: "#f4efe6", k: "#24222a" })); } },
  Cap: { w: 8, draw: () => merge(paint(U(I(dil(SKULL, 1), box(0, 0, 15, N)), poly([[24, 12.5], [42, 13], [43, 16.5], [24, 17]])), ramp("#b03a2e"), { tex: (r, c, col, rp, e) => (!e && c > 31 && r >= 14 ? rp.d : !e && r < 14 && c === CX - 0.5 ? rp.d : col) }), paint(box(8, 23, 8, 24), ramp("#e0b23a"), { outline: false })) },
  "Top Hat": { w: 4, draw: () => merge(paint(U(poly([[16, 2], [31, 2], [32, 12], [15, 12]]), ell(13, CX, 2, 13.5)), ramp("#1d1c22"), { tex: (r, c, col, rp, e) => (!e && (r === 9 || r === 10) && c > 15 && c < 32 ? "#8a2d3a" : col) })) },
  // Hood: a smooth dome over the whole head (ears tucked inside, no bumps) that tapers in under the jaw and
  // closes at the collar like a cowl, instead of a cape with a hard bar across the chest. Drawstrings are
  // skipped on a Hoodie, which already has its own.
  Hood: { w: 4, draw: (hr, p) => {
    const hood = U(I(ell(20.5, CX, 17.5, 13.5), box(0, 0, 31, N)), poly([[12.7, 31], [34.3, 31], [31.5, 41], [15.5, 41]]));
    const open = ell(24, CX, 13.5, 10);
    const L = paint(D(hood, open), ramp("#3a3d44"), { tex: (r, c, col, rp, e) => (e ? col : has(dil(open, 1), r, c) ? "#24262b" : col) });
    return p?.clothes === "Hoodie" ? L : merge(L, solid(U(line([[20, 39], [19.5, 44]], 1), line([[27, 39], [27.5, 44]], 1)), "#d8dce2"));
  } },
  Crown: { w: 0.8, draw: () => { const g = ramp("#e0b23a", "#5a3f10"); const spikes = U(...[16.5, 20, CX, 27, 30.5].map((x) => poly([[x - 2, 9], [x, 2.5], [x + 2, 9]]))); return merge(paint(U(spikes, box(8, 15, 11, 32)), g), sprite(["rR", "Rr"], 9, 19, { r: "#e0483d", R: "#ff8a7a" }), sprite(["bB", "Bb"], 9, 27, { b: "#2f6bd8", B: "#8fb4ff" }), sprite(["w"], 3, 23, { w: "#fff6c8" })); } },
  "Diamond Crown": { w: 0.2, draw: () => { const pl = ramp("#d5dde6", "#1e2733"); const body = U(box(8, 15, 12, 32), poly([[14.5, 9], [16.5, 4], [20, 9]]), poly([[19.5, 9], [CX, 3], [27.5, 9]]), poly([[27, 9], [30.5, 4], [32.5, 9]])); return merge(paint(body, pl, { tex: (r, c, col, rp, e) => (!e && r === 12 ? rp.d : col) }), gem(10, 18.5, 2, 2), gem(9.5, CX, 3, 3), gem(10, 28.5, 2, 2), gem(4, 16.5, 1.5, 1.5), gem(3, CX, 1.5, 1.5), gem(4, 30.5, 1.5, 1.5), sparkle(5, 35, true)); } },
  Halo: { w: 0.6, draw: () => merge(solid(D(ell(5.5, CX, 3.2, 10), ell(5.5, CX, 1.6, 8)), "#f6d86066"), solid(D(ell(5.5, CX, 2.4, 9), ell(5.5, CX, 1.4, 7.6)), "#ffe680")) },
  "Cowboy Hat": { w: 3, draw: () => { const felt = ramp("#6b4a2b"); const brim = U(ell(13.5, CX, 2.2, 17), poly([[5.5, 14], [7, 9.5], [11, 12.5]]), poly([[41.5, 14], [40, 9.5], [36, 12.5]])); const crown = poly([[16.5, 3.5], [20.5, 2.5], [CX + 0.5, 4.5], [27.5, 2.5], [31.5, 3.5], [32.5, 13], [15.5, 13]]); return merge(paint(brim, felt), paint(crown, felt, { tex: (r, c, col, rp, e) => (e ? col : r === 10 || r === 11 ? "#2a1c10" : c === 23 || c === 24 ? (r < 9 ? rp.d : col) : col) }), solid(box(10, 22, 11, 25), "#c9a227")); } },
  "Viking Helmet": { w: 2, draw: () => { const horn = poly([[15, 12], [10, 9], [7, 4], [6.5, 0.5], [9.5, 3.5], [13, 6.5], [17, 9]]); return merge(paint(U(horn, flipX(horn)), ramp("#efe4c8")), paint(U(I(dil(SKULL, 1), box(0, 0, 16, N)), box(15, 13, 17, 34), box(17, 23, 25, 24)), ramp("#9aa3ab"), { tex: (r, c, col, rp, e) => (!e && r === 16 && c % 3 === 0 ? "#e8edf2" : !e && r === 8 && Math.abs(c - CX) < 1 ? "#e8edf2" : col) })); } },
  "Wizard Hat": { w: 2, draw: () => merge(paint(poly([[31, 2], [33.5, 13], [13.5, 13]]), ramp("#4b2c7a"), { tex: (r, c, col, rp, e) => (e ? col : (r * 7 + c * 3) % 17 === 0 ? "#ffd84a" : r === 11 || r === 12 ? "#c99a1d" : col) }), paint(ell(13.5, CX, 2, 15), ramp("#3b2264"))) },
  "Chef Hat": { w: 2, draw: () => merge(paint(U(ell(8, 17, 3.5, 4.5), ell(6.5, CX, 4.5, 5), ell(8, 30, 3.5, 4.5)), ramp("#f6f6f2", "#2c2c30"), { tex: (r, c, col, rp, e) => (!e && col === rp.d ? "#d9d9d3" : col) }), paint(I(dil(SKULL, 1), box(9, 0, 15, N)), ramp("#e9e9e4", "#2c2c30"), { tex: (r, c, col, rp, e) => (!e && c % 4 === 0 ? "#cfcfc8" : col) })) },
  "Node Headset": { w: 3, draw: () => merge(paint(I(D(dil(SKULL, 3), dil(SKULL, 1)), box(0, 0, 20, N)), ramp("#2a2e36")), paint(U(box(19, 10, 28, 15), box(19, 32, 28, 37)), ramp("#1c1f26"), { tex: (r, c, col, rp, e) => (!e && (c === 12 || c === 35) && r > 20 && r < 27 ? "#3df2ff" : col) }), paint(line([[13, 28], [17, 31], [20, 31]], 1.4), ramp("#1c1f26"), { outline: false }), solid(box(30, 20, 32, 21), "#3df2ff")) },
  "Squid Buddy": { w: 0.5, draw: () => sprite(["......oooo......", "....ooqqqqoo....", "...oqqqqqqqQo...", "..oqqwqqqqqqQo..", "..oqqqqqqqqqQo..", "..oqkkqqqqkkQo..", "..oqkwqqqqkwQo..", "..oqqqqqqqqqQo..", ".ooqqqqqqqqqQoo.", "oqoqqoqqoqqoqqoq", "oqo.oqooqoo.oqoq", "oo..oq..qo..oqoo", "....oo..oo..oo.."], 2, 15, { o: "#0c3e3a", q: "#2ee6d6", Q: "#18b3a6", k: "#0b1f1e", w: "#f2fffd" }) },
  "Kitsune Mask": { w: 1.5, draw: () => sprite(["oo.......oo.", "oRo.....oRo.", "oWRooooooRo.", "oWWWWWWWWWo.", "oWWWWWWWWWo.", "oRRWWWWWRRo.", "oWWRWWWRWWo.", ".oWWWWWWWo..", ".oWWWWWWWo..", "..oWWRWWo...", "...oWRWo....", "....ooo....."], 5, 13, { o: "#3a2e2a", W: "#f7f4ec", R: "#d63a3a" }) },
  "Army Helmet": { w: 2, draw: () => paint(U(I(dil(SKULL, 2), box(0, 0, 16, N)), box(15, 12, 17, 35)), ramp("#4f5b3a"), { tex: (r, c, col, rp, e) => (e ? col : r >= 16 ? rp.d : (r * 5 + c * 3) % 11 < 2 ? "#39442a" : (r * 3 + c * 7) % 13 === 0 ? "#6f7a52" : col) }) },
  "Bucket Hat": { w: 4, draw: () => paint(U(poly([[16.5, 4], [30.5, 4], [32, 13], [15, 13]]), poly([[10, 16], [15.5, 12], [31.5, 12], [37, 16], [33, 18], [14, 18]])), ramp("#c9b48a"), { tex: (r, c, col, rp, e) => (!e && r === 12 ? rp.d : col) }) },
  "Space Helmet": { w: 0.8, draw: () => { const rim = D(ell(23, CX, 22, 20), ell(23, CX, 20.6, 18.6)); return merge(solid(ell(23, CX, 20.6, 18.6), "#bfe8ff26"), solid(MK((r, c) => has(ell(23, CX, 18.5, 16.5), r, c) && !has(ell(24.5, CX + 1.5, 18.5, 16.5), r, c) && r < 18 && c < CX), "#ffffff70"), paint(rim, ramp("#d8e2ee", "#5d6b7a"))); } },
};

// ---------------- traits: eyes (anchored on the template's pupils) ----------------
const EL = [22.5, 19.5], ER = [22.5, 27.5];
const lens = (cy, cx, ry, rx) => ell(cy, cx, ry, rx);
const EYEWEAR = {
  None: { w: 50 },
  Specs: { w: 10, draw: () => merge(solid(U(lens(22.5, 19.5, 2.6, 3.2), lens(22.5, 27.5, 2.6, 3.2)), "#d8f0ff33"), paint(U(D(lens(22.5, 19.5, 3.2, 3.8), lens(22.5, 19.5, 2.2, 2.8)), D(lens(22.5, 27.5, 3.2, 3.8), lens(22.5, 27.5, 2.2, 2.8)), box(22, 23, 22, 24), box(21, 13, 21, 15), box(21, 32, 21, 34)), ramp("#1b1b1f", "#1b1b1f"), { outline: false, flat: true })) },
  Shades: { w: 12, draw: () => merge(paint(U(box(20, 15, 25, 22), box(20, 25, 25, 32), box(21, 13, 21, 34)), { o: "#0b0b0d", d: "#16161a", m: "#22232a", l: "#3a3d48", h: "#5a5f6e" }), solid(U(box(21, 17, 21, 18), box(21, 27, 21, 28)), "#7a8090")) },
  "Gold Aviators": { w: 2, draw: () => { const a = poly([[15, 20.5], [22.5, 20.5], [22, 24], [19, 26], [16, 24.5]]); return merge(paint(U(a, flipX(a)), { o: "#b8892a", d: "#4a3410", m: "#6b4e1c", l: "#9a7a3c", h: "#c9a860" }), solid(U(box(20, 22, 20, 25), box(20, 13, 20, 15), box(20, 32, 20, 34)), "#d4a62a")); } },
  "3D Glasses": { w: 6, draw: () => merge(paint(U(box(20, 14, 25, 23), box(20, 24, 25, 33)), ramp("#f1f1ee", "#9a9a96")), solid(box(21, 16, 24, 21), "#e2483dcc"), solid(box(21, 26, 24, 31), "#3fa7e0cc")) },
  "Eye Patch": { w: 5, draw: () => merge(solid(line([[14, 18], [24, 21], [34, 24]], 1.3), "#111111"), paint(ell(22.5, 27.5, 3, 3.4), ramp("#1a1a1a", "#000000"))) },
  Monocle: { w: 3, draw: () => merge(solid(ell(22.5, 27.5, 2.6, 2.6), "#ffffff22"), paint(D(ell(22.5, 27.5, 3.6, 3.6), ell(22.5, 27.5, 2.5, 2.5)), ramp("#d4a62a", "#7a5716"), { outline: false }), solid(line([[30.5, 25], [32, 30], [31, 34]], 1), "#c99a1d")) },
  "VR Visor": { w: 2, draw: () => merge(paint(box(19, 13, 25, 34), { o: "#16181d", d: "#1f8ea0", m: "#3df2ff", l: "#a8fbff", h: "#ffffff" }), solid(box(20, 15, 20, 26), "#e8ffff")) },
  "Laser Eyes": { w: 1.5, over: true, draw: () => merge(solid(U(box(21, 20, 24, 47), box(21, 28, 24, 47)), "#ff303055"), solid(U(box(22, 20, 23, 47)), "#ff3a3a"), solid(U(box(22, 19, 23, 21), box(22, 27, 23, 29)), "#fff0f0")) },
  "Gold Lasers": { w: 1, over: true, draw: () => merge(solid(U(box(20, 21, 25, 47), box(20, 29, 25, 47)), "#ffd84a55"), solid(U(box(21, 20, 24, 47), box(21, 28, 24, 47)), "#ffc233"), solid(U(box(22, 20, 23, 47)), "#fffbe6"), solid(U(ell(22.5, 19.5, 3, 3), ell(22.5, 27.5, 3, 3)), "#fff3a6"), solid(U(box(21, 18, 24, 21), box(21, 26, 24, 29)), "#ffffff"), sparkle(22, 19, true), sparkle(22, 27, true)) },
  "Diamond Eyes": { w: 0.25, replaces: true, draw: (sk) => merge(solid(U(MK((r, c) => "pgw".includes(BASE[r][c])), sk.eyes ?? MK(() => false)), sk[5]), gem(22, 19.5, 4, 3.5), gem(22, 27.5, 4, 3.5), sparkle(18, 32, true)) },
  "Deal Shades": { w: 4, draw: () => merge(solid(U(box(20, 14, 21, 33), box(22, 15, 24, 22), box(22, 25, 24, 32), box(25, 16, 25, 21), box(25, 26, 25, 31)), "#0d0d10"), solid(U(box(22, 16, 22, 17), box(23, 18, 23, 18), box(22, 26, 22, 27), box(23, 28, 23, 28)), "#f4f4f4")) },
  "Heart Eyes": { w: 2, replaces: true, draw: (sk) => { const H = [".oo.oo.", "oHLoMMo", "oLMMMDo", ".oMMDo.", "..oDo..", "...o..."]; const pal = { o: "#4a3208", L: "#ffe27a", H: "#fff8d8", M: "#f2c230", D: "#b8861a" }; return merge(solid(U(MK((r, c) => "pgw".includes(BASE[r][c])), sk.eyes ?? MK(() => false)), sk[5]), sprite(H, 21, 16, pal), sprite(H, 21, 25, pal)); } },
  "Steampunk Goggles": { w: 2, draw: () => merge(paint(box(21, 12, 23, 35), ramp("#5a4022")), paint(U(ell(22.5, 19.5, 3.6, 3.6), ell(22.5, 27.5, 3.6, 3.6)), ramp("#b08a3e", "#4a3410")), paint(U(ell(22.5, 19.5, 2.2, 2.2), ell(22.5, 27.5, 2.2, 2.2)), { o: "#2d6b4f", d: "#3d8f6a", m: "#7fd6a5", l: "#c8f5dc", h: "#ffffff" }, { outline: false })) },
  "Ski Goggles": { w: 2, draw: () => merge(paint(box(19, 12, 25, 35), ramp("#16181d")), paint(box(20, 14, 24, 33), { o: "#16181d", d: "#b94fd6", m: "#ff7a45", l: "#ffb36b", h: "#fff0c0" }, { outline: false, tex: (r, c, col) => (r >= 23 ? "#b94fd6" : r === 22 ? "#e2607a" : col) })) },
  "Cyber Monocle": { w: 1.5, draw: () => merge(paint(ell(22.5, 27.5, 3.4, 3.8), ramp("#2a2e35")), paint(ell(22.5, 27.5, 1.8, 2), { o: "#5a0a14", d: "#a01224", m: "#ff2f45", l: "#ff8a96", h: "#ffffff" }, { outline: false }), solid(line([[31, 23], [34, 22]], 1), "#2a2e35")) },
};

// ---------------- traits: face, mouth, beard, ear, neck ----------------
const FACES = {
  None: { w: 60 },
  Freckles: { w: 10, draw: () => solid(MK((r, c) => r >= 24 && r <= 27 && ((c >= 15 && c <= 19) || (c >= 28 && c <= 32)) && (r * 7 + c * 5) % 4 === 0), "#7a3b1f66") },
  "Black Eye": { w: 6, draw: () => merge(solid(MK((r, c) => has(ell(23.2, 27.5, 3.2, 4), r, c) && !"pgwo".includes(BASE[r][c])), "#4a2a5a70"), solid(MK((r, c) => (r === 24 || r === 25) && c >= 25 && c <= 30 && !"pgwo".includes(BASE[r][c])), "#2e1a3a99")) },
  "War Paint": { w: 4, draw: () => solid(U(box(25, 15, 25, 19), box(27, 15, 27, 19), box(25, 28, 25, 32), box(27, 28, 27, 32)), "#c8332e") },
  Scar: { w: 5, draw: () => solid(line([[16.5, 17], [21.5, 27]], 1), "#9b3a3ad0") },
  Teardrop: { w: 3, draw: () => sprite([".t.", "ttt", ".t."], 25, 27, { t: "#1f2a44" }) },
  Plaster: { w: 4, draw: () => merge(paint(box(25, 28, 27, 32), ramp("#f1e6d4", "#b9a88f"), { outline: false }), solid(U(box(26, 29, 26, 31), box(25, 30, 27, 30)), "#c9564b")) },
};
// Every mouth is a hook (the XRPL punks wear an X, Xahau wears the hook): a fishhook on its side,
// ring eye at the left, the shank as the mouth line on row 30, the bend rising at the right corner
// to a one-pixel point that stops short of the nose. It is the same on every punk. Mouth traits
// are only things held in the mouth; nothing redraws or flips the hook.
const HOOK_MOUTH = ["........X.", ".X.......X", "X.XXXXXXX.", ".X........"];
const lip = (sk) => mul(sk[0], 0.7);
const hookMouth = (sk) => sprite(HOOK_MOUTH, 28, 19, { X: lip(sk) });
// held items sit in the right corner of the mouth, centred on the mouth line: one row up and a
// couple of columns out from where they were first drawn
const held = (L, dc, dr = -1) => new Map([...L].filter(([i]) => (i % N) + dc < N).map(([i, v]) => [i + dr * N + dc, v]));
const MOUTHS = {
  None: { w: 60 },
  Pipe: { w: 7, draw: () => held(merge(paint(U(line([[25, 30.5], [33, 31.5]], 1.6), box(27, 32, 31, 36)), ramp("#6b3f22")), solid(box(27, 33, 27, 35), "#2a1a10"), solid(U(box(24, 35, 24, 35), box(22, 36, 22, 36), box(20, 35, 20, 35), box(18, 36, 18, 37)), "#d8d8d8aa")), 1) },
  Cigarette: { w: 5, draw: () => held(merge(sprite(["fwwwwwwe", "FsssssaE"], 30, 25, { f: "#d9a066", F: "#b07a45", w: "#f7f4ee", s: "#cfc9bf", a: "#8f8a82", e: "#ffb03a", E: "#e0483d" }), sprite([".s", "s.", ".s", "s."], 25, 33, { s: "#d8d8d8aa" })), 2) },
  Toothpick: { w: 3, draw: () => held(merge(solid(line([[25, 31.5], [33, 28.5]], 1), "#7a5a2a"), solid(line([[25, 30.5], [33, 27.5]], 1), "#f0dca0")), 2) },
  Cigar: { w: 2, draw: () => held(merge(sprite(["oooooooooo.", "LLyYLLLLaRo", "DDyYDDDDaEo", "oooooooooo."], 29, 25, { o: "#1a100a", L: "#8a5a34", D: "#5e3a1f", y: "#f2c230", Y: "#a8790f", a: "#c9c4bb", R: "#ffb03a", E: "#e0483d" }), sprite(["..s", ".s.", "..s", ".s.", "s.."], 23, 35, { s: "#d8d8d8aa" })), 2) },
};
const JAW = MK((r, c) => has(SKULL, r, c) && r >= 26);
// Facial hair grows out of the skin: the dark outline only runs where it leaves the face,
// and a soft broken fringe sits where it meets skin, so nothing reads as a stuck-on bib.
const FACE_IN = MK((r, c) => has(JAW, r, c) && BASE[r][c] !== "o" && r <= 35);
const JAW1 = dil(JAW, 1);
const cheek = (c) => { const d = Math.abs(c - CX); return d > 8 ? 26 : d > 7 ? 27 : d > 6 ? 28 : d > 5 ? 29 : 28; };
const LIPS = U(box(30, 21, 30, 27), box(31, 22, 31, 25));
const BEARD_FULL = MK((r, c) => has(JAW1, r, c) && c >= 14 && c <= 33 && r >= cheek(c) && (r <= 35 || (r === 36 && c >= 18 && c <= 29) || (r === 37 && c >= 20 && c <= 27)) && !has(LIPS, r, c) && !(r === 28 && (c === 23 || c === 24)));
function whiskers(m, rp, { fringe = true } = {}) {
  const L = new Map(), off = (r, c) => !has(m, r, c) && !has(FACE_IN, r, c) && !has(LIPS, r, c);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!has(m, r, c)) {
      if (fringe && has(m, r + 1, c) && has(FACE_IN, r, c) && !has(LIPS, r, c) && !has(m, r - 1, c) && !has(m, r - 2, c) && (c + r) % 2 === 0) L.set(r * N + c, rp.m + "66");
      continue;
    }
    let col = rp.m;
    if (off(r - 1, c) || off(r + 1, c) || off(r, c - 1) || off(r, c + 1)) col = rp.o;
    else if (off(r + 2, c) || off(r, c + 2) || !has(m, r + 1, c)) col = rp.d;
    else if (!has(m, r - 1, c)) col = c < CX ? rp.l : rp.m;
    else if (c % 3 === 1 && Math.floor((r + c) / 2) % 3 === 0) col = rp.d; // short staggered strands, not dots
    else if (c % 3 === 2 && Math.floor((r + c) / 2) % 3 === 1 && c < CX) col = rp.l;
    L.set(r * N + c, col);
  }
  return L;
}
const BEARDS = {
  None: { w: 55 },
  Stubble: { w: 15, draw: () => { const L = new Map(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (has(BEARD_FULL, r, c) && has(FACE_IN, r, c) && (r + c) % 2 === 0) L.set(r * N + c, has(BEARD_FULL, r - 1, c) || has(LIPS, r - 1, c) ? "#1a100a55" : "#1a100a2c"); return L; } },
  Mustache: { w: 12, draw: (hr) => whiskers(U(box(28, 20, 28, 22), box(28, 25, 28, 27), box(29, 19, 29, 28), box(30, 19, 30, 19), box(30, 28, 30, 28)), hr, { fringe: false }) },
  Goatee: { w: 10, draw: (hr) => whiskers(U(box(32, 22, 32, 25), box(33, 21, 35, 26), box(36, 22, 36, 25)), hr) },
  "Full Beard": { w: 8, draw: (hr) => whiskers(BEARD_FULL, hr) },
};
// fish hook hanging from the left lobe: eye at the top, shank, J-curve, barbed point
const HOOK = ["...SS.", "..S..s", "...Ss.", "....S.", "SS..S.", "S...S.", "Ss..s.", ".sSSs."];
// the loop goes through the lobe: the part in front of the ear is clipped so it reads as pierced,
// and below the lobe the shank passes behind the jaw, so only the curve and barb show beside the head
function hookOnLobe(pal, r0 = 25, c0 = 10) {
  const L = sprite(HOOK, r0, c0, pal);
  // only the piercing pixel on the lobe's edge stays on top; everything else over the head hides behind it
  for (const i of [...L.keys()]) { const r = Math.floor(i / N), c = i % N; if (has(BODY, r, c) && !(r === r0 + 1 && BASE[r][c] === "o")) L.delete(i); }
  return L;
}
const EARRINGS = {
  None: { w: 70 },
  "Gold Stud": { w: 14, draw: () => sprite(["yY", "Yy"], 26, 12, { y: "#f2c230", Y: "#a8790f" }) },
  "Diamond Stud": { w: 0.4, draw: () => merge(gem(27, 12.5, 2.5, 2.5), sparkle(24, 11)) },
  "Gold Hoop": { w: 10, draw: () => solid(D(ell(28.5, 12.5, 2.4, 2), ell(28.5, 12.5, 1.2, 0.9)), "#f2c230") },
  "Black Plug": { w: 6, draw: () => sprite(["kkk", "kGk", "kkk"], 24, 12, { k: "#0a0a0c", G: "#7a8088" }) },
  Fang: { w: 3, draw: () => sprite([".y", "WW", "WW", "Ww", ".w"], 27, 12, { y: "#d4a62a", W: "#f1ead8", w: "#b9b09a" }) },
  "Hook Earring": { w: 5, draw: () => hookOnLobe({ S: "#e8edf2", s: "#9aa3ad" }) },
  "Diamond Hook": { w: 0.3, draw: () => { const h = hookOnLobe({ S: "#ffffff", s: "#7fc8ff" }); return merge(h, sprite([".w.", "wBw", ".b."], 24, 12, { w: "#ffffff", B: "#8fd8ff", b: "#3a78b8" }), sparkle(22, 10)); } },
  "Ear Cuff": { w: 4, draw: () => solid(U(box(20, 12, 20, 13), box(21, 12, 22, 12)), "#d7dde3") },
};
const chain = (col, dk) => solid(MK((r, c) => { const t = (c - CX) / 7.5; const y = 37 + 3 * (1 - t * t); return Math.abs(t) <= 1.05 && Math.abs(r - y) < 0.7; }), col);
// a bowtie replaces the Suit's own necktie: plain shirt front with two buttons instead
const SUIT_PLACKET = merge(solid(I(SHIRT, poly([[22.5, 38], [24.5, 38], [25, 47], [22, 47]])), "#efeeea"), solid(U(box(43, 23, 43, 23), box(45, 23, 45, 23)), "#a9a8a2"));
const NECKS = {
  None: { w: 75 },
  "Gold Chain": { w: 12, draw: () => merge(chain("#f2c230"), solid(MK((r, c) => { const t = (c - CX) / 7.5; return Math.abs(t) <= 1 && Math.abs(r - (37 + 3 * (1 - t * t))) < 0.7 && c % 2 === 0; }), "#a8790f")) },
  "Iced Chain": { w: 0.3, draw: () => merge(solid(MK((r, c) => { const t = (c - CX) / 8; return Math.abs(t) <= 1.05 && Math.abs(r - (36.5 + 3.5 * (1 - t * t))) < 1.1; }), "#bfe6ff"), solid(MK((r, c) => { const t = (c - CX) / 8; return Math.abs(t) <= 1.05 && Math.abs(r - (36.5 + 3.5 * (1 - t * t))) < 1.1 && (r + c) % 2 === 0; }), "#ffffff"), gem(42.5, CX, 3, 3), sparkle(38, 17), sparkle(43, 30)) },
  "Silver Chain": { w: 9, draw: () => merge(chain("#dfe4ea"), solid(MK((r, c) => { const t = (c - CX) / 7.5; return Math.abs(t) <= 1 && Math.abs(r - (37 + 3 * (1 - t * t))) < 0.7 && c % 2 === 0; }), "#8f98a3")) },
  // hand-drawn: two full wings pinched into a darker centre knot, sitting on the collar
  Bowtie: { w: 4, draw: () => sprite(["oo........oo", "oLo..oo..oRo", "oLRooKKooRDo", "oRRRDKKDRRDo", "oRDooKKooDDo", "oDo..oo..oDo", "oo........oo"], 36, 18, { o: OUT, R: "#a3202b", L: "#d24a52", D: "#6f131b", K: "#7d1820" }) },
  Scarf: { w: 6, draw: () => paint(U(I(dil(NECK, 2), box(34, 0, 39, N)), poly([[25, 38], [30, 38], [30.5, 46], [26.5, 46]])), ramp("#c0392b"), { tex: (r, c, col, rp, e) => (!e && r % 3 === 0 ? "#f1e6d0" : col) }) },
  "Dog Tags": { w: 4, draw: () => merge(solid(U(line([[17, 36], [22, 41]], 1), line([[30, 36], [25, 41]], 1)), "#dfe4ea"), paint(box(41, 20, 46, 23), ramp("#c9d0d8", "#1e2228")), paint(box(43, 24, 47, 27), ramp("#aab2bb", "#1e2228")), solid(U(box(43, 21, 44, 22), box(45, 25, 45, 26)), "#f4f7fa")) },
  "Hook Pendant": { w: 2, draw: () => merge(solid(line([[17, 36], [CX, 41], [30, 36]], 1), "#2a2420"), paint(line([[24.5, 41], [24.5, 45], [23, 46], [21.5, 44.5]], 1.4), ramp("#dfe4ea", "#5d6670"), { outline: false })) },
  "Spiked Collar": { w: 2, draw: () => merge(paint(I(dil(NECK, 1), box(35, 0, 38, N)), ramp("#1c1c20", "#050506")), solid(MK((r, c) => has(I(dil(NECK, 1), box(36, 0, 37, N)), r, c) && c % 3 === 1 && c > 15 && c < 32), "#e8edf2"), solid(MK((r, c) => r === 35 && has(dil(NECK, 1), r, c) && c % 3 === 1 && c > 15 && c < 32), "#9aa3ad")) },
};

// ---------------- traits: clothes and companions ----------------
const CLOTHES = {
  "Red Tee": { w: 9, c: "#b8432f" }, "Blue Tee": { w: 9, c: "#2f5f9e" }, "Green Tee": { w: 7, c: "#3d7a4a" }, "White Tee": { w: 7, c: "#e9e6de" }, "Black Tee": { w: 8, c: "#2a2b30" },
  // OneXah mark: the white two-arm spiral on the brand's dark navy, 7x7 on the chest
  // brand tees carry a small pocket logo on the chest, clear of the collar, chains and pendants
  "OneXah Tee": { w: 3, c: "#1c2030", draw: () => sprite([".WW..", "W....", "W.W.W", "....W", "..WW."], 42, 31, { W: "#f4f6fa" }) },
  // XAH Tee: the Xahau mark as a small white pocket logo straight on the navy shirt (no patch): X plus the arrow
  "XAH Tee": { w: 3, c: "#1d1554", draw: () => sprite(["W.W...", ".W..T.", "W.W.TT", "....T."], 43, 31, { W: "#ffffff", T: "#e4e2f5" }) },
  Hoodie: { w: 20, c: "#6b6f76", draw: () => merge(paint(I(SHIRT, box(37, 0, 40, N)), ramp("#55595f"), { outline: false }), solid(U(line([[21, 39], [20.5, 46]], 1), line([[26, 39], [26.5, 46]], 1)), "#eceff3")) },
  "Striped Shirt": { w: 15, c: "#f1efe9", draw: () => solid(MK((r, c) => has(SHIRT, r, c) && r % 3 === 0 && r > 38), "#1f2f57") },
  Suit: { w: 12, c: "#26272e", draw: () => merge(solid(I(SHIRT, poly([[18, 37], [29, 37], [25, 48], [22, 48]])), "#efeeea"), solid(I(SHIRT, poly([[22.5, 38], [24.5, 38], [25, 47], [22, 47]])), "#a3242f"), solid(I(SHIRT, U(line([[18, 37], [22, 46]], 1), line([[29, 37], [25, 46]], 1))), "#15161b")) },
  "Leather Jacket": { w: 10, c: "#2e2624", draw: () => merge(solid(I(SHIRT, poly([[16, 37], [22, 37], [21, 44]])), "#4a3c37"), solid(I(SHIRT, poly([[31, 37], [25, 37], [26, 44]])), "#4a3c37"), solid(I(SHIRT, box(38, 23, 47, 24)), "#b0b6bc")) },
  Kimono: { w: 5, c: "#2b3a67", draw: () => merge(solid(I(SHIRT, U(line([[17, 37], [26, 47]], 2), line([[30, 37], [22, 45]], 2))), "#f1efe9"), solid(MK((r, c) => has(SHIRT, r, c) && (r * 5 + c * 7) % 13 === 0), "#c9a227")) },
  "Ugly Sweater": { w: 4, c: "#b0283a", draw: () => merge(solid(MK((r, c) => has(SHIRT, r, c) && (r === 42 || r === 43) && (c + r) % 3 === 0), "#f4f1ea"), solid(MK((r, c) => has(SHIRT, r, c) && r >= 45 && r <= 46), "#2f7a46"), solid(MK((r, c) => has(SHIRT, r, c) && r === 39), "#2f7a46")) },
  "Captain's Coat": { w: 3, c: "#8e1f24", draw: () => merge(paint(U(ell(40.5, 10.5, 1.6, 3.6), ell(40.5, 36.5, 1.6, 3.6)), ramp("#e0b23a", "#7a5716")), solid(MK((r, c) => (r === 42 || r === 43) && ((c >= 7 && c <= 14 && c % 2 === 0) || (c >= 33 && c <= 40 && c % 2 === 0))), "#e0b23a"), solid(MK((r, c) => (r === 41 || r === 43 || r === 45) && (c === 19 || c === 28)), "#f6d860"), solid(I(SHIRT, poly([[20, 37], [27, 37], [CX, 42]])), "#f4f1ea")) },
  "Lab Coat": { w: 4, c: "#ecefef", draw: () => merge(solid(I(SHIRT, U(line([[17, 37], [22, 46]], 1), line([[30, 37], [25, 46]], 1))), "#aab1b6"), paint(box(41, 30, 44, 34), ramp("#dfe4e6", "#aab1b6")), solid(box(39, 32, 41, 32), "#2f6bd8")) },
  Turtleneck: { w: 5, c: "#1f1f23", draw: () => paint(U(I(dil(NECK, 2), box(32, 0, 39, N)), I(BODY, box(37, 15, 40, 32))), ramp("#2a2a30"), { tex: (r, c, col, rp, e) => (!e && r % 2 === 0 ? rp.d : col) }) },
  "Camo Jacket": { w: 4, c: "#4f5b3a", draw: () => merge(solid(MK((r, c) => has(SHIRT, r, c) && r > 38 && ((r * 5 + c * 3) % 11 < 3) && BASE[r][c] !== "o"), "#333d24"), solid(MK((r, c) => has(SHIRT, r, c) && r > 38 && (r * 3 + c * 7) % 13 < 2), "#7a7350"), solid(I(SHIRT, box(38, 23, 47, 24)), "#23291a")) },
  Tracksuit: { w: 5, c: "#1f3b8a", draw: () => merge(solid(I(SHIRT, U(line([[9, 47], [13, 40], [17, 38]], 1.6), line([[38, 47], [34, 40], [30, 38]], 1.6))), "#f4f1ea"), solid(I(SHIRT, box(38, 23, 47, 24)), "#c9ced6")) },
};
// shoulder pets sit on the punk's right shoulder (viewer's left), away from anything held in the
// mouth; the sprites are drawn facing the other way and mirrored, so they still face the punk.
// Earrings on that side are simply hidden behind the pet.
const mirror = (L) => new Map([...L].map(([i, v]) => [Math.floor(i / N) * N + (N - 1 - (i % N)), v]));
const COMPANIONS = {
  None: { w: 90 },
  Raven: { w: 2, draw: () => mirror(sprite(["....oooo..", "...oKKKKo.", "ooooKrKKKo", "oGGgKKKKKo", ".oooKKhhKo", "...oKhhhBo", "...oKhhBBo", "...oKKhBBo", "....oKBBBo", "....oKBBo.", ".....ooBBo", "....ff.oo."], 29, 34, { o: "#050507", K: "#2b2e3f", B: "#191a24", h: "#6a74b0", G: "#c3c8d2", g: "#7a7f8a", r: "#ff4d3d", f: "#8a8f99" })) },
  // Badger: sits on the shoulder in profile, snout toward the punk - white head, a dark stripe from the snout through the eye to a white-tipped ear, dark chest and legs, grey coat
  Badger: { w: 2, draw: () => mirror(sprite(["........oo..", ".......oWKo.", "...ooooWKKo.", "..oWWWWKKKGo", ".oWWKKeKKWGo", "oNWKKWWWWWGo", "oWWWWWWWWGGo", ".oooDDWWGGGo", "...oDDDGGGGo", "...oDDGGGGDo", "...oDDGGGDDo", "...oDoDGDoDo", "...oo.ooo.o."], 28, 33, { o: OUT, W: "#f1efe9", K: "#2a2c33", e: "#e9e9ea", N: "#16110f", G: "#8b8f98", D: "#3a3c44" })) },
  Parrot: { w: 3, draw: () => mirror(sprite(["...oooo..", "..oggggo.", ".ogwkgggo", "oyyogggGo", "oyoggggGo", ".o.rggGGo", "..orrgGGo", "..orrrGGo", "..obrrGo.", "..obbbo..", "...obo...", "..yy.yy.."], 29, 34, { o: OUT, g: "#3fae4a", G: "#2a7a34", y: "#f2c230", w: "#ffffff", k: "#111111", r: "#d6402e", b: "#2f6bd8" })) },
  "Shoulder Squid": { w: 1.5, draw: () => mirror(sprite(["...oo...", "..oqqo..", ".oqqqqo.", ".oqqqQo.", ".oqkqkqo", ".oqqqqQo", "..oqqQo.", ".oqoqoqo", ".oqoqoqo", "..o.o.o."], 31, 35, { o: "#0c3e3a", q: "#2ee6d6", Q: "#18b3a6", k: "#0b1f1e" })) },
  Crab: { w: 2.5, draw: () => mirror(sprite([".oo.......oo.", "occo.....occo", "oco..k.k..oco", ".ooocccccooo.", "..occccccccoo", ".oCCCCCCCCCo.", ".o.o.o.o.o.o."], 34, 33, { o: "#3a0e0a", c: "#e0483d", C: "#b0342c", k: "#111111" })) },
  Drone: { w: 2, draw: () => sprite(["wwwww...wwwww", "..o.......o..", "..ooooooooo..", "..okkkrkkko..", "...okkkkko...", "....ooooo...."], 3, 33, { w: "#d7dde399", o: "#16191d", k: "#3a3f47", r: "#ff3b3b" }) },
  "Ghost Wisp": { w: 1, draw: () => sprite(["...ooo...", "..oGGGo..", ".oGGGGGo.", ".oGkGkGo.", ".oGGGGGo.", ".oGGoGGo.", ".oGGGGGo.", ".oGGGGGGo", "..oGoGoGo", "...o.o.o."], 5, 37, { o: "#9aaecbd0", G: "#eef3ffd9", k: "#26304a" }) },
};

// ---------------- weights, labels, rules ----------------
const W = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.w]));
export const TRAITS = {
  gender: { Male: 97, Female: 3 },
  type: { Porcelain: 1580, Honey: 1738, Tan: 1738, Umber: 1501, Ebony: 1343, Drowned: 800, Skull: 450, Robot: 300, Oni: 220, Ghost: 150, Gilded: 80, Squid: 50, Alien: 25, Diamond: 12 },
  background: { "Ledger Blue": 30, "Hook Teal": 20, Slate: 20, Oxblood: 12, Sand: 10, Rust: 6, Gold: 1.5, Void: 0.5, Starfield: 2, Sunset: 2, "Ledger Grid": 1.5, Embers: 1.5, Snowfall: 1.5, "Diamond Dust": 0.15 },
  head: W(HEADS), hair: { Black: 30, Brown: 28, Blonde: 16, Ginger: 10, White: 6, Ash: 6, Crimson: 4 },
  eyes: W(EYEWEAR), face: W(FACES), mouth: W(MOUTHS), beard: W(BEARDS), ear: W(EARRINGS), neck: W(NECKS), clothes: W(CLOTHES), companion: W(COMPANIONS),
};
export const KEYS = ["type", "gender", "background", "head", "hair", "eyes", "face", "mouth", "beard", "ear", "neck", "clothes", "companion"];
export const LABELS = { type: "Skin", gender: "Gender", background: "Background", head: "Head", hair: "Hair Colour", eyes: "Eyes", face: "Face", mouth: "Mouth", beard: "Facial Hair", ear: "Ear", neck: "Neck", clothes: "Clothes", companion: "Companion" };
export const LAYER_ORDER = ["background + pattern", "template + type", "clothes", "neck", "face", "facial hair", "mouth", "ear", "eyes", "head", "companion"];
export const ANCHORS = { crown: [0, 8], scalp: [8, 15], brow: [19, 21], eyes: [21, 24], ears: [20, 27], cheeks: [24, 28], nose: [25, 27], mouth: [28, 32], jaw: [30, 37], shoulder: [29, 41], neck: [34, 39], chest: [38, 47] };
export const accessories = (p) => ["head", "eyes", "face", "mouth", "beard", "ear", "neck", "companion"].filter((k) => p[k] && p[k] !== "None").length;
let ALIEN_OK = null;
function alienEyewearOK() {
  if (ALIEN_OK) return ALIEN_OK;
  const sk = Object.assign(TYPES.Alien.skin(), { eyes: ALIEN_EYES });
  ALIEN_OK = new Set(["None", "Laser Eyes", "Gold Lasers"]);
  for (const [name, t] of Object.entries(EYEWEAR)) {
    if (!t.draw) continue;
    if (t.replaces) { ALIEN_OK.add(name); continue; }
    const L = t.draw(sk);
    let ok = true; for (let i = 0; i < N * N && ok; i++) if (ALIEN_EYES[i] && !L.has(i)) ok = false;
    if (ok) ALIEN_OK.add(name);
  }
  return ALIEN_OK;
}
export function allowed(p, key) {
  const all = Object.keys(TRAITS[key]);
  const fem = p.gender === "Female";
  if (key === "head") {
    if (p.type === "Squid") return all.filter((v) => !HAIR_HEADS.has(v)); // the mantle leaves no room for hair
    if (fem) return all.filter((v) => FEMALE_HAIR.has(v) || (!HAIR_HEADS.has(v) && v !== "None")); // her own styles, or any hat
    const male = all.filter((v) => !FEMALE_HAIR.has(v));
    return HAIRLESS.includes(p.type) ? male.filter((v) => !HAIR_HEADS.has(v)) : male;
  }
  if (key === "mouth" && p.type === "Alien") return ["None", "Cigarette", "Pipe", "Cigar"].filter((v) => all.includes(v));
  if (key === "mouth") return p.type === "Squid" ? ["None"] : p.type === "Robot" ? ["None", "Pipe"] : p.type === "Ghost" ? ["None"] : p.type === "Skull" ? ["None", "Pipe", "Cigar", "Cigarette"] : all;
  if (key === "eyes" && p.type === "Alien") return all.filter((v) => alienEyewearOK().has(v));
  if (key === "beard") return !fem && ["Human", "Drowned", "Oni"].includes(kindOf(p)) ? all : ["None"];
  if (key === "face") return ["Human", "Drowned", "Oni", "Ghost"].includes(kindOf(p)) ? all : ["None"];
  if (key === "ear") return ["Squid", "Skull", "Alien"].includes(p.type) || p.head === "Hood" ? ["None"] : all; // a hood covers the ears
  if (key === "hair" && TYPES[p.type]?.hair) return []; // statues and robots have hair in their own material
  if (key === "hair" && fem && p.type !== "Squid") return all;
  if (key === "hair") return HAIR_HEADS.has(p.head) || (p.beard && p.beard !== "None" && p.beard !== "Stubble") ? all : [];
  return all;
}
function pick(rand, weights, keys) { const total = keys.reduce((s, k) => s + weights[k], 0); let r = rand() * total; for (const k of keys) if ((r -= weights[k]) < 0) return k; return keys.at(-1); }
export function roll(rand) { const p = {}; for (const key of ["type", "gender", "background", "clothes", "head", "eyes", "face", "mouth", "beard", "ear", "neck", "companion", "hair"]) { const ok = allowed(p, key); if (ok.length) p[key] = pick(rand, TRAITS[key], ok); } return p; }
export function mulberry32(seed) { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------- render ----------------
export function render(p, { transparent = false } = {}) {
  const out = new Uint8ClampedArray(N * N * 4);
  // background, nearest-doubled from the 24-cell pattern grid so it stays crisp
  const bgHex = BACKGROUND[p.background] ?? BACKGROUND.Slate, [br, bgc, bb] = hx(bgHex);
  if (!transparent) for (let i = 0; i < N * N; i++) out.set([br, bgc, bb, 255], i * 4);
  const pat = BG_PATTERN[p.background];
  if (pat && !transparent) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const ch = pat.art[r >> 1][c >> 1]; if (ch !== "." && pat.pal[ch]) { const [R, G, B] = hx(pat.pal[ch]); out.set([R, G, B, 255], (r * N + c) * 4); } }
  const bgCopy = out.slice();
  const put = (i, col) => {
    if (col === "BG") { out.set(bgCopy.subarray(i * 4, i * 4 + 4), i * 4); return; }
    const [R, G, B, A] = hx(col), j = i * 4;
    if (A === 255) { out[j] = R; out[j + 1] = G; out[j + 2] = B; out[j + 3] = 255; return; }
    const a = A / 255; out[j] = R * a + out[j] * (1 - a); out[j + 1] = G * a + out[j + 1] * (1 - a); out[j + 2] = B * a + out[j + 2] * (1 - a); out[j + 3] = Math.max(out[j + 3], A);
  };
  const T = TYPES[kindOf(p)] ?? TYPES.Human, sk = T.skin(p);
  const cl = CLOTHES[p.clothes] ?? CLOTHES["Black Tee"], [cr, cg, cb] = hx(cl.c), [sr, sg, sb] = hx(SHIRT_REF.c);
  const shirt = (ref) => { const [r, g, b] = hx(ref); return hex(cr * r / sr, cg * g / sg, cb * b / sb); };
  const basePal = { o: T.out ?? OUT, p: T.pupil ?? "#1a120c", w: T.white ?? "#f4efe6", g: T.glint ?? "#ffffff", C: shirt(SHIRT_REF.C), c: shirt(SHIRT_REF.c), k: shirt(SHIRT_REF.k), K: shirt(SHIRT_REF.K) };
  for (let i = 0; i < 8; i++) basePal[String(i + 1)] = sk[i];
  const fem = p.gender === "Female", TPL = fem ? BASE_F : BASE;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const ch = TPL[r][c]; if (ch !== ".") put(r * N + c, basePal[ch]); }
  const extras = typeExtras(p, sk), layers = [...extras], later = [];
  if (fem && T.lashes !== false) layers.push(new Map(LASHES.map(([r, c]) => [r * N + c, "#1a120c"])));
  const hc = T.hair ?? HAIR[p.hair] ?? HAIR.Brown, hr = ramp(hc, mul(hc, 0.32));
  let held_ = null;
  for (const [set, key, arg] of [[CLOTHES, "clothes"], [NECKS, "neck"], [FACES, "face"], [BEARDS, "beard", hr], [MOUTHS, "mouth", sk], [EARRINGS, "ear"], [EYEWEAR, "eyes", Object.assign([...sk], { eyes: T.eyes })], [HEADS, "head", hr], [COMPANIONS, "companion"]]) {
    const t = set[p[key]];
    if (key === "mouth") layers.push(hookMouth(sk));
    if (key === "head" && fem && p.type !== "Squid" && p.head !== "Hood" && !HAIR_HEADS.has(p.head)) layers.push(femaleUnder(hr, !t?.draw || SCALP_OPEN.has(p.head)));
    // beams (over: true) shine through hair, hoods and helmets, so they draw after the head layer
    const drawn = t?.draw ? t.draw(arg ?? hr, p) : null;
    if (drawn && t.over) later.push(drawn); else if (drawn) layers.push(drawn);
    if (key === "mouth") held_ = drawn;
    // whatever is held in the mouth stays in front of a shoulder companion: redraw it where the two overlap
    if (key === "companion" && drawn && held_) layers.push(new Map([...held_].filter(([i]) => drawn.has(i))));
    if (key === "clothes" && p.clothes === "Suit" && p.neck === "Bowtie") layers.push(SUIT_PLACKET);
    if (key === "head") layers.push(...later);
    if (key === "neck" && extras.front) layers.push(...extras.front);
  }
  for (const L of layers) for (const [i, col] of L) put(i, col);
  return out;
}
