// Xahau Punks sprite system. One 24x24 template; every trait is a layer drawn
// on fixed anchor rows, so any combination lines up. Shared by the generator
// (node) and the website (browser). Rows are written as run-length segments:
// ".8 o8 .8" = 8 transparent, 8 outline, 8 transparent. Every row must be 24.
export const SIZE = 24;

function parse(spec) {
  let out = "";
  for (const tok of spec.trim().split(/\s+/)) out += tok[0].repeat(tok.length > 1 ? Number(tok.slice(1)) : 1);
  if (out.length !== SIZE) throw new Error(`row is ${out.length} wide, expected ${SIZE}: "${spec}"`);
  return out;
}
function layer(rows) {
  const g = Array.from({ length: SIZE }, () => ".".repeat(SIZE));
  for (const [key, spec] of Object.entries(rows)) {
    const row = parse(spec);
    for (const part of key.split(",")) {
      const [a, b] = part.split("-").map(Number);
      for (let r = a; r <= (Number.isNaN(b) || b === undefined ? a : b); r++) g[r] = row;
    }
  }
  return g;
}

// ---- the template: anchor rows every trait is drawn against ----
export const ANCHORS = {
  crown: [0, 3], scalp: [3, 6], brow: [9, 9], eyes: [10, 11], ears: [10, 13], nose: [12, 12],
  mouth: [13, 15], jaw: [15, 19], neck: [19, 21], chest: [21, 23],
};
const BASE = layer({
  "4": ".8 o8 .8",
  "5": ".7 o1 s8 o1 .7",
  "6-8": ".6 o1 s10 o1 .6",
  "9": ".6 o1 s2 S2 s2 S2 s2 o1 .6",
  "10": ".5 o1 s3 w1 p1 s2 w1 p1 s3 o1 .5",
  "11": ".5 o1 s12 o1 .5",
  "12": ".5 o1 s6 S1 s5 o1 .5",
  "13": ".6 o1 s10 o1 .6",
  "14": ".6 o1 s3 m4 s3 o1 .6",
  "15-16": ".6 o1 s10 o1 .6",
  "17": ".7 o1 s8 o1 .7",
  "18": ".8 o1 s6 o1 .8",
  "19": ".9 o1 S4 o1 .9",
  "20": ".9 o1 s4 o1 .9",
  "21": ".6 o1 c3 s4 c3 o1 .6",
  "22": ".4 o1 c14 o1 .4",
  "23": ".3 o1 c16 o1 .3",
});

// ---- palettes ----
const SKIN = {
  Porcelain: { s: "#f3d6bf", S: "#dcb597", m: "#b4675b", o: "#2a1a12" },
  Honey: { s: "#e3b98f", S: "#c89a6e", m: "#9c5745", o: "#2a1a12" },
  Tan: { s: "#c58b5c", S: "#a76f43", m: "#7a3d2d", o: "#24150e" },
  Umber: { s: "#8f5b3a", S: "#714529", m: "#4b2318", o: "#1a0f0a" },
  Ebony: { s: "#5c3a26", S: "#452a1b", m: "#2c130b", o: "#140b07" },
};
const EYE = { w: "#f3efe8", p: "#1b1b1b" };
export const HAIR = { Black: "#1c1a1a", Brown: "#5a3a22", Blonde: "#d9b45a", Ginger: "#b4532a", White: "#e8e4dc", Pink: "#ff5fa2", Lime: "#9be15d" };
export const BACKGROUND = { "Ledger Blue": "#4a6a8a", "Hook Teal": "#2f7d78", Slate: "#5c6573", Plum: "#644a72", Sand: "#b9a47e", Coral: "#c9705a", Gold: "#c9a227", Void: "#121317" };

