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
const TRAIT_LABEL = { format: "Format", scene: "Scene", manner: "Manner", medium: "Medium & Support", metal: "Metal & Sheen", palette: "Palette", light: "Light", surface: "Surface & Age", impossible: "Impossible Element" };
const SWATCH = { "Earth & Bone": ["#6b4a2b","#c8a24a","#e8dcc3","#5a4e6b"], "Crimson & Gold": ["#8c1b1b","#d8b365","#111","#2c4c8c"], "Viridian & Rose": ["#1f6b55","#c2617a","#efe6d2"], "Violet & Saffron": ["#4a2a6b","#e6a632","#b5551e"], "Peacock": ["#0f6f73","#1f8a4c","#1d3f9c","#c2187a"], "Venetian": ["#9b2d20","#e3c15c","#1f3c88","#f1e9d8"], "Sea Glass": ["#a9d3c3","#4fb6b4","#d9c5a0","#ee8c7a"], "Fever": ["#ff3d8a","#b8ff3a","#ff7a1a","#111"], "Prussian & Copper": ["#0f2f5c","#4a8f7b","#b5612f"], "Olive & Plum": ["#6b6b2e","#4a1f3c","#9c7a8f","#e8e2d6"], "Cobalt & Ash": ["#2a4fb8","#8a8a8a","#eee8dc","#111"], "Zorn": ["#c69b3b","#c23b22","#111","#f3efe6"], "Grisaille": ["#f0ece3","#9a9a9a","#4a4a4a","#111"], "Verdigris": ["#3f9a7a","#7fb5a0","#111"] };
const dots = (pal) => el("span", { class: "palette-dots", "aria-hidden": "true" }, (SWATCH[pal] ?? []).map((c) => el("i", { style: `background:${c}` })));
const pct = (x) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`;
const src = (t) => `/${t.image}?v=${Math.round(t.painted ?? 0)}`;
const pad = (n) => `No. ${String(n).padStart(3, "0")}`;

const [coll, T] = await Promise.all([fetch("/api/collection").then((r) => r.json()), fetch("/api/traits").then((r) => r.json())]);
const app = $("#app");
const tokens = coll.tokens;
const byToken = new Map(tokens.map((t) => [t.token, t]));
const ORDER = T.order.filter((k) => coll.traits[k]);

// ---- routing (history API; server returns index.html for these paths) ----
function go(path) { history.pushState({}, "", path); render(); }
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]"); if (!a) return;
  const href = a.getAttribute("href");
  if (href.startsWith("/") && !href.startsWith("/pixels") && !href.startsWith("/gallery") && !a.hasAttribute("download")) { e.preventDefault(); go(href); window.scrollTo(0, 0); }
});
window.addEventListener("popstate", render);

function setNav(key) { for (const a of document.querySelectorAll("[data-nav]")) a.toggleAttribute("aria-current", a.dataset.nav === key), a.dataset.nav === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); }

function render() {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/rarity") return renderRarity();
  const m = path.match(/^\/piece\/(\d+)$/);
  if (m) return renderPiece(Number(m[1]));
  renderGallery();
}

// ---- gallery ----
let sort = "token", filterTrait = "", filterValue = "";
function renderGallery() {
  setNav("gallery"); document.title = "Pocket Pixels Atelier";
  const metals = tokens.filter((t) => t.traits.metal !== "None").length;
  const homages = tokens.filter((t) => t.traits.format === "Homage").length;
  const featured = [...tokens].sort((a, b) => a.rank - b.rank).slice(0, 5);
  app.replaceChildren(
    el("section", { class: "hero" },
      el("p", { class: "eyebrow" }, "One-of-one paintings"),
      el("h1", {}, "Pocket Pixels Atelier"),
      el("p", { class: "lede" }, coll.description),
      el("div", { class: "wall", id: "wall" }, featured.map((t, i) => el("img", { src: src(t), alt: "", class: i === 0 ? "on" : "", "data-token": t.token })),
        el("div", { class: "wall-cap" }, el("span", { class: "t", id: "wall-title" }, featured[0]?.name ?? ""), el("a", { href: `/piece/${featured[0]?.token}`, id: "wall-link" }, "View piece →"))),
      el("dl", { class: "stats" },
        el("div", {}, el("dt", {}, "Pieces"), el("dd", {}, coll.count)),
        el("div", {}, el("dt", {}, "Traits"), el("dd", {}, ORDER.length)),
        el("div", {}, el("dt", {}, "Gilded"), el("dd", {}, metals)),
        el("div", {}, el("dt", {}, "Homages"), el("dd", {}, homages)))),
    el("div", { class: "toolbar" },
      el("label", {}, "Sort", el("select", { onchange: (e) => { sort = e.target.value; renderGallery(); } },
        el("option", { value: "token", selected: sort === "token" }, "Number"),
        el("option", { value: "rank", selected: sort === "rank" }, "Rarity rank"),
        el("option", { value: "newest", selected: sort === "newest" }, "Newest"))),
      el("label", {}, "Filter", el("select", { onchange: (e) => { [filterTrait, filterValue] = e.target.value ? e.target.value.split("::") : ["", ""]; renderGallery(); } },
        el("option", { value: "" }, "All pieces"),
        ORDER.map((k) => el("optgroup", { label: TRAIT_LABEL[k] }, Object.entries(coll.traits[k]).filter(([, v]) => v.count).map(([v, s]) => el("option", { value: `${k}::${v}`, selected: filterTrait === k && filterValue === v }, `${v} (${s.count})`))))))),
    el("div", { class: "grid", id: "grid" }));
  let list = [...tokens];
  if (filterTrait) list = list.filter((t) => t.traits[filterTrait] === filterValue);
  list.sort(sort === "rank" ? (a, b) => a.rank - b.rank : sort === "newest" ? (a, b) => b.painted - a.painted : (a, b) => a.token - b.token);
  const grid = $("#grid");
  if (!list.length) grid.replaceWith(el("p", { class: "empty" }, "No pieces match that filter yet."));
  for (const t of list) grid.append(card(t));
  // slow slideshow on the wall
  clearInterval(window.__wall);
  let i = 0; const imgs = [...document.querySelectorAll("#wall img")];
  if (imgs.length > 1) window.__wall = setInterval(() => {
    imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on");
    const t = byToken.get(Number(imgs[i].dataset.token)); $("#wall-title").textContent = t.name; $("#wall-link").href = `/piece/${t.token}`;
  }, 5000);
}
function card(t) {
  return el("a", { class: "card", href: `/piece/${t.token}` },
    el("img", { src: src(t), alt: t.name, width: 1024, height: 1024, loading: "lazy" }),
    el("span", { class: `rank-pill${t.rank <= 3 ? " top" : ""}` }, `#${t.rank}`),
    el("div", { class: "hover", "aria-hidden": "true" }, el("span", { class: "badge" }, t.traits.format), el("span", { class: "badge" }, t.traits.medium), el("span", { class: "badge" }, t.traits.light), t.traits.impossible !== "None" ? el("span", { class: "badge" }, t.traits.impossible) : ""),
    el("div", { class: "cap" },
      el("div", { class: "num" }, `${pad(t.token)} · rank ${t.rank} of ${coll.count}`),
      el("div", { class: "title" }, t.name),
      el("div", { class: "meta" }, el("span", { class: "badge" }, t.traits.manner), t.traits.metal !== "None" ? el("span", { class: "badge gold" }, t.traits.metal) : "", el("span", { class: "badge" }, t.traits.palette, dots(t.traits.palette)))));
}

