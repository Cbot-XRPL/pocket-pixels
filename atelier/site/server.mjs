// Atelier: gallery, work pages, rarity. Mounted by the studio hub at /atelier/;
// still runs on its own with `node atelier/site/server.mjs`.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const port = Number(process.env.PORT ?? 4610);
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

function send(res, status, body, type = "application/json; charset=utf-8", extra = {}) {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store, no-cache, must-revalidate", pragma: "no-cache", expires: "0", ...extra }); res.end(body);
}
async function sendFile(res, abs) {
  try { send(res, 200, await readFile(abs), MIME[path.extname(abs)] ?? "application/octet-stream"); }
  catch { send(res, 404, "not found", "text/plain"); }
}
// The page is served at several depths (/, work/1, ...). A static relative
// <base> lets the browser, including its preload scanner, resolve assets
// correctly behind any proxy prefix.
async function sendIndex(res, file, p) {
  const segs = p.split("/").filter(Boolean).length;
  const depth = Math.max(0, p.endsWith("/") ? segs : segs - 1);
  const base = depth > 0 ? "../".repeat(depth) : "./";
  const html = (await readFile(file, "utf8")).replace("__BASE__", base);
  res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); res.end(html);
}
const safe = (rel) => { const n = path.normalize(rel); return n.startsWith("..") || path.isAbsolute(n) ? null : n; };

export async function handleAtelier(req, res, url, p) {
  try {
    if (p === "" || p === "index.html" || p.startsWith("work/") || p.startsWith("piece/") || p === "rarity" || p === "about") return sendIndex(res, path.join(here, "index.html"), p);
    if (p === "app.js" || p === "style.css") return sendFile(res, path.join(here, p));
    if (p === "api/collection") return sendFile(res, path.join(root, "atelier/collection.json"));
    if (p === "api/traits") return sendFile(res, path.join(root, "atelier/traits.json"));
    if (p.startsWith("gallery/")) { const rel = safe(p.slice("gallery/".length)); return rel ? sendFile(res, path.join(root, "atelier/gallery", rel)) : send(res, 400, "bad path", "text/plain"); }
    if (p.startsWith("assets/")) { const rel = safe(p.slice("assets/".length)); return rel ? sendFile(res, path.join(here, "assets", rel)) : send(res, 400, "bad path", "text/plain"); }
    send(res, 404, "not found", "text/plain");
  } catch (err) { console.error(err); send(res, 500, String(err?.message ?? err), "text/plain"); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  http.createServer((req, res) => { const url = new URL(req.url, "http://localhost"); return handleAtelier(req, res, url, url.pathname.replace(/^\/+/, "")); })
    .listen(port, "127.0.0.1", () => console.log(`atelier on http://127.0.0.1:${port}`));
}