const TYPE_ART = {
  Human: { pal: (p) => ({ ...EYE, ...SKIN[p.skin ?? "Honey"] }) },
  Drowned: {
    pal: () => ({ s: "#87a99c", S: "#6a8c7f", o: "#1b2925", w: "#dce8e1", p: "#3a1414", m: "#3f5a50", B: "#cfc7ab" }),
    overlay: layer({ "7": ".14 B1 .9", "8": ".13 B1 .10", "16": ".8 B1 .15" }),
  },
  Skull: {
    pal: () => ({ s: "#e9e2cf", S: "#bfb59c", o: "#2a2620", w: "#1d1a16", p: "#1d1a16", m: "#2a2620", k: "#1d1a16", t: "#f4efe2" }),
    overlay: layer({ "9": ".7 s10 .7", "10-11": ".9 k2 .2 k2 .9", "12": ".11 k2 .11", "14": ".10 t1 k1 t1 k1 .10", "15": ".10 k1 t1 k1 t1 .10" }),
  },
  Robot: {
    pal: () => ({ s: "#a9b0b8", S: "#7f878f", o: "#23272c", w: "#7ff0ff", p: "#1a7f9a", m: "#23272c", r: "#e0483d", a: "#6b737c", v: "#e8edf2" }),
    overlay: layer({ "1": ".11 r2 .11", "2-3": ".11 a2 .11", "6": ".7 v1 .8 v1 .7", "9": ".7 s10 .7", "10": ".9 w2 .2 w2 .9", "11": ".9 p2 .2 p2 .9", "14": ".10 m1 v1 m1 v1 .10", "17": ".8 v1 .6 v1 .8" }),
  },
  Squid: {
    pal: () => ({ s: "#2ee6d6", S: "#18b3a6", o: "#0c3e3a", w: "#f7f2de", p: "#0b1f1e", m: "#18b3a6", q: "#f7f2de" }),
    overlay: layer({
      "0": ".10 o1 s2 o1 .10", "1": ".9 o1 s4 o1 .9", "2": ".8 o1 S1 s4 S1 o1 .8", "3": ".7 o1 S1 s6 S1 o1 .7", "4": ".7 o1 s8 o1 .7",
      "10-12": ".5 X1 o1 .10 o1 X1 .5", "14": ".10 s4 .10",
      "17": ".7 o1 s8 o1 .7", "18-19": ".8 s1 o1 s1 o1 s1 o1 s1 .9", "20": ".8 s1 o1 q1 o1 s1 o1 q1 .9", "21": ".7 s1 o1 s1 o1 s1 o1 s1 .10",
    }),
  },
};

