// Xahau Punks sprite system. Traits are authored on one 24x24 grid with fixed
// anchor rows, so any combination lines up, then rendered at 48x48: the
// composite is doubled with Scale2x (rounds diagonals the way pixel artists
// would), given face detail at the new resolution, and lit from the top-left.
// Shared by the generator (node) and the website (browser). Rows are written as
// run-length segments: ".8 o8 .8" = 8 transparent, 8 outline, 8 transparent.
export const GRID = 24;
export const SIZE = GRID * 2;

function parse(spec) {
  let out = "";
  for (const tok of spec.trim().split(/\s+/)) out += tok[0].repeat(tok.length > 1 ? Number(tok.slice(1)) : 1);
  if (out.length !== GRID) throw new Error(`row is ${out.length} wide, expected ${GRID}: "${spec}"`);
  return out;
}
function layer(rows) {
  const g = Array.from({ length: GRID }, () => ".".repeat(GRID));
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
  crown: [0, 3], scalp: [3, 6], brow: [9, 9], eyes: [10, 11], ears: [10, 13], cheeks: [11, 13], nose: [12, 12],
  mouth: [13, 15], jaw: [15, 19], neck: [19, 21], chest: [21, 23], shoulder: [16, 21],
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
export const BACKGROUND = { "Ledger Blue": "#4a6a8a", "Hook Teal": "#2f7d78", Slate: "#5c6573", Plum: "#644a72", Sand: "#b9a47e", Coral: "#c9705a", Gold: "#c9a227", Void: "#121317",
  Starfield: "#0f1024", Sunset: "#2b1f4a", "Ledger Grid": "#0e2a2f", "Sakura Drift": "#f3cbd5", Snowfall: "#2b3a52" };
const BG_PATTERN = {
  Starfield: { pal: { "*": "#f4f1d8", "+": "#8f93c8" }, rows: { "1": ".3 *1 .12 +1 .7", "3": ".19 *1 .4", "5": ".1 +1 .22", "7": ".21 *1 .2", "9": ".2 *1 .21", "12": ".22 +1 .1", "15": ".1 +1 .22", "18": ".2 *1 .21", "20": ".21 *1 .2" } },
  Sunset: { pal: { a: "#5a2f63", b: "#a8435a", c: "#e0704a", d: "#f2b45a" }, rows: { "6-10": "a24", "11-15": "b24", "16-19": "c24", "20-23": "d24" } },
  "Ledger Grid": { pal: { g: "#1d4d53" }, rows: { "0-2,4-6,8-10,12-14,16-18,20-22": "g1 .3 g1 .3 g1 .3 g1 .3 g1 .3 g1 .3", "3,7,11,15,19,23": "g24" } },
  "Sakura Drift": { pal: { p: "#e07a96", P: "#fbe3e9" }, rows: { "1": ".2 p1 .14 P1 .6", "4": ".20 p1 .3", "6": ".1 P1 .22", "9": ".21 P1 .2", "11": ".2 p1 .21", "14": ".21 p1 .2", "17": ".1 P1 .22", "19": ".22 p1 .1" } },
  Snowfall: { pal: { o: "#eef3fa", O: "#9fb2cc" }, rows: { "0": ".5 o1 .11 O1 .6", "2": ".1 O1 .20 o1 .1", "4": ".20 o1 .3", "6": ".2 o1 .21", "8": ".22 O1 .1", "10": ".1 o1 .22", "13": ".21 o1 .2", "16": ".2 O1 .21", "18": ".21 o1 .2", "21": ".1 o1 .22" } },
};
for (const b of Object.values(BG_PATTERN)) b.art = layer(b.rows);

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
  Oni: {
    pal: () => ({ s: "#c8473a", S: "#9e3329", o: "#2a0d0a", w: "#f6e27a", p: "#1a0a08", m: "#5e1410", H: "#efe6cf", k: "#2a0d0a", t: "#f7f2e4" }),
    overlay: layer({ "2": ".8 H1 .6 H1 .8", "3": ".8 H2 .4 H2 .8", "4": ".8 H2 o4 H2 .8", "9": ".8 k3 .2 k3 .8", "15": ".10 t1 .2 t1 .10" }),
  },
  Ghost: {
    pal: () => ({ s: "#e4ecf8c8", S: "#bccbe0c0", o: "#9aaecbd0", w: "#26304a", p: "#26304a", m: "#26304a", k: "#26304a" }),
    overlay: layer({ "9": ".7 s10 .7", "10-11": ".9 k2 .2 k2 .9", "14": ".10 s4 .10", "14,15": ".11 k2 .11" }),
  },
  Gilded: {
    pal: () => ({ s: "#e0b23a", S: "#b8892a", o: "#5a3f10", w: "#fff3c4", p: "#5a3f10", m: "#8a6418", L: "#fff6d0" }),
    overlay: layer({ "6": ".9 L2 .13", "7": ".9 L1 .14", "16": ".14 L1 .9" }),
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
const HAIR_HEADS = new Set(["Buzz Cut", "Short Hair", "Messy Hair", "Mohawk", "Long Hair", "Topknot", "Space Buns", "Big Curls"]);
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
  Topknot: { w: 3, pal: { W: "#f1efe9" }, rows: { "1": ".11 h2 .11", "2": ".10 h4 .10", "3": ".11 W2 .11", "5": ".7 h1 .8 h1 .7", "6-8": ".6 h2 .8 h2 .6" } },
  "Space Buns": { w: 4, rows: { "1": ".7 h3 .4 h3 .7", "2": ".6 h5 .2 h5 .6", "3": ".7 h10 .7", "4": ".7 h10 .7", "5": ".6 h12 .6", "6": ".6 h2 .8 h2 .6" } },
  "Big Curls": { w: 6, rows: { "1": ".8 h8 .8", "2": ".6 h1 J1 h2 J1 h2 J1 h2 J1 h1 .6", "3": ".5 h14 .5", "4": ".4 h2 J1 h3 J1 h3 J1 h3 J1 h1 .4", "5": ".4 h16 .4", "6-8": ".4 h3 .10 h3 .4", "9-12": ".4 h2 .12 h2 .4", "13": ".5 h1 .12 h1 .5" } },
  "Party Hat": { w: 3, pal: { a: "#ff5fa2", b: "#3df2ff", y: "#ffd84a" }, rows: { "0": ".11 y2 .11", "1": ".11 a2 .11", "2": ".10 b4 .10", "3": ".10 a4 .10", "4": ".9 b6 .9" } },
  "Viking Helmet": { w: 2, pal: { m: "#9aa3ab", M: "#6c757d", H: "#efe6cf", v: "#e8edf2" }, rows: { "0": ".3 H1 .16 H1 .3", "1": ".3 H2 .14 H2 .3", "2": ".4 H2 .12 H2 .4", "3": ".5 H2 .1 m8 .1 H2 .5", "4": ".6 H1 m10 H1 .6", "5": ".6 m12 .6", "6": ".6 M1 v1 M2 v1 M2 v1 M2 v1 M1 .6", "7-9": ".11 M2 .11" } },
  "Wizard Hat": { w: 2, pal: { w: "#4b2c7a", W: "#33205a", y: "#ffd84a" }, rows: { "0": ".15 w2 .7", "1": ".13 w2 y1 w1 .7", "2": ".11 w6 .7", "3": ".10 w3 y1 w4 .6", "4": ".9 w9 .6", "5": ".5 W14 .5" } },
  "Chef Hat": { w: 2, pal: { w: "#f6f6f2", W: "#d9d9d3" }, rows: { "0": ".9 w6 .9", "1": ".8 w2 W1 w2 W1 w2 .8", "2": ".8 w8 .8", "3": ".9 w6 .9", "4": ".8 W8 .8" } },
  "Node Headset": { w: 3, pal: { k: "#1c1f26", g: "#3df2ff" }, rows: { "3": ".7 k10 .7", "4-8": ".6 k1 .10 k1 .6", "9-10,12-13": ".4 k3 .10 k3 .4", "11": ".4 k1 g1 k1 .10 k1 g1 k1 .4", "14": ".6 k3 g1 .14" } },
  "Squid Buddy": { w: 0.5, pal: { q: "#2ee6d6", e: "#0b1f1e" }, rows: { "0": ".11 q2 .11", "1": ".10 q4 .10", "2": ".10 e1 q2 e1 .10", "3": ".9 q1 .1 q2 .1 q1 .9", "4": ".9 q1 .4 q1 .9" } },
  "Kitsune Mask": { w: 1.5, pal: { w: "#f7f4ec", r: "#d63a3a" }, rows: { "1": ".4 w1 .3 w1 .15", "2": ".4 w5 .15", "3": ".3 w7 .14", "4": ".3 w1 r2 w1 r2 w1 .14", "5": ".4 w5 .15", "6": ".5 w1 r1 w1 .16" } },
  "Flower Crown": { w: 2, pal: { p: "#ff8fb1", P: "#ffd1e0", g: "#5a9e4a" }, rows: { "3": ".8 P1 .1 p1 .2 P1 .1 p1 .8", "4": ".7 p1 g1 P1 p1 g1 p1 P1 g1 p1 g1 .7" } },
  "Bucket Hat": { w: 4, pal: { b: "#c9b48a", B: "#a8925f" }, rows: { "3": ".8 b8 .8", "4": ".7 b10 .7", "5": ".5 B14 .5" } },
  "Space Helmet": { w: 0.8, pal: { k: "#d8e2ee", g: "#bfe8ff33", L: "#ffffffaa", R: "#9aa7b6" }, rows: { "2": ".8 k8 .8", "3": ".6 k2 g8 k2 .6", "4": ".5 k1 g12 k1 .5", "5": ".4 k1 L2 g12 k1 .4", "6-17": ".4 k1 g14 k1 .4", "18": ".5 k1 g12 k1 .5", "19": ".6 k2 g8 k2 .6", "20": ".7 R10 .7" } },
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
  "Laser Eyes": { w: 1.5, pal: { L: "#fff0f0", R: "#ff3030", r: "#ff303066" }, rows: { "10": ".9 L2 R2 L2 R9", "11": ".13 r11" } },
  "Deal Shades": { w: 4, pal: { k: "#0d0d10", w: "#f4f4f4" }, rows: { "10": ".6 k12 .6", "11": ".7 k1 w1 k2 .2 k1 w1 k2 .7", "12": ".8 k2 .4 k2 .8" } },
  "Heart Eyes": { w: 2, pal: { z: "#ff4f7b" }, rows: { "9": ".8 z1 .1 z1 .2 z1 .1 z1 .8", "10": ".8 z3 .2 z3 .8", "11": ".9 z1 .4 z1 .9" } },
  "Steampunk Goggles": { w: 2, pal: { b: "#b08a3e", B: "#5a4022", g: "#7fd6a5" }, rows: { "9,11": ".7 b4 .2 b4 .7", "10": ".6 B1 b1 g2 b1 B2 b1 g2 b1 B1 .6" } },
  "Ski Goggles": { w: 2, pal: { k: "#16181d", p: "#ff7a45", q: "#b94fd6" }, rows: { "9,11": ".6 k12 .6", "10": ".6 k1 p3 q4 p3 k1 .6" } },
  "Cyber Monocle": { w: 1.5, pal: { k: "#22262d", r: "#ff2f45" }, rows: { "9,11": ".12 k5 .7", "10": ".12 k1 r2 k2 .7", "12-13": ".16 k1 .7" } },
};
const FACE = {
  None: { w: 60 },
  Freckles: { w: 10, pal: { f: "#7a3b1f55" }, rows: { "12": ".8 f1 .1 f1 .3 f1 .1 f1 .7", "13": ".9 f1 .5 f1 .8" } },
  Blush: { w: 8, pal: { b: "#ff6b8a66" }, rows: { "12": ".7 b2 .6 b2 .7" } },
  "War Paint": { w: 4, pal: { r: "#c8332e" }, rows: { "12-13": ".7 r3 .4 r3 .7" } },
  Scar: { w: 5, pal: { x: "#9b3a3acc" }, rows: { "8": ".10 x1 .13", "9": ".9 x1 .14", "11": ".9 x1 .14", "12": ".8 x1 .15" } },
  Teardrop: { w: 3, pal: { t: "#1f2a44" }, rows: { "12": ".14 t1 .9", "13": ".13 t3 .8" } },
  "Hook Tattoo": { w: 2, pal: { k: "#1c5a8a" }, rows: { "11-12": ".16 k1 .7", "13": ".14 k1 .1 k1 .7", "14": ".14 k3 .7" } },
  Plaster: { w: 4, pal: { w: "#f6f1e8", W: "#cfc5b6", x: "#c9564b" }, rows: { "12": ".14 W1 x1 W1 .7", "13": ".14 w1 x1 w1 .7" } },
};
const MOUTH = {
  None: { w: 60 },
  Smile: { w: 14, rows: { "13": ".9 m1 .4 m1 .9" } },
  Grin: { w: 8, pal: { t: "#f4efe2" }, rows: { "13": ".9 m1 .4 m1 .9", "14": ".10 t4 .10" } },
  Pipe: { w: 7, pal: { p: "#6b3f22", P: "#4a2a16", g: "#c8c8c8" }, rows: { "9": ".18 g1 .5", "10": ".17 g1 .6", "12-13": ".16 P2 .6", "14": ".13 p5 .6" } },
  "Bubble Gum": { w: 5, pal: { b: "#ff7ab8", B: "#ffd1e6" }, rows: { "13": ".10 b1 B1 b2 .10", "14": ".9 b6 .9", "15": ".10 b4 .10" } },
  "Gold Tooth": { w: 3, pal: { y: "#f2c230" }, rows: { "14": ".11 y1 .12" } },
  Fangs: { w: 3, pal: { t: "#f7f2e4" }, rows: { "15": ".10 t1 .2 t1 .10" } },
  "Tongue Out": { w: 4, pal: { p: "#e0607a", P: "#b8455c" }, rows: { "15": ".11 p2 .11", "16": ".11 P2 .11" } },
  Rose: { w: 1.5, pal: { r: "#d42a3c", g: "#3f8a3a" }, rows: { "13": ".5 r2 .17", "14": ".5 r2 g4 .13", "15": ".8 g1 .15" } },
  Lollipop: { w: 2, pal: { p: "#ff4f9a", y: "#ffd84a", w: "#f4f1ea" }, rows: { "12": ".17 p3 .4", "13": ".17 p1 y1 p1 .4", "14": ".13 w4 p3 .4", "15": ".17 p3 .4" } },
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
  "XAH Coin": { w: 3, pal: { y: "#f2c230", Y: "#a8790f" }, rows: { "13": ".4 y1 .19", "14": ".3 y1 Y1 y1 .18", "15": ".4 y1 .19" } },
  Feather: { w: 3, pal: { y: "#f2c230", f: "#e0704a", F: "#a84a2c" }, rows: { "13": ".5 y1 .18", "14": ".4 f1 .19", "15-16": ".3 F1 f1 .19", "17": ".4 f1 .19" } },
  "Ear Cuff": { w: 4, pal: { z: "#d7dde3" }, rows: { "10-11": ".4 z1 .19" } },
};
const NECK = {
  None: { w: 75 },
  "Gold Chain": { w: 12, pal: { y: "#f2c230" }, rows: { "21": ".9 y1 .4 y1 .9", "22": ".10 y4 .10" } },
  "Silver Chain": { w: 9, pal: { y: "#d7dde3" }, rows: { "21": ".9 y1 .4 y1 .9", "22": ".10 y4 .10" } },
  Bowtie: { w: 4, pal: { r: "#b0242f", R: "#7a1820" }, rows: { "21": ".9 r2 R2 r2 .9" } },
  Scarf: { w: 6, pal: { r: "#c0392b", R: "#f1e6d0" }, rows: { "19": ".8 r1 R1 r1 R1 r1 R1 r1 R1 .8", "20": ".8 R1 r1 R1 r1 R1 r1 R1 r1 .8", "21,23": ".13 r2 .9", "22": ".13 R2 .9" } },
  Lei: { w: 3, pal: { p: "#ff5f8f", y: "#ffd84a" }, rows: { "21": ".7 p1 y1 p1 .4 p1 y1 p1 .7", "22": ".9 p1 y1 p1 y1 p1 y1 .9" } },
  "Hook Pendant": { w: 2, pal: { k: "#2a2420", g: "#d7dde3" }, rows: { "21": ".9 k1 .4 k1 .9", "22": ".10 k1 .1 g1 k1 .10", "23": ".11 g2 .11" } },
  "Jingle Bell": { w: 2, pal: { r: "#c0392b", y: "#f2c230", Y: "#a8790f" }, rows: { "21": ".10 r4 .10", "22": ".11 y2 .11", "23": ".11 Y2 .11" } },
};
const CLOTHES = {
  "Red Tee": { w: 9, c: "#b8432f" }, "Blue Tee": { w: 9, c: "#2f5f9e" }, "Green Tee": { w: 7, c: "#3d7a4a" }, "White Tee": { w: 7, c: "#e9e6de" }, "Black Tee": { w: 8, c: "#1f2024" },
  Hoodie: { w: 20, c: "#6b6f76", pal: { w: "#eceff3", C: "#55595f" }, rows: { "21": ".7 C3 .4 C3 .7", "22-23": ".10 w1 .2 w1 .10" } },
  "Striped Shirt": { w: 15, c: "#f1efe9", pal: { n: "#1f2f57" }, rows: { "22": ".5 n14 .5" } },
  Suit: { w: 12, c: "#24252b", pal: { w: "#efeeea", r: "#a3242f" }, rows: { "21": ".9 w1 .4 w1 .9", "22": ".9 w2 r2 w2 .9", "23": ".10 w1 r2 w1 .10" } },
  "Leather Jacket": { w: 10, c: "#2a2423", pal: { L: "#4a3c37", z: "#a8aeb4" }, rows: { "21": ".7 L3 .4 L3 .7", "22-23": ".11 z1 .12" } },
  Kimono: { w: 5, c: "#2b3a67", pal: { w: "#f1efe9", W: "#d9d4c7", p: "#c9a227" }, rows: { "21": ".9 w1 .4 W1 .9", "22": ".10 w1 .2 W1 .10", "23": ".5 p1 .5 w1 W1 .4 p1 .6" } },
  "Ugly Sweater": { w: 4, c: "#b0283a", pal: { w: "#f4f1ea", g: "#2f7a46" }, rows: { "21": ".7 g3 .4 g3 .7", "22": ".5 w1 .1 w1 .1 w1 .1 w1 .1 w1 .1 w1 .1 w1 .6", "23": ".4 g16 .4" } },
  "Captain's Coat": { w: 3, c: "#8e1f24", pal: { y: "#e0b23a", Y: "#f6d860", w: "#f4f1ea" }, rows: { "21": ".9 w1 .4 w1 .9", "22": ".5 y2 .1 Y1 .6 Y1 .1 y2 .5", "23": ".4 y3 .1 Y1 .6 Y1 .1 y3 .4" } },
  "Lab Coat": { w: 4, c: "#ecefef", pal: { G: "#b8bec2", b: "#2f6bd8" }, rows: { "21": ".9 G1 .4 G1 .9", "22": ".10 G1 .2 G1 .4 b1 .5", "23": ".11 G2 .11" } },
  Turtleneck: { w: 5, c: "#18181b", pal: { C: "#2a2a30" }, rows: { "20": ".9 C6 .9", "21": ".7 c10 .7" } },
  "Hawaiian Shirt": { w: 4, c: "#2a9d8f", pal: { p: "#ff6f91", y: "#ffd84a", w: "#f4f1ea" }, rows: { "21": ".9 w1 .4 w1 .9", "22": ".6 p1 .3 y1 .4 p1 .3 y1 .4", "23": ".8 y1 .3 p1 .4 y1 .3 p1 .2" } },
  Tracksuit: { w: 5, c: "#1f3b8a", pal: { w: "#f4f1ea", z: "#c9ced6" }, rows: { "21": ".9 w1 .4 w1 .9", "22": ".6 w1 .4 z1 .4 w1 .7", "23": ".5 w1 .5 z1 .5 w1 .6" } },
};
const COMPANION = {
  None: { w: 90 },
  Parrot: { w: 3, pal: { g: "#3fae4a", r: "#d6402e", y: "#f2c230", k: "#111111" }, rows: { "16": ".19 g2 .3", "17": ".18 g1 k1 g1 y1 .2", "18": ".18 g3 .3", "19-20": ".18 r1 g2 .3", "21": ".19 y2 .3" } },
  "Shoulder Squid": { w: 1.5, pal: { q: "#2ee6d6", k: "#0b1f1e" }, rows: { "16": ".20 q1 .3", "17": ".19 q3 .2", "18": ".19 q1 k1 q1 .2", "19": ".19 q3 .2", "20-21": ".18 q1 .1 q1 .1 q1 .1" } },
  Crab: { w: 2.5, pal: { c: "#e0483d", C: "#b0342c", k: "#111111" }, rows: { "18": ".17 C1 .3 C1 .2", "19": ".17 C1 k1 .1 k1 C1 .2", "20": ".17 c5 .2", "21": ".17 c1 .1 c1 .1 c1 .2" } },
  Drone: { w: 2, pal: { w: "#d7dde3cc", k: "#2a2e35", r: "#ff3b3b" }, rows: { "2": ".17 w2 .2 w2 .1", "3": ".18 k4 .2", "4": ".19 k1 r1 .3" } },
  "Ghost Wisp": { w: 1, pal: { g: "#eef3ffd9", k: "#26304a" }, rows: { "3": ".20 g2 .2", "4": ".19 g4 .1", "5": ".19 k1 g2 k1 .1", "6": ".19 g4 .1", "7": ".19 g1 .1 g2 .1" } },
};
for (const set of [HEAD, EYES, FACE, MOUTH, BEARD, EAR, NECK, CLOTHES, COMPANION]) for (const t of Object.values(set)) if (t.rows) t.art = layer(t.rows);

export const TRAITS = {
  type: { Human: 7900, Drowned: 800, Skull: 450, Robot: 300, Oni: 220, Ghost: 150, Gilded: 80, Squid: 50 },
  skin: { Porcelain: 20, Honey: 22, Tan: 22, Umber: 19, Ebony: 17 },
  background: { "Ledger Blue": 30, "Hook Teal": 20, Slate: 20, Plum: 12, Sand: 10, Coral: 6, Gold: 1.5, Void: 0.5, Starfield: 2, Sunset: 2, "Ledger Grid": 1.5, "Sakura Drift": 1.5, Snowfall: 1.5 },
  head: Object.fromEntries(Object.entries(HEAD).map(([k, v]) => [k, v.w])),
  hair: { Black: 30, Brown: 28, Blonde: 16, Ginger: 10, White: 6, Pink: 5, Lime: 5 },
  eyes: Object.fromEntries(Object.entries(EYES).map(([k, v]) => [k, v.w])),
  face: Object.fromEntries(Object.entries(FACE).map(([k, v]) => [k, v.w])),
  mouth: Object.fromEntries(Object.entries(MOUTH).map(([k, v]) => [k, v.w])),
  beard: Object.fromEntries(Object.entries(BEARD).map(([k, v]) => [k, v.w])),
  ear: Object.fromEntries(Object.entries(EAR).map(([k, v]) => [k, v.w])),
  neck: Object.fromEntries(Object.entries(NECK).map(([k, v]) => [k, v.w])),
  clothes: Object.fromEntries(Object.entries(CLOTHES).map(([k, v]) => [k, v.w])),
  companion: Object.fromEntries(Object.entries(COMPANION).map(([k, v]) => [k, v.w])),
};
export const KEYS = ["type", "skin", "background", "head", "hair", "eyes", "face", "mouth", "beard", "ear", "neck", "clothes", "companion"];
export const LABELS = { type: "Type", skin: "Skin", background: "Background", head: "Head", hair: "Hair Colour", eyes: "Eyes", face: "Face", mouth: "Mouth", beard: "Facial Hair", ear: "Ear", neck: "Neck", clothes: "Clothes", companion: "Companion" };
export const LAYER_ORDER = ["background + pattern", "type (base + overlay)", "clothes", "neck", "face", "facial hair", "mouth", "ear", "eyes", "head", "companion"];
export const accessories = (p) => ["head", "eyes", "face", "mouth", "beard", "ear", "neck", "companion"].filter((k) => p[k] && p[k] !== "None").length;

// ---- rules: which values a punk may roll ----
export function allowed(p, key) {
  const all = Object.keys(TRAITS[key]);
  if (key === "skin") return p.type === "Human" ? all : [];
  if (key === "head") return ["Robot", "Squid", "Gilded"].includes(p.type) ? all.filter((v) => !HAIR_HEADS.has(v)) : all;
  if (key === "mouth") return p.type === "Squid" ? ["None"] : p.type === "Robot" ? ["None", "Pipe"] : p.type === "Ghost" ? ["None", "Tongue Out"] : all;
  if (key === "beard") return ["Human", "Drowned", "Oni"].includes(p.type) ? all : ["None"];
  if (key === "face") return ["Human", "Drowned", "Oni", "Ghost"].includes(p.type) ? all : ["None"];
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
  for (const key of ["type", "skin", "background", "clothes", "head", "eyes", "face", "mouth", "beard", "ear", "neck", "companion", "hair"]) {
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
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const shade = (hex, f) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, "0")).join("");
const rgba = (hex) => { const h = hex.slice(1); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) : 255]; };
function render24(p, transparent) {
  const N = GRID, out = new Uint8ClampedArray(N * N * 4), fg = new Uint8Array(N * N);
  let painting = 0;
  const bg = BACKGROUND[p.background] ?? BACKGROUND.Slate;
  if (!transparent) { const [r, g, b] = rgba(bg); for (let i = 0; i < N * N; i++) out.set([r, g, b, 255], i * 4); }
  const T = TYPE_ART[p.type] ?? TYPE_ART.Human;
  const hair = HAIR[p.hair] ?? HAIR.Black;
  const typePal = { ...T.pal(p), X: transparent ? "#00000000" : bg, h: hair, J: shade(hair, 0.62) };
  const draw = (art, pal) => {
    if (!art) return;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const ch = art[r][c]; if (ch === ".") continue;
      const hex = pal[ch]; if (!hex) continue;
      const [R, G, B, A] = rgba(hex), i = (r * N + c) * 4; fg[r * N + c] = painting;
      if (A === 255 || (ch === "X" && transparent)) { out[i] = R; out[i + 1] = G; out[i + 2] = B; out[i + 3] = A; continue; }
      const a = A / 255; out[i] = R * a + out[i] * (1 - a); out[i + 1] = G * a + out[i + 1] * (1 - a); out[i + 2] = B * a + out[i + 2] * (1 - a); out[i + 3] = Math.max(out[i + 3], A);
    }
  };
  const pat = BG_PATTERN[p.background];
  if (pat && !transparent) draw(pat.art, pat.pal);
  if (p._bgOnly) return { out, fg, typePal, bg };
  const cl = CLOTHES[p.clothes] ?? CLOTHES["Black Tee"];
  painting = 1;
  draw(BASE, { ...typePal, c: cl.c });
  draw(T.overlay, typePal);
  draw(cl.art, { ...typePal, c: cl.c, ...cl.pal });
  for (const [set, key] of [[NECK, "neck"], [FACE, "face"], [BEARD, "beard"], [MOUTH, "mouth"], [EAR, "ear"], [EYES, "eyes"], [HEAD, "head"], [COMPANION, "companion"]]) {
    const t = set[p[key]]; if (t?.art) draw(t.art, { ...typePal, ...t.pal });
  }
  return { out, fg, typePal, bg };
}

