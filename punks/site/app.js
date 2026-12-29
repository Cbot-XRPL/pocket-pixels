import { SIZE, GRID, render, TRAITS, LABELS, KEYS, LAYER_ORDER, ANCHORS, allowed, accessories, roll, kindOf, BACKGROUND, HAIR } from "./sprites.mjs";

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  const wrapText = tag === "button" || String(attrs.class ?? "").split(" ").includes("btn");
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k?.nodeType ? k : wrapText ? Object.assign(document.createElement("span"), { textContent: String(k) }) : document.createTextNode(String(k)));
  return n;
};
const BASE = window.__BASE || "/";
const data = await fetch("api/collection").then((r) => r.json());
const punks = data.rows.map((row) => { const p = {}; data.cols.forEach((k, i) => { if (row[i] !== null) p[k] = row[i]; }); return p; });
const N = punks.length, counts = data.counts;
const id4 = (n) => `#${String(n).padStart(4, "0")}`;
const pct = (n) => `${((n / N) * 100).toFixed(n / N < 0.01 ? 2 : 1)}%`;
const SHOWN = ["type", "gender", "background", "head", "hair", "eyes", "face", "mouth", "beard", "ear", "neck", "clothes", "companion"];
const SPEC_BASE = { type: "Honey", background: "Slate", head: "None", eyes: "None", face: "None", mouth: "None", beard: "None", ear: "None", neck: "None", clothes: "Black Tee", companion: "None" };
function specimen(k, v) { const p = { ...SPEC_BASE, [k]: v }; if (k === "hair") p.head = "Short Hair"; if (k === "head" || k === "beard") p.hair = "Brown"; return p; }

function canvas(p, cls = "px") { const c = document.createElement("canvas"); c.width = c.height = SIZE; c.className = cls; c.getContext("2d").putImageData(new ImageData(render(p), SIZE, SIZE), 0, 0); return c; }
function pngURL(p, scale = 20) { const c = document.createElement("canvas"); c.width = c.height = SIZE * scale; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(canvas(p), 0, 0, c.width, c.height); return c.toDataURL("image/png"); }
const keyOf = (p) => KEYS.map((k) => p[k] ?? "-").join("|");
const byKey = new Map(punks.map((p) => [keyOf(p), p]));

// ---- routing (base-relative, works behind any proxy prefix) ----
const rel = () => (location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) : location.pathname.replace(/^\/+/, "")).replace(/\/+$/, "");
function go(path) { history.pushState({}, "", BASE + (path === "./" ? "" : path)); render_(); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]"); if (!a) return;
  const href = a.getAttribute("href");
  if (/^(https?:|\/|\.\.\/|#|mailto:|data:)/.test(href) || a.hasAttribute("download") || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); go(href);
});
window.addEventListener("popstate", render_);
const app = $("#app");
const wrap = (...k) => el("div", { class: "wrap" }, ...k);
function setNav(key) { for (const a of document.querySelectorAll("[data-nav]")) a.dataset.nav === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); }
let timers = [];
function render_() {
  timers.forEach(clearInterval); timers = [];
  const r = rel();
  if (r === "attributes") return pageAttributes();
  if (r === "builder") return pageBuilder();
  if (r === "spec") return pageSpec();
  const m = r.match(/^punk\/(\d+)$/); if (m) return pagePunk(Number(m[1]));
  pageHome();
}
const tile = (p) => el("a", { class: "tile", href: `punk/${p.id}`, "aria-label": `Punk ${id4(p.id)}, ${p.type}` }, canvas(p), el("span", { class: "id" }, id4(p.id)));

