// Pocket Pixels Atelier site: gallery, piece pages, rarity. Mounts the older
// pixel-art builder under /pixels/ so it stays reachable but out of the way.
//
//   npm run dev   -> http://127.0.0.1:4610      (PORT overrides)
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handlePixels } from "../../site/server.mjs";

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
const safe = (rel) => { const n = path.normalize(rel); return n.startsWith("..") || path.isAbsolute(n) ? null : n; };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
  let p = url.pathname.replace(/^\/+/, "");
  try {
    if (p === "pixels" ) { res.writeHead(302, { location: "pixels/" }); return res.end(); }
    if (p.startsWith("pixels/")) return handlePixels(req, res, url, p.slice("pixels/".length));

    if (p === "" || p === "index.html" || p.startsWith("piece/") || p === "rarity") return sendFile(res, path.join(here, "index.html"));
    if (p === "app.js" || p === "style.css") return sendFile(res, path.join(here, p));
    if (p === "api/collection") return sendFile(res, path.join(root, "atelier/collection.json"));
    if (p === "api/traits") return sendFile(res, path.join(root, "atelier/traits.json"));
    if (p.startsWith("gallery/")) { const rel = safe(p.slice("gallery/".length)); return rel ? sendFile(res, path.join(root, "atelier/gallery", rel)) : send(res, 400, "bad path", "text/plain"); }
    if (p.startsWith("assets/")) { const rel = safe(p.slice("assets/".length)); return rel ? sendFile(res, path.join(here, "assets", rel)) : send(res, 400, "bad path", "text/plain"); }
    send(res, 404, "not found", "text/plain");
  } catch (err) { console.error(err); send(res, 500, String(err?.message ?? err), "text/plain"); }
});
server.listen(port, "127.0.0.1", () => console.log(`atelier on http://127.0.0.1:${port}  (pixel builder at /pixels/)`));