// ---- piece ----
function renderPiece(n) {
  const t = byToken.get(n);
  if (!t) { app.replaceChildren(el("p", { class: "empty" }, "No such piece."), el("p", {}, el("a", { href: "/" }, "Back to the gallery"))); return; }
  setNav("gallery"); document.title = `${t.name} · Atelier`;
  const prev = tokens.find((x) => x.token === n - 1), next = tokens.find((x) => x.token === n + 1);
  app.replaceChildren(
    el("article", { class: "piece" },
      el("div", {},
        el("div", { class: "piece-art", onclick: () => openLightbox(t.token), title: "Open full size" }, el("img", { src: src(t), alt: t.name, width: 1024, height: 1024 })),
        el("p", { class: "zoom-hint" }, "Click the painting to view full size · ", el("span", { class: "kbd" }, "←"), " ", el("span", { class: "kbd" }, "→"), " to move between pieces"),
        el("div", { class: "thumbs", "aria-label": "All pieces" }, tokens.map((x) => el("a", { href: `/piece/${x.token}`, "aria-current": x.token === n ? "true" : null, title: x.name }, el("img", { src: src(x), alt: "", loading: "lazy" }))))),
      el("div", {},
        el("header", { class: "piece-head" },
          el("div", { class: "num" }, pad(t.token)),
          el("h1", {}, t.name),
          el("div", { class: "rank" }, el("span", {}, "Rarity rank ", el("strong", {}, `${t.rank} of ${coll.count}`)), el("span", {}, "Score ", el("strong", {}, Math.round(t.rarity))))),
        el("div", { class: "traits" }, ORDER.filter((k) => t.traits[k]).map((k) => {
          const v = t.traits[k], s = coll.traits[k][v];
          return el("div", { class: "trait" },
            el("span", { class: "k" }, TRAIT_LABEL[k]),
            el("span", { class: "v" }, v),
            el("span", { class: "pct" }, el("strong", {}, pct(s.designed)), `${s.count} of ${coll.count} have it`),
            el("span", { class: "bar" }, el("i", { style: `width:${Math.max(2, s.designed * 100)}%` })));
        })),
        el("div", { class: "share-row" },
          el("a", { class: "btn", href: src(t), download: `atelier-${String(t.token).padStart(3, "0")}.jpg` }, "Download"),
          el("button", { class: "btn", type: "button", onclick: async (e) => { try { await navigator.clipboard.writeText(location.href); e.target.textContent = "Link copied"; setTimeout(() => (e.target.textContent = "Copy link"), 1500); } catch {} } }, "Copy link")),
        el("details", { class: "details" }, el("summary", {}, "Details of this piece"),
          el("div", { class: "body" },
            el("p", {}, el("span", { class: "k" }, "The squid"), t.hide ?? "hidden somewhere in the picture"),
            t.look ? el("p", {}, el("span", { class: "k" }, "Sitter"), t.look) : "",
            t.pose ? el("p", {}, el("span", { class: "k" }, "Pose"), t.pose) : "",
            el("p", {}, el("span", { class: "k" }, "Recipe"), t.prompt))),
        el("div", { class: "pager" },
          prev ? el("a", { class: "btn", href: `/piece/${prev.token}` }, "← Previous") : el("span"),
          next ? el("a", { class: "btn", href: `/piece/${next.token}` }, "Next →") : el("a", { class: "btn", href: "/" }, "Gallery")))));
}