// ---- traits: art + weight ----
const HAIR_HEADS = new Set(["Buzz Cut", "Short Hair", "Messy Hair", "Mohawk", "Long Hair"]);
const HEAD = {
  None: { w: 8 },
  "Buzz Cut": { w: 10, rows: { "4": ".8 h8 .8", "5": ".7 o1 h8 o1 .7" } },
  "Short Hair": { w: 14, rows: { "3": ".8 h8 .8", "4": ".7 h10 .7", "5": ".6 h12 .6", "6-7": ".6 h2 .8 h2 .6" } },
  "Messy Hair": { w: 12, rows: { "2": ".9 h1 .2 h1 .2 h1 .8", "3": ".8 h9 .7", "4": ".7 h11 .6", "5": ".6 h12 .6", "6": ".6 h3 .7 h2 .6", "7": ".6 h2 .9 h1 .6", "8": ".6 h1 .17" } },
  Mohawk: { w: 7, rows: { "0-3": ".11 h2 .11", "4": ".10 h4 .10", "5": ".11 h2 .11" } },
  "Long Hair": { w: 10, rows: { "3": ".8 h8 .8", "4": ".7 h10 .7", "5": ".6 h12 .6", "6": ".5 h3 .8 h3 .5", "7-17": ".5 h2 .10 h2 .5", "18-19": ".5 h3 .8 h3 .5", "20": ".6 h2 .8 h2 .6" } },
  Bandana: { w: 6, pal: { r: "#c0392b", R: "#8e2a20" }, rows: { "4": ".8 r8 .8", "5": ".7 r10 .7", "6": ".6 r12 R2 .4", "7": ".6 R12 .1 R1 .4" } },
  Beanie: { w: 7, pal: { n: "#1d2a44", t: "#2ee6d6", q: "#f3ecd6" }, rows: { "1": ".11 q2 .11", "2": ".9 n6 .9", "3": ".8 n8 .8", "4": ".7 n10 .7", "5": ".6 n12 .6", "6": ".6 t12 .6", "7": ".6 n12 .6" } },
  Tricorn: { w: 4, pal: { k: "#1b1a1f", g: "#c9a227" }, rows: { "1": ".8 k8 .8", "2": ".7 k10 .7", "3": ".6 k12 .6", "4": ".3 g3 k12 g3 .3", "5": ".3 g1 k16 g1 .3", "6": ".4 g16 .4" } },
  Cap: { w: 8, pal: { a: "#b03a2e", A: "#7d281f" }, rows: { "3": ".8 a8 .8", "4": ".7 a10 .7", "5": ".6 a12 .6", "6": ".6 A16 .2" } },
  "Top Hat": { w: 4, pal: { k: "#16161a", v: "#7a2d3a" }, rows: { "0-2": ".8 k8 .8", "3": ".8 v8 .8", "4": ".5 k14 .5" } },
  Hood: { w: 4, pal: { d: "#3a3d44" }, rows: { "3": ".7 d10 .7", "4": ".6 d12 .6", "5": ".5 d14 .5", "6-19": ".5 d2 .10 d2 .5", "20-21": ".4 d4 .8 d4 .4" } },
  Crown: { w: 0.8, pal: { g: "#e0b23a", r: "#c0392b", b: "#2f6bd8" }, rows: { "1": ".8 g1 .2 g2 .2 g1 .8", "2": ".8 g1 .1 g4 .1 g1 .8", "3": ".8 g8 .8", "4": ".8 g2 r1 g2 b1 g2 .8" } },
  Halo: { w: 0.6, pal: { y: "#f6d860" }, rows: { "0": ".9 y6 .9", "1": ".8 y1 .6 y1 .8", "2": ".9 y6 .9" } },
};
const EYES = {
  None: { w: 50 },
  Specs: { w: 10, pal: { k: "#1b1b1f" }, rows: { "9": ".8 k3 .2 k3 .8", "10": ".7 k2 .2 k2 .2 k2 .7", "11": ".8 k3 .2 k3 .8" } },
  Shades: { w: 12, pal: { k: "#111114", l: "#4a4f5a" }, rows: { "10": ".6 k3 l1 k4 l1 k3 .6", "11": ".8 k3 .2 k3 .8" } },
  "Gold Aviators": { w: 2, pal: { g: "#d4a62a", k: "#2b2414" }, rows: { "9": ".7 g4 .2 g4 .7", "10": ".6 g1 k4 g2 k4 g1 .6", "11": ".7 k4 .2 k4 .7", "12": ".8 g2 .4 g2 .8" } },
  "3D Glasses": { w: 6, pal: { k: "#f1f1ee", r: "#e2483d", b: "#3fa7e0" }, rows: { "9": ".7 k10 .7", "10": ".6 k2 r3 k2 b3 k2 .6", "11": ".7 k4 .2 k4 .7" } },
  "Eye Patch": { w: 5, pal: { k: "#111111" }, rows: { "9": ".6 k12 .6", "10-11": ".13 k3 .8" } },
  Monocle: { w: 3, pal: { g: "#d4a62a" }, rows: { "9": ".12 g4 .8", "10": ".12 g1 .2 g1 .8", "11": ".12 g4 .8", "12": ".15 g1 .8", "13-14": ".16 g1 .7" } },
  "VR Visor": { w: 2, pal: { k: "#16181d", v: "#3df2ff", V: "#c9fbff" }, rows: { "9": ".6 k12 .6", "10": ".6 k1 v3 V1 v6 k1 .6", "11": ".6 k12 .6" } },
};
const MOUTH = {
  None: { w: 60 },
  Smile: { w: 14, rows: { "13": ".9 m1 .4 m1 .9" } },
  Grin: { w: 8, pal: { t: "#f4efe2" }, rows: { "13": ".9 m1 .4 m1 .9", "14": ".10 t4 .10" } },
  Pipe: { w: 7, pal: { p: "#6b3f22", P: "#4a2a16", g: "#c8c8c8" }, rows: { "9": ".18 g1 .5", "10": ".17 g1 .6", "12-13": ".16 P2 .6", "14": ".13 p5 .6" } },
  "Bubble Gum": { w: 5, pal: { b: "#ff7ab8", B: "#ffd1e6" }, rows: { "13": ".10 b1 B1 b2 .10", "14": ".9 b6 .9", "15": ".10 b4 .10" } },
  "Gold Tooth": { w: 3, pal: { y: "#f2c230" }, rows: { "14": ".11 y1 .12" } },
};
const BEARD = {
  None: { w: 55 },
  Stubble: { w: 15, pal: { x: "#1a100a66" }, rows: { "15": ".7 x1 .1 x1 .1 x1 .1 x1 .1 x1 .8", "16": ".8 x1 .1 x1 .1 x1 .1 x1 .9", "17": ".9 x1 .1 x1 .1 x1 .10", "18": ".10 x1 .1 x1 .11" } },
  Mustache: { w: 12, rows: { "13": ".9 h6 .9" } },
  Goatee: { w: 10, rows: { "15-16": ".10 h4 .10", "17": ".11 h2 .11" } },
  "Full Beard": { w: 8, rows: { "13": ".9 h6 .9", "14": ".7 h3 .4 h3 .7", "15-17": ".7 h10 .7", "18": ".8 h8 .8", "19": ".9 h6 .9" } },
};
const EAR = {
  None: { w: 70 },
  "Gold Stud": { w: 14, pal: { y: "#f2c230" }, rows: { "13": ".5 y1 .18" } },
  "Gold Hoop": { w: 10, pal: { y: "#f2c230" }, rows: { "13": ".4 y1 .1 y1 .17", "14": ".5 y1 .18" } },
  Pearl: { w: 6, pal: { w: "#f4f1ea", W: "#c9c4b8" }, rows: { "13": ".5 w1 .18", "14": ".5 W1 .18" } },
};
const NECK = {
  None: { w: 75 },
  "Gold Chain": { w: 12, pal: { y: "#f2c230" }, rows: { "21": ".9 y1 .4 y1 .9", "22": ".10 y4 .10" } },
  "Silver Chain": { w: 9, pal: { y: "#d7dde3" }, rows: { "21": ".9 y1 .4 y1 .9", "22": ".10 y4 .10" } },
  Bowtie: { w: 4, pal: { r: "#b0242f", R: "#7a1820" }, rows: { "21": ".9 r2 R2 r2 .9" } },
};
const CLOTHES = {
  "Red Tee": { w: 9, c: "#b8432f" }, "Blue Tee": { w: 9, c: "#2f5f9e" }, "Green Tee": { w: 7, c: "#3d7a4a" }, "White Tee": { w: 7, c: "#e9e6de" }, "Black Tee": { w: 8, c: "#1f2024" },
  Hoodie: { w: 20, c: "#6b6f76", pal: { w: "#eceff3", C: "#55595f" }, rows: { "21": ".7 C3 .4 C3 .7", "22-23": ".10 w1 .2 w1 .10" } },
  "Striped Shirt": { w: 15, c: "#f1efe9", pal: { n: "#1f2f57" }, rows: { "22": ".5 n14 .5" } },
  Suit: { w: 12, c: "#24252b", pal: { w: "#efeeea", r: "#a3242f" }, rows: { "21": ".9 w1 .4 w1 .9", "22": ".9 w2 r2 w2 .9", "23": ".10 w1 r2 w1 .10" } },
  "Leather Jacket": { w: 10, c: "#2a2423", pal: { L: "#4a3c37", z: "#a8aeb4" }, rows: { "21": ".7 L3 .4 L3 .7", "22-23": ".11 z1 .12" } },
};
for (const set of [HEAD, EYES, MOUTH, BEARD, EAR, NECK, CLOTHES]) for (const t of Object.values(set)) if (t.rows) t.art = layer(t.rows);

