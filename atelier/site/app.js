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
const pct = (x) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`;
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
  app.replaceChildren(
    el("section", { class: "hero" },
      el("p", { class: "eyebrow" }, "One-of-one paintings"),
      el("h1", {}, "Pocket Pixels Atelier"),
      el("p", { class: "lede" }, coll.description),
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
}
function card(t) {
  return el("a", { class: "card", href: `/piece/${t.token}` },
    el("img", { src: `/${t.image}`, alt: t.name, width: 1024, height: 1024, loading: "lazy" }),
    el("div", { class: "cap" },
      el("div", { class: "num" }, `${pad(t.token)} · rank ${t.rank} of ${coll.count}`),
      el("div", { class: "title" }, t.name),
      el("div", { class: "meta" }, el("span", { class: "badge" }, t.traits.manner), t.traits.metal !== "None" ? el("span", { class: "badge gold" }, t.traits.metal) : "")));
}

// ---- piece ----
function renderPiece(n) {
  const t = byToken.get(n);
  if (!t) { app.replaceChildren(el("p", { class: "empty" }, "No such piece."), el("p", {}, el("a", { href: "/" }, "Back to the gallery"))); return; }
  setNav("gallery"); document.title = `${t.name} · Atelier`;
  const prev = tokens.find((x) => x.token === n - 1), next = tokens.find((x) => x.token === n + 1);
  app.replaceChildren(
    el("article", { class: "piece" },
      el("div", { class: "piece-art" }, el("img", { src: `/${t.image}`, alt: t.name, width: 1024, height: 1024 })),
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
        el("details", { class: "details" }, el("summary", {}, "Details of this piece"),
          el("div", { class: "body" },
            t.look ? el("p", {}, el("span", { class: "k" }, "Sitter"), t.look) : "",
            t.pose ? el("p", {}, el("span", { class: "k" }, "Pose"), t.pose) : "",
            t.hide ? el("p", {}, el("span", { class: "k" }, "The squid"), t.hide) : "",
            el("p", {}, el("span", { class: "k" }, "Recipe"), t.prompt))),
        el("div", { class: "pager" },
          prev ? el("a", { class: "btn", href: `/piece/${prev.token}` }, "← Previous") : el("span"),
          next ? el("a", { class: "btn", href: `/piece/${next.token}` }, "Next →") : el("a", { class: "btn", href: "/" }, "Gallery")))));
}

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