// ---- lightbox + keyboard ----
const lb = $("#lightbox"); let lbToken = null;
function openLightbox(tok) { const t = byToken.get(tok); if (!t) return; lbToken = tok; $("#lb-img").src = src(t); $("#lb-img").alt = t.name; $("#lb-cap").textContent = `${pad(t.token)} · ${t.name}`; lb.hidden = false; document.body.style.overflow = "hidden"; $("#lb-close").focus(); }
function closeLightbox() { lb.hidden = true; document.body.style.overflow = ""; }
function stepLightbox(d) { const i = tokens.findIndex((x) => x.token === lbToken); const nx = tokens[(i + d + tokens.length) % tokens.length]; openLightbox(nx.token); }
$("#lb-close").addEventListener("click", closeLightbox);
$("#lb-prev").addEventListener("click", () => stepLightbox(-1));
$("#lb-next").addEventListener("click", () => stepLightbox(1));
lb.addEventListener("click", (e) => { if (e.target === lb || e.target.id === "lb-img") closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (!lb.hidden) { if (e.key === "Escape") closeLightbox(); if (e.key === "ArrowLeft") stepLightbox(-1); if (e.key === "ArrowRight") stepLightbox(1); return; }
  const m = location.pathname.match(/^\/piece\/(\d+)/); if (!m) return;
  const i = tokens.findIndex((x) => x.token === Number(m[1]));
  if (e.key === "ArrowLeft" && tokens[i - 1]) { go(`/piece/${tokens[i - 1].token}`); window.scrollTo(0, 0); }
  if (e.key === "ArrowRight" && tokens[i + 1]) { go(`/piece/${tokens[i + 1].token}`); window.scrollTo(0, 0); }
});