export const TRAITS = {
  type: { Human: 8300, Drowned: 900, Skull: 500, Robot: 250, Squid: 50 },
  skin: { Porcelain: 20, Honey: 22, Tan: 22, Umber: 19, Ebony: 17 },
  background: { "Ledger Blue": 30, "Hook Teal": 20, Slate: 20, Plum: 12, Sand: 10, Coral: 6, Gold: 1.5, Void: 0.5 },
  head: Object.fromEntries(Object.entries(HEAD).map(([k, v]) => [k, v.w])),
  hair: { Black: 30, Brown: 28, Blonde: 16, Ginger: 10, White: 6, Pink: 5, Lime: 5 },
  eyes: Object.fromEntries(Object.entries(EYES).map(([k, v]) => [k, v.w])),
  mouth: Object.fromEntries(Object.entries(MOUTH).map(([k, v]) => [k, v.w])),
  beard: Object.fromEntries(Object.entries(BEARD).map(([k, v]) => [k, v.w])),
  ear: Object.fromEntries(Object.entries(EAR).map(([k, v]) => [k, v.w])),
  neck: Object.fromEntries(Object.entries(NECK).map(([k, v]) => [k, v.w])),
  clothes: Object.fromEntries(Object.entries(CLOTHES).map(([k, v]) => [k, v.w])),
};
export const KEYS = ["type", "skin", "background", "head", "hair", "eyes", "mouth", "beard", "ear", "neck", "clothes"];
export const LABELS = { type: "Type", skin: "Skin", background: "Background", head: "Head", hair: "Hair Colour", eyes: "Eyes", mouth: "Mouth", beard: "Facial Hair", ear: "Ear", neck: "Neck", clothes: "Clothes" };
export const LAYER_ORDER = ["background", "type (base + overlay)", "clothes", "neck", "facial hair", "mouth", "ear", "eyes", "head"];
export const accessories = (p) => ["head", "eyes", "mouth", "beard", "ear", "neck"].filter((k) => p[k] && p[k] !== "None").length;