// ---- 48x48 pipeline ----
const FACE_TYPES = new Set(["Human", "Drowned", "Oni", "Gilded"]);
function scale2x(src, fg, N) {
  const M = N * 2, dst = new Uint8ClampedArray(M * M * 4), fgd = new Uint8Array(M * M);
  const key = (r, c) => { const i = (r * N + c) * 4; return (src[i] << 24 | src[i + 1] << 16 | src[i + 2] << 8 | src[i + 3]) >>> 0; };
  const put = (R, C, sr, sc) => { const si = sr * N + sc, di = R * M + C; dst.set(src.subarray(si * 4, si * 4 + 4), di * 4); fgd[di] = fg[si]; };
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const P = key(r, c);
    const A = r > 0 ? key(r - 1, c) : P, B = c < N - 1 ? key(r, c + 1) : P, C = c > 0 ? key(r, c - 1) : P, D = r < N - 1 ? key(r + 1, c) : P;
    const up = [r - 1, c], rt = [r, c + 1], lf = [r, c - 1], dn = [r + 1, c], me = [r, c];
    put(2 * r, 2 * c, ...(C === A && C !== D && A !== B ? up : me));
    put(2 * r, 2 * c + 1, ...(A === B && A !== C && B !== D ? rt : me));
    put(2 * r + 1, 2 * c, ...(D === C && D !== B && C !== A ? lf : me));
    put(2 * r + 1, 2 * c + 1, ...(B === D && B !== A && D !== C ? dn : me));
  }
  return { dst, fgd };
}
export function render(p, { transparent = false, flat = false } = {}) {
  const { out, fg, typePal, bg } = render24(p, transparent);
  const { dst, fgd } = scale2x(out, fg, GRID);
  const M = SIZE, at = (r, c) => (r * M + c) * 4;
  if (!transparent) { // background stays crisp: nearest-neighbour, never rounded
    const back = render24({ ...p, _bgOnly: true }, false).out;
    for (let r = 0; r < M; r++) for (let c = 0; c < M; c++) if (!fgd[r * M + c]) { const i = at(r, c), j = ((r >> 1) * GRID + (c >> 1)) * 4; dst[i] = back[j]; dst[i + 1] = back[j + 1]; dst[i + 2] = back[j + 2]; dst[i + 3] = back[j + 3]; }
  }
  const same = (i, hex) => { const [R, G, B] = rgba(hex); return dst[i] === R && dst[i + 1] === G && dst[i + 2] === B; };
  const set = (r, c, hex) => { const i = at(r, c); const [R, G, B] = rgba(hex); dst[i] = R; dst[i + 1] = G; dst[i + 2] = B; };
  // face detail at 48: only where the base features are still showing
  if (FACE_TYPES.has(p.type)) {
    const { s, S, p: pupil, m } = typePal;
    for (const c of [18, 19, 20, 21, 26, 27, 28, 29]) if (same(at(19, c), S)) set(19, c, s);         // lift brows off the eyes
    for (const c of [20, 28]) if (same(at(20, c), pupil)) set(20, c, "#ffffff");                  // eye glints
    for (const c of [21, 29]) if (same(at(21, c), pupil)) set(21, c, shade(pupil.slice(0, 7), 1.9)); // iris
    if (same(at(29, 20), m)) set(29, 20, s); if (same(at(29, 27), m)) set(29, 27, s);             // shape the lips
    for (let c = 21; c <= 26; c++) if (same(at(29, c), m)) set(29, c, mix(m, s, 0.45));
    for (const [r, c] of [[22, 13], [23, 13], [22, 34], [23, 34]]) if (same(at(r, c), s)) set(r, c, S); // inner ears
  }
  if (flat) return dst;
  // light from the top-left. Edges are judged against what is next to them:
  // background or a dark outline counts as an edge, a lighter different colour
  // above means the pixel is tucked under something. Thin features are left
  // flat so eyes, teeth and trims stay clean.
  const res = new Uint8ClampedArray(dst);
  const lumAt = (j) => (0.2126 * dst[j] + 0.7152 * dst[j + 1] + 0.0722 * dst[j + 2]) / 255;
  for (let r = 0; r < M; r++) for (let c = 0; c < M; c++) {
    const i = at(r, c); if (!fgd[r * M + c]) continue;
    const R = dst[i], G = dst[i + 1], B = dst[i + 2], L = lumAt(i);
    if (L < 0.14 || L > 0.93) continue;
    const eq = (rr, cc) => { const j = at(rr, cc); return dst[j] === R && dst[j + 1] === G && dst[j + 2] === B; };
    const kind = (rr, cc) => { if (rr < 0 || cc < 0 || rr >= M || cc >= M || !fgd[rr * M + cc]) return "edge"; if (eq(rr, cc)) return "same"; return lumAt(at(rr, cc)) < 0.2 ? "edge" : "other"; };
    let vr = 1, hr = 1;
    for (let k = r - 1; k >= 0 && eq(k, c); k--) vr++; for (let k = r + 1; k < M && eq(k, c); k++) vr++;
    for (let k = c - 1; k >= 0 && eq(r, k); k--) hr++; for (let k = c + 1; k < M && eq(r, k); k++) hr++;
    const up = vr >= 4 ? kind(r - 1, c) : "same", dn = vr >= 4 ? kind(r + 1, c) : "same";
    const lf = hr >= 4 ? kind(r, c - 1) : "same", rt = hr >= 4 ? kind(r, c + 1) : "same";
    let f = 0;
    if (up === "edge" || lf === "edge") f = 0.13;
    else if (up === "other") f = -0.12;
    if ((dn === "edge" || rt === "edge") && f <= 0) f = -0.15;
    if (!f) continue;
    for (const k of [0, 1, 2]) res[i + k] = f > 0 ? dst[i + k] + (255 - dst[i + k]) * f : dst[i + k] * (1 + f);
  }
  return res;
}