// ---- home ----
const state = { q: "", type: "", attr: "", sort: "id", shown: 120 };
function pageHome() {
  setNav("home"); document.title = "Xahau Punks";
  const rnd = () => punks[Math.floor(Math.random() * N)];
  const rare = punks.filter((p) => kindOf(p) !== "Human");
  const wallPunks = [...Array(9)].map((_, i) => (i % 3 === 1 ? rare[Math.floor(Math.random() * rare.length)] : rnd()));
  const marquee = [...Array(36)].map(rnd);
  const values = Object.values(TRAITS).reduce((s, t) => s + Object.keys(t).length, 0);
  app.replaceChildren(
    wrap(el("section", { class: "hero" },
      el("div", {},
        el("p", { class: "eyebrow" }, "Pixel punks · native to Xahau"),
        el("h1", {}, "Xahau", el("br"), el("span", {}, "Punks")),
        el("p", { class: "lede" }, `${N.toLocaleString()} punks drawn on one template and rendered at 48×48. Every hat, beard and pair of shades sits on the same anchor rows, so the whole set reads as one family. A few are not quite human: drowned sailors, oni, ghosts, robots, gilded statues and the odd squid.`),
        el("div", { class: "cta" },
          el("button", { class: "btn lime", type: "button", onclick: () => $("#punks").scrollIntoView({ behavior: "smooth" }) }, "Browse punks"),
          el("a", { class: "btn", href: "builder" }, "Build one"),
          el("a", { class: "btn", href: "spec" }, "Read the spec"))),
      el("div", { class: "wall", id: "wall" }, wallPunks.map(tile)))),
    el("div", { class: "marquee", "aria-hidden": "true" }, el("div", { class: "track" }, [...marquee, ...marquee].map((p) => canvas(p)))),
    wrap(
      el("dl", { class: "stats" },
        el("div", {}, el("dt", {}, "Supply"), el("dd", { class: "num" }, N.toLocaleString())),
        el("div", {}, el("dt", {}, "Skins"), el("dd", {}, Object.keys(TRAITS.type).length)),
        el("div", {}, el("dt", {}, "Categories"), el("dd", {}, SHOWN.length)),
        el("div", {}, el("dt", {}, "Trait values"), el("dd", {}, values)),
        el("div", {}, el("dt", {}, "Status"), el("dd", {}, "Draft"))),
      el("section", { class: "section", id: "punks" },
        el("div", { class: "section-head" }, el("h2", {}, "The punks"), el("p", {}, "Filter by type or any attribute. Select a punk for its traits.")),
        el("div", { class: "toolbar" },
          el("input", { type: "search", placeholder: "Punk #", inputmode: "numeric", "aria-label": "Find punk by number", value: state.q, oninput: (e) => { state.q = e.target.value.replace(/\D/g, ""); state.shown = 120; fill(); } }),
          el("select", { "aria-label": "Skin", onchange: (e) => { state.type = e.target.value; state.shown = 120; fill(); } },
            el("option", { value: "" }, "All skins"), Object.keys(TRAITS.type).map((t) => el("option", { value: t, selected: state.type === t }, `${t} (${counts.type[t] ?? 0})`))),
          el("select", { "aria-label": "Attribute", onchange: (e) => { state.attr = e.target.value; state.shown = 120; fill(); } },
            el("option", { value: "" }, "Any attribute"),
            SHOWN.filter((k) => k !== "type").map((k) => el("optgroup", { label: LABELS[k] }, Object.entries(counts[k] ?? {}).sort((a, b) => b[1] - a[1]).map(([v, n]) => el("option", { value: `${k}::${v}`, selected: state.attr === `${k}::${v}` }, `${v} (${n})`))))),
          el("select", { "aria-label": "Sort", onchange: (e) => { state.sort = e.target.value; fill(); } },
            el("option", { value: "id", selected: state.sort === "id" }, "Number"), el("option", { value: "rank", selected: state.sort === "rank" }, "Rarest first")),
          el("span", { class: "count", id: "count" })),
        el("div", { class: "grid", id: "grid" }),
        el("div", { class: "more", id: "more" }))));
  fill();
  const cells = [...document.querySelectorAll("#wall a")];
  timers.push(setInterval(() => {
    const a = cells[Math.floor(Math.random() * cells.length)], p = Math.random() < 0.25 ? rare[Math.floor(Math.random() * rare.length)] : rnd();
    const c = canvas(p, "px swap"); a.replaceChildren(c, el("span", { class: "id" }, id4(p.id))); a.href = `punk/${p.id}`;
  }, 1100));
}
function filtered() {
  let list = punks;
  if (state.q) list = list.filter((p) => String(p.id).startsWith(String(Number(state.q))));
  if (state.type) list = list.filter((p) => p.type === state.type);
  if (state.attr) { const [k, v] = state.attr.split("::"); list = list.filter((p) => String(p[k]) === v); }
  if (state.sort === "rank") list = [...list].sort((a, b) => a.rank - b.rank);
  return list;
}
function fill() {
  const list = filtered(), grid = $("#grid"), more = $("#more");
  if (!grid) return;
  $("#count").textContent = `${list.length.toLocaleString()} punks`;
  grid.replaceChildren(...(list.length ? list.slice(0, state.shown).map(tile) : [el("p", { class: "empty" }, "No punks match.")]));
  more.replaceChildren(list.length > state.shown ? el("button", { class: "btn", type: "button", onclick: () => { state.shown += 240; fill(); } }, `Show more (${(list.length - state.shown).toLocaleString()} left)`) : "");
}