// ---- rarity ----
function renderRarity() {
  setNav("rarity"); document.title = "Rarity · Atelier";
  app.replaceChildren(
    el("section", { class: "hero" }, el("p", { class: "eyebrow" }, "Rarity"), el("h1", {}, "Traits & odds"),
      el("p", { class: "lede" }, "Designed odds come from the recipe weights every piece is rolled with. Actual is how often a value has appeared so far. Score is the sum of 1 ÷ designed odds across a piece's traits; higher is rarer.")),
    el("section", { class: "section" }, el("div", { class: "section-head" }, el("h2", {}, "Leaderboard")),
      el("div", { class: "table-wrap leaderboard" }, el("table", {},
        el("thead", {}, el("tr", {}, el("th", {}, "Rank"), el("th", {}, "Piece"), el("th", {}, "Rarest trait"), el("th", { class: "num" }, "Score"))),
        el("tbody", {}, [...tokens].sort((a, b) => a.rank - b.rank).map((t) => {
          const rarest = ORDER.filter((k) => t.traits[k]).map((k) => [k, coll.traits[k][t.traits[k]].designed]).sort((a, b) => a[1] - b[1])[0];
          return el("tr", {}, el("td", {}, t.rank), el("td", { class: "wrap" }, el("a", { href: `/piece/${t.token}` }, `${pad(t.token)} ${t.name}`)), el("td", {}, `${t.traits[rarest[0]]} (${pct(rarest[1])})`), el("td", { class: "num" }, Math.round(t.rarity)));
        }))))),
    el("section", { class: "section" }, el("div", { class: "section-head" }, el("h2", {}, "Every trait")),
      ORDER.map((k) => el("div", { class: "table-wrap" },
        el("div", { class: "table-head" }, el("h3", {}, TRAIT_LABEL[k]), el("span", {}, `${Object.keys(coll.traits[k]).length} values`)),
        el("table", {},
          el("thead", {}, el("tr", {}, el("th", {}, "Value"), el("th", { class: "num" }, "Designed"), el("th", {}, ""), el("th", { class: "num" }, "Minted"), el("th", { class: "num" }, "Actual"))),
          el("tbody", {}, Object.entries(coll.traits[k]).sort((a, b) => b[1].designed - a[1].designed).map(([v, s]) => el("tr", {},
            el("td", {}, s.count ? el("a", { href: "/", onclick: () => { filterTrait = k; filterValue = v; } }, v) : v),
            el("td", { class: "num" }, pct(s.designed)),
            el("td", {}, el("span", { class: "bar" }, el("i", { style: `width:${Math.max(1, s.designed * 100)}%` }))),
            el("td", { class: "num" }, s.count),
            el("td", { class: "num" }, s.count ? pct(s.actual) : "–")))))))));
}
render();
