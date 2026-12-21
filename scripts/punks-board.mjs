// Render a review board: every value of every trait category, each shown on a
// plain base punk, labelled. Writes one PNG per category group to out/punks-board/.
//   node scripts/punks-board.mjs
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { render, SIZE, TRAITS, LABELS, allowed, FEMALE_HAIR } from "../punks/sprites.mjs";

const BASE = { type: "Human", skin: "Honey", background: "Slate", head: "None", eyes: "None", face: "None", mouth: "None", beard: "None", ear: "None", neck: "None", clothes: "Black Tee", companion: "None" };
const specimen = (k, v) => {
  const p = { ...BASE, [k]: v };
  if (k === "hair") p.head = "Short Hair";
  if (k === "gender" && v === "Female") Object.assign(p, { head: "Long Hair", hair: "Brown" });
  if (k === "head" && FEMALE_HAIR.has(v)) p.gender = "Female";
  if (["head", "beard"].includes(k)) p.hair = "Brown";
  if (k === "type" && v !== "Human") delete p.skin;
  return p;
};
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
await mkdir("out/punks-board", { recursive: true });
const groups = { "1-types": ["type", "gender", "skin", "background"], "2-head": ["head", "hair"], "3-face": ["eyes", "face", "mouth", "beard"], "4-body": ["ear", "neck", "clothes", "companion"] };
const T = 120, LBL = 26, PER = 9, HEAD = 40;
for (const [name, keys] of Object.entries(groups)) {
  const parts = []; let y = 0;
  for (const k of keys) {
    const vals = Object.keys(TRAITS[k]).filter((v) => v !== "None" || k === "type");
    parts.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PER * T}" height="${HEAD}"><text x="4" y="28" font-family="DejaVu Sans, sans-serif" font-size="22" font-weight="bold" fill="#c8ff2e">${esc(LABELS[k])} · ${vals.length}</text></svg>`), left: 0, top: y });
    y += HEAD;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[i], x = (i % PER) * T, yy = y + Math.floor(i / PER) * (T + LBL);
      const png = await sharp(Buffer.from(render(specimen(k, v))), { raw: { width: SIZE, height: SIZE, channels: 4 } }).resize(T - 8, T - 8, { kernel: "nearest" }).png().toBuffer();
      parts.push({ input: png, left: x + 4, top: yy });
      parts.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${LBL}"><text x="${T / 2}" y="17" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="12" fill="#e9ecef">${esc(v.length > 17 ? v.slice(0, 16) + "…" : v)}</text></svg>`), left: x, top: yy + T - 6 });
    }
    y += Math.ceil(vals.length / PER) * (T + LBL) + 10;
  }
  await sharp({ create: { width: PER * T, height: y, channels: 4, background: "#0b0c0f" } }).composite(parts).png().toFile(`out/punks-board/${name}.png`);
  console.log(`out/punks-board/${name}.png`, PER * T, "x", y);
}