// ---- punk ----
// ---- rarity meter: tier by rank percentile, a 24-cell bar lit toward the rare end ----
const TIERS = [[0.001, "Grail", "#ff6ad5"], [0.01, "Legendary", "#ffb020"], [0.05, "Epic", "#b77bff"], [0.15, "Rare", "#3df2ff"], [0.4, "Uncommon", "#7bd88f"], [1, "Common", "#a3a9b5"]];
function rarityMeter(p) {
  const top = p.rank / N, [, tier, col] = TIERS.find(([t]) => top <= t);
  const SEG = 24, lit = Math.max(1, Math.round((1 - (p.rank - 1) / Math.max(1, N - 1)) * SEG));
  const topPct = Math.max(0.01, top * 100), topLabel = `${topPct < 1 ? topPct.toFixed(2) : topPct.toFixed(1)}%`;
  // "Top N%" only for punks above the Common tier (top 40%); a Common says how many punks it is rarer than
  const standing = tier !== "Common" ? `Top ${topLabel}` : `Rarer than ${Math.max(0, 100 - topPct).toFixed(1)}%`;
  let rare = null;
  for (const k of SHOWN) { const v = p[k]; if (v === undefined || v === "None" || k === "skin") continue; const c = counts[k]?.[v] ?? N; if (!rare || c < rare.c) rare = { k, v, c }; }
  const stat = (k, v) => el("div", {}, el("dt", {}, k), el("dd", { class: "num" }, v));
  return el("section", { class: "meter", style: `--tier:${col}`, "aria-label": `Rarity: ${tier}, ${standing.toLowerCase()}` },
    el("div", { class: "meter-head" }, el("span", { class: "tier" }, el("span", {}, tier)), el("span", { class: "meter-top num" }, standing)),
    el("div", { class: "bar", role: "meter", "aria-valuemin": "1", "aria-valuemax": String(SEG), "aria-valuenow": String(lit), "aria-label": "Rarity" },
      Array.from({ length: SEG }, (_, i) => el("i", i < lit ? { class: i === lit - 1 ? "on tip" : "on", style: `opacity:${(0.35 + (0.65 * (i + 1)) / lit).toFixed(2)}` } : {}))),
    el("div", { class: "scale" }, el("span", {}, "Common"), el("span", {}, "Grail")),
    el("dl", { class: "meter-stats" },
      stat("Rank", `${p.rank.toLocaleString()} / ${N.toLocaleString()}`),
      stat("Score", p.score.toLocaleString()),
      rare ? el("div", {}, el("dt", {}, "Rarest"), el("dd", {}, rare.v, el("small", { class: "num" }, pct(rare.c)))) : ""));
}

