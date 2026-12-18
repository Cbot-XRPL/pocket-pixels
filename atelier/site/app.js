const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k?.nodeType ? k : document.createTextNode(String(k)));
  return n;
};
const LABEL = { format: "Format", scene: "Subject", manner: "Manner", medium: "Medium & Support", metal: "Metal & Sheen", palette: "Palette", light: "Light", surface: "Surface & Age", impossible: "Impossible Element" };
const SWATCH = { "Earth & Bone": ["#6b4a2b","#c8a24a","#e8dcc3","#5a4e6b"], "Crimson & Gold": ["#8c1b1b","#d8b365","#111","#2c4c8c"], "Viridian & Rose": ["#1f6b55","#c2617a","#efe6d2"], "Violet & Saffron": ["#4a2a6b","#e6a632","#b5551e"], "Peacock": ["#0f6f73","#1f8a4c","#1d3f9c","#c2187a"], "Venetian": ["#9b2d20","#e3c15c","#1f3c88","#f1e9d8"], "Sea Glass": ["#a9d3c3","#4fb6b4","#d9c5a0","#ee8c7a"], "Fever": ["#ff3d8a","#b8ff3a","#ff7a1a","#111"], "Prussian & Copper": ["#0f2f5c","#4a8f7b","#b5612f"], "Olive & Plum": ["#6b6b2e","#4a1f3c","#9c7a8f","#e8e2d6"], "Cobalt & Ash": ["#2a4fb8","#8a8a8a","#eee8dc","#111"], "Zorn": ["#c69b3b","#c23b22","#111","#f3efe6"], "Grisaille": ["#f0ece3","#9a9a9a","#4a4a4a","#111"], "Verdigris": ["#3f9a7a","#7fb5a0","#111"] };
const dots = (pal) => el("span", { class: "dots", "aria-hidden": "true" }, (SWATCH[pal] ?? []).map((c) => el("i", { style: `background:${c}` })));
const pct = (x) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`;
const roman = (n) => { const m = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]; let s = ""; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
const no = (n) => `No. ${String(n).padStart(3, "0")}`;
const src = (t) => `${t.image}?v=${Math.round(t.painted ?? 0)}`;
const splitTitle = (t) => { const m = t.name.match(/^(.*?), after ([^,]+)(?:, (.*))?$/); return m ? { title: m[1], after: `after ${m[2]}`, rest: m[3] } : { title: t.name }; };

const [coll, T] = await Promise.all([fetch("api/collection").then((r) => r.json()), fetch("api/traits").then((r) => r.json())]);
const app = $("#app");
const tokens = coll.tokens;
const byToken = new Map(tokens.map((t) => [t.token, t]));
const ORDER = T.order.filter((k) => coll.traits[k]);

// ---- routing ----
const BASE = window.__BASE || "/";
const rel = () => (location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) : location.pathname.replace(/^\/+/, "")).replace(/\/+$/, "");
function go(path) { history.pushState({}, "", BASE + (path === "./" ? "" : path)); render(); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]"); if (!a) return;
  const href = a.getAttribute("href");
  if (/^(https?:|\/|\.\.\/|#|mailto:)/.test(href) || href.startsWith("gallery/") || href.startsWith("assets/") || a.hasAttribute("download") || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); go(href);
});
window.addEventListener("popstate", render);
function setNav(key) { for (const a of document.querySelectorAll("[data-nav]")) a.dataset.nav === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); }
function render() {
  clearInterval(window.__wall);
  const path = rel();
  if (path === "rarity") return renderRarity();
  if (path === "about") return renderAbout();
  const m = path.match(/^(?:work|piece)\/(\d+)$/);
  if (m) return renderWork(Number(m[1]));
  renderGallery();
}
const wrap = (...kids) => el("div", { class: "wrap" }, ...kids);

// ---- collection ----
let sort = "token", filterTrait = "", filterValue = "";
function renderGallery() {
  setNav("gallery"); document.title = "Atelier";
  const gilded = tokens.filter((t) => t.traits.metal !== "None").length;
  const homages = tokens.filter((t) => t.traits.format === "Homage").length;
  const featured = [...tokens].sort((a, b) => a.rank - b.rank).slice(0, 6);
  let list = [...tokens];
  if (filterTrait) list = list.filter((t) => t.traits[filterTrait] === filterValue);
  list.sort(sort === "rank" ? (a, b) => a.rank - b.rank : sort === "newest" ? (a, b) => b.painted - a.painted : (a, b) => a.token - b.token);

  app.replaceChildren(
    wrap(
      el("section", { class: "hero" },
        el("div", { class: "hero-grid" },
          el("div", {},
            el("p", { class: "eyebrow" }, "A collection of one-of-one paintings"),
            el("h1", {}, "Atelier"),
            el("p", { class: "lede" }, coll.description)),
          el("dl", { class: "facts" },
            el("div", {}, el("dt", {}, "Works"), el("dd", { class: "num" }, coll.count)),
            el("div", {}, el("dt", {}, "Gilded"), el("dd", { class: "num" }, gilded)),
            el("div", {}, el("dt", {}, "Homages"), el("dd", { class: "num" }, homages)),
            el("div", {}, el("dt", {}, "Edition"), el("dd", { class: "num" }, "1 of 1")))),
        el("div", { class: "wall", id: "wall" },
          featured.map((t, i) => el("img", { src: src(t), alt: "", class: i === 0 ? "on" : "", "data-token": t.token })),
          el("div", { class: "wall-dots", "aria-hidden": "true" }, featured.map((_, i) => el("i", { class: i === 0 ? "on" : "" }))),
          el("div", { class: "wall-cap" },
            el("div", {}, el("div", { class: "t", id: "wall-title" }, featured[0]?.name ?? ""), el("div", { class: "s", id: "wall-sub" }, featured[0] ? `${no(featured[0].token)} · ${featured[0].traits.manner}` : "")),
            el("a", { href: `work/${featured[0]?.token}`, id: "wall-link" }, "View work")))),
      el("div", { class: "toolbar" },
        el("span", { class: "count" }, `${list.length} of ${coll.count} works`),
        el("div", { class: "controls" },
          el("label", {}, "Sort", el("select", { onchange: (e) => { sort = e.target.value; renderGallery(); } },
            el("option", { value: "token", selected: sort === "token" }, "Catalogue order"),
            el("option", { value: "rank", selected: sort === "rank" }, "Rarity"),
            el("option", { value: "newest", selected: sort === "newest" }, "Most recent"))),
          el("label", {}, "Show", el("select", { onchange: (e) => { [filterTrait, filterValue] = e.target.value ? e.target.value.split("::") : ["", ""]; renderGallery(); } },
            el("option", { value: "" }, "All works"),
            ORDER.map((k) => el("optgroup", { label: LABEL[k] }, Object.entries(coll.traits[k]).filter(([, v]) => v.count).map(([v, s]) => el("option", { value: `${k}::${v}`, selected: filterTrait === k && filterValue === v }, `${v} (${s.count})`)))))))),
      list.length ? el("div", { class: "grid" }, list.map(card)) : el("p", { class: "empty" }, "No works match that selection.")));

  let i = 0; const imgs = [...document.querySelectorAll("#wall img")], ds = [...document.querySelectorAll(".wall-dots i")];
  if (imgs.length > 1) window.__wall = setInterval(() => {
    imgs[i].classList.remove("on"); ds[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); ds[i].classList.add("on");
    const t = byToken.get(Number(imgs[i].dataset.token)); $("#wall-title").textContent = t.name; $("#wall-sub").textContent = `${no(t.token)} · ${t.traits.manner}`; $("#wall-link").href = `work/${t.token}`;
  }, 6000);
}
function card(t) {
  return el("a", { class: "work", href: `work/${t.token}` },
    el("div", { class: "frame" },
      el("img", { src: src(t), alt: t.name, width: 1024, height: 1024, loading: "lazy" }),
      el("span", { class: `rank${t.rank <= 3 ? " top" : ""}` }, `Rank ${t.rank}`)),
    el("div", { class: "cap" },
      el("div", { class: "no" }, no(t.token)),
      el("div", { class: "title" }, t.name),
      el("div", { class: "line" }, el("span", {}, t.traits.manner), t.traits.metal !== "None" ? [el("span", { class: "sep" }, "·"), el("span", { class: "gilt" }, t.traits.metal)] : "", el("span", { class: "sep" }, "·"), dots(t.traits.palette))));
}

// ---- work ----
function renderWork(n) {
  const t = byToken.get(n);
  if (!t) { app.replaceChildren(wrap(el("p", { class: "empty" }, "No such work."), el("p", { style: "text-align:center" }, el("a", { class: "btn", href: "./" }, "Back to the collection")))); return; }
  setNav("gallery"); document.title = `${t.name} · Atelier`;
  const idx = tokens.findIndex((x) => x.token === n), prev = tokens[idx - 1], next = tokens[idx + 1];
  const tt = splitTitle(t);
  app.replaceChildren(wrap(
    el("article", { class: "work-page" },
      el("div", {},
        el("div", { class: "plate", onclick: () => openLightbox(t.token), title: "View full size" }, el("img", { src: src(t), alt: t.name, width: 1024, height: 1024 })),
        el("p", { class: "plate-note" }, "Select the painting to view full size · ", el("span", { class: "kbd" }, "←"), " ", el("span", { class: "kbd" }, "→"), " to move through the collection"),
        el("div", { class: "strip", "aria-label": "All works" }, tokens.map((x) => el("a", { href: `work/${x.token}`, "aria-current": x.token === n ? "true" : null, title: x.name }, el("img", { src: src(x), alt: "", loading: "lazy" }))))),
      el("div", { class: "label" },
        el("div", { class: "no" }, `${no(t.token)} · ${t.traits.format}`),
        el("h1", {}, tt.title + (tt.rest ? `, ${tt.rest}` : "")),
        tt.after ? el("p", { class: "after" }, tt.after) : "",
        el("div", { class: "meta" },
          el("span", {}, "Rarity ", el("strong", { class: "num" }, `${t.rank} of ${coll.count}`)),
          el("span", {}, "Score ", el("strong", { class: "num" }, Math.round(t.rarity))),
          el("span", {}, el("strong", {}, t.traits.medium))),
        el("div", { class: "traits" }, ORDER.filter((k) => t.traits[k]).map((k) => {
          const v = t.traits[k], s = coll.traits[k][v];
          return el("div", { class: "trait" },
            el("span", { class: "k" }, LABEL[k]),
            el("span", { class: "v" }, v, k === "palette" ? [" ", dots(v)] : ""),
            el("span", { class: "odds" }, el("strong", {}, pct(s.designed)), `${s.count} of ${coll.count}`),
            el("span", { class: "bar" }, el("i", { style: `width:${Math.max(1.5, s.designed * 100)}%` })));
        })),
        el("div", { class: "actions" },
          el("a", { class: "btn solid", href: src(t), download: `atelier-${String(t.token).padStart(3, "0")}.jpg` }, el("span", {}, "Download")),
          el("button", { class: "btn", type: "button", onclick: async (e) => { try { await navigator.clipboard.writeText(location.href); const b = e.currentTarget; b.firstChild.textContent = "Link copied"; setTimeout(() => (b.firstChild.textContent = "Copy link"), 1500); } catch {} } }, el("span", {}, "Copy link"))),
        el("details", { class: "prov" }, el("summary", {}, "Provenance & recipe"),
          el("div", { class: "body" },
            t.look ? el("p", {}, el("span", { class: "k" }, "Sitter"), t.look) : "",
            t.pose ? el("p", {}, el("span", { class: "k" }, "Pose"), t.pose) : "",
            el("p", {}, el("span", { class: "k" }, "The squid"), t.hide ?? "hidden somewhere in the picture"),
            el("p", { class: "recipe" }, el("span", { class: "k" }, "Painted from"), t.prompt))),
        el("div", { class: "pager" },
          prev ? el("a", { href: `work/${prev.token}` }, `← ${no(prev.token)}`) : el("span"),
          next ? el("a", { href: `work/${next.token}` }, `${no(next.token)} →`) : el("a", { href: "./" }, "Collection"))))));
}

// ---- lightbox + keys ----
const lb = $("#lightbox"); let lbToken = null;
function openLightbox(tok) { const t = byToken.get(tok); if (!t) return; lbToken = tok; $("#lb-img").src = src(t); $("#lb-img").alt = t.name; $("#lb-cap").textContent = `${no(t.token)} · ${t.name}`; lb.hidden = false; document.body.style.overflow = "hidden"; $("#lb-close").focus(); }
function closeLightbox() { lb.hidden = true; document.body.style.overflow = ""; }
function stepLightbox(d) { const i = tokens.findIndex((x) => x.token === lbToken); openLightbox(tokens[(i + d + tokens.length) % tokens.length].token); }
$("#lb-close").addEventListener("click", closeLightbox);
$("#lb-prev").addEventListener("click", () => stepLightbox(-1));
$("#lb-next").addEventListener("click", () => stepLightbox(1));
lb.addEventListener("click", (e) => { if (e.target === lb || e.target.id === "lb-img") closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (!lb.hidden) { if (e.key === "Escape") closeLightbox(); if (e.key === "ArrowLeft") stepLightbox(-1); if (e.key === "ArrowRight") stepLightbox(1); return; }
  const m = rel().match(/^(?:work|piece)\/(\d+)/); if (!m) return;
  const i = tokens.findIndex((x) => x.token === Number(m[1]));
  if (e.key === "ArrowLeft" && tokens[i - 1]) go(`work/${tokens[i - 1].token}`);
  if (e.key === "ArrowRight" && tokens[i + 1]) go(`work/${tokens[i + 1].token}`);
});

// ---- rarity ----
function renderRarity() {
  setNav("rarity"); document.title = "Rarity · Atelier";
  app.replaceChildren(wrap(
    el("section", { class: "page-head" }, el("p", { class: "eyebrow" }, "Rarity"), el("h1", {}, "Traits & odds"),
      el("p", { class: "lede" }, "Designed odds are the weights every work is drawn with. Realised odds are how often a value has appeared so far. A work's score sums one over the designed odds of each of its traits; the higher, the rarer.")),
    el("section", { class: "section" }, el("h2", {}, "Ranking"),
      el("div", { class: "tbl" }, el("table", {},
        el("thead", {}, el("tr", {}, el("th", {}, "Rank"), el("th", {}, "Work"), el("th", {}, "Rarest trait"), el("th", { class: "r" }, "Score"))),
        el("tbody", {}, [...tokens].sort((a, b) => a.rank - b.rank).map((t) => {
          const rarest = ORDER.filter((k) => t.traits[k]).map((k) => [k, coll.traits[k][t.traits[k]].designed]).sort((a, b) => a[1] - b[1])[0];
          return el("tr", {}, el("td", { class: "num" }, t.rank), el("td", { class: "wrap" }, el("a", { href: `work/${t.token}` }, `${no(t.token)} · ${t.name}`)), el("td", {}, `${t.traits[rarest[0]]} (${pct(rarest[1])})`), el("td", { class: "r num" }, Math.round(t.rarity)));
        }))))),
    el("section", { class: "section" }, el("h2", {}, "Every trait"),
      ORDER.map((k) => [el("div", { class: "trait-head" }, el("h3", {}, LABEL[k]), el("span", {}, `${Object.keys(coll.traits[k]).length} values`)),
        el("div", { class: "tbl" }, el("table", {},
          el("thead", {}, el("tr", {}, el("th", {}, "Value"), el("th", { class: "r" }, "Designed"), el("th", {}, ""), el("th", { class: "r" }, "Works"), el("th", { class: "r" }, "Realised"))),
          el("tbody", {}, Object.entries(coll.traits[k]).sort((a, b) => b[1].designed - a[1].designed).map(([v, s]) => el("tr", {},
            el("td", {}, s.count ? el("a", { href: "./", onclick: () => { filterTrait = k; filterValue = v; } }, v) : el("span", { style: "color:var(--muted)" }, v)),
            el("td", { class: "r num" }, pct(s.designed)),
            el("td", {}, el("span", { class: "bar" }, el("i", { style: `width:${Math.max(1, s.designed * 100)}%` }))),
            el("td", { class: "r num" }, s.count),
            el("td", { class: "r num" }, s.count ? pct(s.actual) : "–"))))))]))));
}

// ---- about ----
function renderAbout() {
  setNav("about"); document.title = "About · Atelier";
  const pick = [...tokens].sort((a, b) => a.rank - b.rank)[0];
  app.replaceChildren(wrap(
    el("section", { class: "page-head" }, el("p", { class: "eyebrow" }, "About"), el("h1", {}, "The Atelier")),
    el("div", { class: "about-grid" },
      pick ? el("div", { class: "plate" }, el("img", { src: src(pick), alt: pick.name })) : "",
      el("div", { class: "prose" },
        el("p", {}, "Every work in the Atelier is a single painting, made once and never repeated. There are no layers to recombine and no edition to print: each canvas is composed, painted and finished on its own."),
        el("p", {}, el("strong", {}, "The traits are the recipe."), " Before a work is painted, its manner, medium, metal, palette, light and surface are drawn by weighted chance. That drawn recipe is what the painting is made from, and it is recorded against the work exactly as drawn. Rarity is therefore not a label applied afterwards; it is the odds the work was born with."),
        el("h2", {}, "Manner"),
        el("p", {}, "Four painterly manners run through the collection: the raw knife-and-splatter energy of spontaneous realism, the dissolving motion of gestural neo-baroque, the quiet precision of figurative surrealism, and the deep darkness of old-master tenebrism."),
        el("h2", {}, "Materials"),
        el("p", {}, "Oil on linen and oak panel, egg tempera on gesso, encaustic wax, oil on copper, fresco secco. A minority of works carry real metal: gold and silver leaf, bronze powder, palladium, shell gold, or an entire burnished gold ground in the manner of a Sienese icon."),
        el("h2", {}, "Homages"),
        el("p", {}, "A small number of works restage a famous composition, Leonardo, Botticelli, Vermeer, Michelangelo, with the Atelier's own cast."),
        el("h2", {}, "The squid"),
        el("p", {}, "Somewhere in nearly every work a small pale squid is hidden: in a pattern, a shadow, a reflection, a carving. It is the house signature. Finding it is part of owning the work.")))));
}
render();
