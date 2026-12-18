// Snap an AI-made pixel-art image back onto its true pixel grid.
// Finds the cell period and offset from edge energy, samples each cell's
// centre (median), and returns a small RGBA grid.
import sharp from "sharp";

export async function gridOf(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const grey = (x, y) => { const i = (y * W + x) * 3; return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]; };
  const col = new Float64Array(W), row = new Float64Array(H);
  for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) col[x] += Math.abs(grey(x, y) - grey(x - 1, y));
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) row[y] += Math.abs(grey(x, y) - grey(x, y - 1));
  const fit = (arr, lo, hi) => {
    let best = { s: -1 };
    for (let p = lo; p <= hi; p += 0.02) for (let o = 0; o < p; o += 0.25) {
      let s = 0, n = 0; for (let t = o; t < arr.length; t += p) { const k = Math.round(t); s += (arr[k] || 0) + 0.5 * ((arr[k - 1] || 0) + (arr[k + 1] || 0)); n++; }
      if (s / n > best.s) best = { s: s / n, p, o };
    }
    return best;
  };
  return { data, W, H, fx: fit(col, 15, 20), fy: fit(row, 15, 20) };
}

export function sample({ data, W, H }, fx, fy) {
  const cols = Math.floor((W - fx.o) / fx.p), rows = Math.floor((H - fy.o) / fy.p);
  const out = new Uint8ClampedArray(cols * rows * 4);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = fx.o + c * fx.p, y0 = fy.o + r * fy.p, px = [];
    for (let y = Math.round(y0 + fy.p * 0.3); y <= Math.round(y0 + fy.p * 0.7); y++) for (let x = Math.round(x0 + fx.p * 0.3); x <= Math.round(x0 + fx.p * 0.7); x++) {
      if (x >= 0 && y >= 0 && x < W && y < H) { const i = (y * W + x) * 3; px.push([data[i], data[i + 1], data[i + 2]]); }
    }
    const med = [0, 1, 2].map((k) => px.map((v) => v[k]).sort((a, b) => a - b)[px.length >> 1]);
    out.set([...med, 255], (r * cols + c) * 4);
  }
  return { out, cols, rows };
}