function pagePunk(n) {
  const p = punks[n];
  if (!p) { app.replaceChildren(wrap(el("p", { class: "empty" }, "No such punk."))); return; }
  setNav("home"); document.title = `Punk ${id4(n)} · Xahau Punks`;
  const similar = punks.filter((x) => x.id !== n && x.type === p.type && x.head === p.head).slice(0, 8);
  app.replaceChildren(wrap(el("article", { class: "punk-page" },
    el("div", {}, el("div", { class: "big" }, canvas(p)), rarityMeter(p)),
    el("div", {},
      el("header", { class: "punk-head" },
        el("p", { class: "eyebrow" }, kindOf(p) === "Human" ? `${p.type} human` : p.type),
        el("h1", {}, `Punk ${id4(n)}`),
        el("div", { class: "sub" }, el("span", {}, "Rarity ", el("strong", { class: "num" }, `${p.rank.toLocaleString()} of ${N.toLocaleString()}`)), el("span", {}, el("strong", {}, p.accessories), " attributes"))),
      el("div", { class: "traits" }, SHOWN.filter((k) => p[k] !== undefined).map((k) => {
        const c = counts[k]?.[p[k]] ?? 0;
        return el("a", { class: "trait", href: "./", onclick: () => { Object.assign(state, { q: "", type: "", attr: k === "type" ? "" : `${k}::${p[k]}`, shown: 120 }); if (k === "type") state.type = p[k]; } },
          el("span", { class: "k" }, LABELS[k]), el("span", { class: "v" }, p[k]), el("span", { class: "c" }, el("strong", {}, pct(c)), `${c.toLocaleString()} punks`));
      })),
      el("div", { class: "actions" },
        el("a", { class: "btn lime", href: pngURL(p), download: `xahau-punk-${String(n).padStart(4, "0")}.png` }, "Download PNG"),
        el("button", { class: "btn", type: "button", onclick: () => { sessionStorage.setItem("punkDraft", JSON.stringify(p)); go("builder"); } }, "Open in builder")),
      similar.length ? [el("h2", { class: "sub", style: "margin-top:28px" }, `Also ${p.type} · ${p.head}`), el("div", { class: "similar" }, similar.map(tile))] : "",
      el("div", { class: "pager" },
        n > 0 ? el("a", { href: `punk/${n - 1}` }, `← ${id4(n - 1)}`) : el("span"),
        n < N - 1 ? el("a", { href: `punk/${n + 1}` }, `${id4(n + 1)} →`) : el("span"))))));
}

// ---- attributes ----
function pageAttributes() {
  setNav("attributes"); document.title = "Attributes · Xahau Punks";
  const go2 = (k, v) => () => Object.assign(state, { q: "", type: k === "type" ? v : "", attr: k === "type" ? "" : `${k}::${v}`, shown: 120 });
  const row = (k, v, c, art) => el("a", { class: "attr", href: "./", onclick: go2(k, v) },
    art, el("div", {}, el("div", { class: "name" }, k === "accessories" ? `${v} attributes` : v), el("div", { class: "bar" }, el("i", { style: `width:${Math.max(1, (c / N) * 100)}%` }))),
    el("div", { class: "n" }, el("strong", {}, c.toLocaleString()), pct(c)));
  app.replaceChildren(wrap(
    el("section", { class: "section" }, el("div", { class: "section-head" }, el("h2", {}, "Attributes"), el("p", {}, "Every trait value, shown on a plain punk, with how many of the draft wear it."))),
    SHOWN.map((k) => el("div", { class: "attr-block" }, el("h3", {}, LABELS[k]),
      el("div", { class: "attr-list" }, Object.keys(TRAITS[k]).map((v) => [v, counts[k]?.[v] ?? 0]).sort((a, b) => b[1] - a[1]).map(([v, c]) => row(k, v, c, canvas(specimen(k, v))))))),
    el("div", { class: "attr-block" }, el("h3", {}, "Attribute count"),
      el("div", { class: "attr-list" }, Object.entries(counts.accessories ?? {}).sort((a, b) => Number(a[0]) - Number(b[0])).map(([v, c]) => row("accessories", v, c, canvas(punks.find((p) => String(p.accessories) === v) ?? punks[0])))))));
}

