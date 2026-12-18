// Studio hub: serves every site build under one preview and lets you flip
// between them with the switcher bar.
//   /pixels/  Pocket Pixels builder     /atelier/  Atelier     /punks/  Xahau Punks
//   npm run dev  -> http://127.0.0.1:4610   (PORT overrides)
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handlePixels } from "../site/server.mjs";
import { handleAtelier } from "../atelier/site/server.mjs";
import { handlePunks } from "../punks/site/server.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 4610);
const SITES = { pixels: handlePixels, atelier: handleAtelier, punks: handlePunks };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname.replace(/^\/+/, "");
  // Relative redirects keep working behind the CCLU /preview/<id>/ prefix.
  if (p === "") { res.writeHead(302, { location: "punks/" }); return res.end(); }
  if (p === "_shared/switcher.js") {
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" });
    return res.end(await readFile(path.join(here, "shared/switcher.js")));
  }
  const m = p.match(/^(pixels|atelier|punks)(?:\/(.*))?$/);
  if (!m) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("not found"); }
  if (m[2] === undefined) { res.writeHead(302, { location: `${m[1]}/` }); return res.end(); }
  return SITES[m[1]](req, res, url, m[2]);
}).listen(port, "127.0.0.1", () => console.log(`studio on http://127.0.0.1:${port}  (/pixels/ /atelier/ /punks/)`));