// ---- rules: which values a punk may roll ----
export function allowed(p, key) {
  const all = Object.keys(TRAITS[key]);
  if (key === "skin") return p.type === "Human" ? all : [];
  if (key === "head") return ["Robot", "Squid"].includes(p.type) ? all.filter((v) => !HAIR_HEADS.has(v)) : all;
  if (key === "mouth") return p.type === "Squid" ? ["None"] : p.type === "Robot" ? ["None", "Pipe"] : all;
  if (key === "beard") return ["Human", "Drowned"].includes(p.type) ? all : ["None"];
  if (key === "ear") return p.type === "Squid" ? ["None"] : all;
  if (key === "hair") return HAIR_HEADS.has(p.head) || (p.beard && p.beard !== "None" && p.beard !== "Stubble") ? all : [];
  return all;
}
function pick(rand, weights, keys) {
  const total = keys.reduce((s, k) => s + weights[k], 0);
  let r = rand() * total;
  for (const k of keys) if ((r -= weights[k]) < 0) return k;
  return keys.at(-1);
}
export function roll(rand) {
  const p = {};
  for (const key of ["type", "skin", "background", "clothes", "head", "eyes", "mouth", "beard", "ear", "neck", "hair"]) {
    const ok = allowed(p, key);
    if (ok.length) p[key] = pick(rand, TRAITS[key], ok);
  }
  return p;
}
export function mulberry32(seed) {
  let a = (seed ^ 0x9e3779b9) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---- render: 24x24 RGBA ----
const rgba = (hex) => { const h = hex.slice(1); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) : 255]; };
export function render(p, { transparent = false } = {}) {
  const out = new Uint8ClampedArray(SIZE * SIZE * 4);
  const bg = BACKGROUND[p.background] ?? BACKGROUND.Slate;
  if (!transparent) { const [r, g, b] = rgba(bg); for (let i = 0; i < SIZE * SIZE; i++) out.set([r, g, b, 255], i * 4); }
  const T = TYPE_ART[p.type] ?? TYPE_ART.Human;
  const typePal = { ...T.pal(p), X: transparent ? "#00000000" : bg, h: HAIR[p.hair] ?? HAIR.Black };
  const draw = (art, pal) => {
    if (!art) return;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const ch = art[r][c]; if (ch === ".") continue;
      const hex = pal[ch]; if (!hex) continue;
      const [R, G, B, A] = rgba(hex), i = (r * SIZE + c) * 4;
      if (A === 255 || (ch === "X" && transparent)) { out[i] = R; out[i + 1] = G; out[i + 2] = B; out[i + 3] = A; continue; }
      const a = A / 255; out[i] = R * a + out[i] * (1 - a); out[i + 1] = G * a + out[i + 1] * (1 - a); out[i + 2] = B * a + out[i + 2] * (1 - a); out[i + 3] = Math.max(out[i + 3], A);
    }
  };
  const cl = CLOTHES[p.clothes] ?? CLOTHES["Black Tee"];
  draw(BASE, { ...typePal, c: cl.c });
  draw(T.overlay, typePal);
  draw(cl.art, { ...typePal, c: cl.c, ...cl.pal });
  for (const [set, key] of [[NECK, "neck"], [BEARD, "beard"], [MOUTH, "mouth"], [EAR, "ear"], [EYES, "eyes"], [HEAD, "head"]]) {
    const t = set[p[key]]; if (t?.art) draw(t.art, { ...typePal, ...t.pal });
  }
  return out;
}