// ---- builder ----
function pageBuilder() {
  setNav("builder"); document.title = "Builder · Xahau Punks";
  let p; try { p = JSON.parse(sessionStorage.getItem("punkDraft")); } catch {}
  if (!p) p = roll(Math.random);
  if (p.type === "Human") p.type = p.skin ?? "Honey"; // drafts saved before skin and type merged
  delete p.skin;
  const big = el("div", { class: "stage" }), fields = el("div", { class: "fields" }), match = el("div", { class: "match" });
  let grid = false;
  function sanitize() { for (const k of ["type", "gender", "background", "clothes", "head", "eyes", "face", "mouth", "beard", "ear", "neck", "companion", "hair"]) { const ok = allowed(p, k); if (!ok.length) delete p[k]; else if (!ok.includes(p[k])) p[k] = ok.includes("None") ? "None" : ok[0]; } }
  function draw() {
    sanitize(); sessionStorage.setItem("punkDraft", JSON.stringify(p));
    const c = canvas(p); big.replaceChildren(c);
    if (grid) { const o = document.createElement("canvas"); o.className = "over"; o.width = o.height = SIZE * 20; const x = o.getContext("2d"); x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1; for (let i = 0; i <= SIZE; i++) { x.beginPath(); x.moveTo(i * 20 + .5, 0); x.lineTo(i * 20 + .5, SIZE * 20); x.stroke(); x.beginPath(); x.moveTo(0, i * 20 + .5); x.lineTo(SIZE * 20, i * 20 + .5); x.stroke(); } big.append(o); }
    fields.replaceChildren(...SHOWN.map((k) => {
      const ok = allowed(p, k);
      return el("label", {}, LABELS[k], el("select", { disabled: ok.length ? null : "", onchange: (e) => { p[k] = e.target.value; draw(); } },
        ok.length ? ok.map((v) => el("option", { value: v, selected: p[k] === v }, v)) : el("option", {}, "Not used")));
    }));
    const hit = byKey.get(keyOf(p));
    match.replaceChildren(hit ? el("span", {}, "This exact punk is in the collection: ", el("a", { href: `punk/${hit.id}` }, `Punk ${id4(hit.id)}`), ".") : el("span", {}, `An unminted combination with ${accessories(p)} attributes.`));
  }
  app.replaceChildren(wrap(el("section", { class: "builder" },
    el("div", {}, big,
      el("div", { class: "actions" },
        el("button", { class: "btn lime", type: "button", onclick: () => { p = roll(Math.random); draw(); } }, "Randomise"),
        el("button", { class: "btn", type: "button", onclick: (e) => { const a = el("a", { href: pngURL(p), download: "xahau-punk-draft.png" }); a.click(); } }, "Download PNG"),
        el("button", { class: "btn", type: "button", "aria-pressed": "false", onclick: (e) => { grid = !grid; e.currentTarget.setAttribute("aria-pressed", String(grid)); e.currentTarget.firstChild.textContent = grid ? "Hide grid" : "Show pixel grid"; draw(); } }, "Show pixel grid"))),
    el("div", {}, el("p", { class: "eyebrow" }, "Builder"), el("h2", { style: "font-size:2rem;margin:6px 0 20px" }, "Make a punk"), fields, match))));
  draw();
}

