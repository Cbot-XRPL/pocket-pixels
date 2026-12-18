// Xahau Punks site, mounted by the studio hub at /punks/.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const punksDir = path.resolve(here, "..");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };
async function sendFile(res, abs) {
  try { const body = await readFile(abs); res.writeHead(200, { "content-type": MIME[path.extname(abs)] ?? "application/octet-stream", "cache-control": "no-store" }); res.end(body); }
  catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); }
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
export async function handlePunks(req, res, url, p) {
  if (p === "" || p === "index.html" || /^(punk\/\d+|attributes|builder|spec)\/?$/.test(p)) return sendIndex(res, path.join(here, "index.html"), p);
  if (p === "app.js" || p === "style.css" || p === "mark.svg") return sendFile(res, path.join(here, p));
  if (p === "sprites.mjs") return sendFile(res, path.join(punksDir, "sprites.mjs"));
  if (p === "api/collection") return sendFile(res, path.join(punksDir, "collection.json"));
  res.writeHead(404, { "content-type": "text/plain" }); res.end("not found");
}