// ---- spec ----
const ZONES = [["crown", "Hats, horns, mohawk tips, halo, antenna", "#c8ff2e"], ["scalp", "Hair, hat bodies, bandana", "#3df2ff"], ["brow", "Brows, eyewear frames", "#ff9f43"], ["eyes", "Eyes, every eyewear lens", "#ff5fa2"], ["ears", "Ears, earrings", "#a78bfa"], ["cheeks", "Face: freckles, scars, tattoos", "#ffb86b"], ["nose", "Nose shadow", "#f6d860"], ["mouth", "Mouth, pipe, rose, lollipop", "#ff6b5b"], ["jaw", "Beards, tentacles", "#7bd88f"], ["shoulder", "Companions, right shoulder", "#c792ea"], ["neck", "Neck, chains, scarf, lei", "#5aa9ff"], ["chest", "Clothes", "#e9ecef"]];
function pageSpec() {
  setNav("spec"); document.title = "Spec · Xahau Punks";
  const base = { type: "Honey", background: "Slate", head: "None", eyes: "None", mouth: "None", beard: "None", ear: "None", neck: "None", clothes: "Black Tee" };
  const stage = el("div", { class: "stage" }, canvas(base));
  const W = 480, cz = W / GRID, cg = W / SIZE;
  const o = document.createElement("canvas"); o.className = "over"; o.width = o.height = W; const x = o.getContext("2d");
  for (const [k, , col] of ZONES) { const [a, b] = ANCHORS[k]; x.fillStyle = col + "26"; x.fillRect(0, a * cz, W, (b - a + 1) * cz); x.fillStyle = col; x.fillRect(0, a * cz, 6, (b - a + 1) * cz); }
  x.strokeStyle = "rgba(255,255,255,.10)"; for (let i = 0; i <= SIZE; i++) { x.beginPath(); x.moveTo(i * cg + .5, 0); x.lineTo(i * cg + .5, W); x.stroke(); x.beginPath(); x.moveTo(0, i * cg + .5); x.lineTo(W, i * cg + .5); x.stroke(); }
  stage.append(o);
  const sw = (obj) => el("div", { class: "swatches" }, Object.entries(obj).map(([k, v]) => el("span", {}, el("i", { style: `background:${v}` }), k)));
  app.replaceChildren(wrap(el("section", { class: "spec" },
    el("div", {}, stage, el("p", { class: "prose", style: "margin-top:12px" }, "The base template with its anchor zones. Every trait is painted against this template's measured skull, eyes, lobe and neck, and drawn only inside its zone, which is what keeps 10,000 combinations consistent.")),
    el("div", { style: "display:grid;gap:28px" },
      el("div", {}, el("p", { class: "eyebrow" }, "Spec"), el("h2", { style: "font-size:2rem;margin-top:6px" }, "One template")),
      el("div", {}, el("h2", { class: "sub" }, "Anchor zones"), el("ul", { class: "legend" }, ZONES.map(([k, d, col]) => { const [a, b] = ANCHORS[k]; return el("li", {}, el("i", { style: `background:${col}` }), el("span", {}, el("strong", {}, k[0].toUpperCase() + k.slice(1)), ` · ${d}`), el("span", { class: "rows" }, a === b ? `row ${a}` : `rows ${a}-${b}`)); }))),
      el("div", {}, el("h2", { class: "sub" }, "Layer order"), el("ol", { class: "layers" }, LAYER_ORDER.map((l) => el("li", {}, l)))),
      el("div", { class: "prose" }, el("h2", { class: "sub" }, "Rules"),
        el("p", {}, el("strong", {}, "Canvas. "), "48×48, native. One hand-finished template with an eight-tone skin ramp; types are colour-ramp swaps of it plus painted features. Traits are masks cut from the template's own shapes, outlined and shaded with three-tone ramps lit from the top-left, so hats and hair grow out of the real skull and nothing floats. Exports use nearest-neighbour scaling only."),
        el("p", {}, el("strong", {}, "Skins. "), "One trait holds every base skin, so any punk can swap between them: five human tones (Porcelain 15.8%, Honey 17.4%, Tan 17.4%, Umber 15%, Ebony 13.4%), then Drowned 8%, Skull 4.5%, Robot 3%, Oni 2.2%, Ghost 1.5%, Gilded 0.8%, Squid 0.5%, Alien 0.25%, Diamond 0.12%. Robots, squids, gilded statues, aliens and diamonds wear hats but never hair; aliens have no ears and only wear eyewear that fully covers their eyes; every type has a rare female version (about 3%) with a slimmer jaw, lashes and her own hair styles (Long Hair, Bob, Ponytail), which men never get; females never grow beards, keep their hair under hats, and take every other trait as usual; squids have no mouth or ears; ghosts only stick their tongue out; only humans, the drowned and oni grow beards; face markings are for living skin and ghosts."),
        el("p", {}, el("strong", {}, "One per slot. "), "A punk has at most one head, eyewear, face marking, mouth item, beard, earring, neck item and companion. Hair colour is shared by hair and beard."),
        el("p", {}, el("strong", {}, "Companions. "), "About one punk in ten carries a companion on the right shoulder or floating at the head: a parrot, a crab, a drone, a ghost wisp or a tiny squid.")),
      el("div", {}, el("h2", { class: "sub" }, "Backgrounds"), sw(BACKGROUND)),
      el("div", {}, el("h2", { class: "sub" }, "Hair colours"), sw(HAIR)),
      el("div", { class: "prose" }, el("h2", { class: "sub" }, "Lineage"),
        el("p", {}, el("strong", {}, "CryptoPunks (Ethereum, 2017). "), "Larva Labs' 10,000 algorithmically generated 24×24 punks set the format: mostly human, with 88 zombies, 24 apes and 9 aliens as the rare tiers. ", el("a", { href: "https://www.larvalabs.com/cryptopunks", target: "_blank", rel: "noopener" }, "larvalabs.com")),
        el("p", {}, el("strong", {}, "XPUNKS (XRP Ledger). "), "Billed as the first collection on the XRP Ledger, a 5,000-piece generative punk set with face, eyes, hat, facial hair and piercing attributes."),
        el("p", {}, el("strong", {}, "Xahau Punks. "), "Original sprites on our own template. Same format discipline, a Xahau-native palette, and the squid as the alien-tier rarity."))))));
}

render_();
