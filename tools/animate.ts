// Generuje animowane GIF-y z grafik PIG TOURNAMENT.
// Uruchomienie:  cd tools && "$FREEBUFF_BUN" run animate.ts
import sharp from "sharp";
import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const OUT_DIR = path.join(ROOT, "animacje");
mkdirSync(OUT_DIR, { recursive: true });

const W = 480;
const H = 480;
const FRAMES = 24;
const DELAY_MS = 40; // 25 kl./s -> pętla 0,96 s
const COLORS = 112;
const ALPHA_CUT = 90; // piksele bardziej przezroczyste niż to -> tło

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

type Sparkle = [number, number, number, string];

type Cfg = {
  src: string;
  out: string;
  inner: number;
  bob: number; // amplituda bujania w górę/dół (px)
  rot: number; // amplituda obrotu (stopnie)
  hop?: boolean; // podskoki zamiast bujania
  fillSign?: boolean; // domaluje białe wnętrze tabliczki (reklama.png)
  pulse?: number; // pulsowanie skali
  sparkles: Sparkle[];
};

const cfgs: Cfg[] = [
  {
    src: "overlay/assets/logo.png",
    out: "animacje/pig-logo.gif",
    inner: 386, bob: 10, rot: 4.5, pulse: 0.02,
    sparkles: [[74, 98, 17, "#ffd45c"], [406, 112, 13, "#ff7ac8"], [84, 374, 12, "#ff7ac8"], [398, 382, 15, "#ffd45c"]],
  },
  {
    src: "overlay/assets/logo-oksy.png",
    out: "animacje/pig-okulary.gif",
    inner: 386, bob: 10, rot: -4.5, pulse: 0.02,
    sparkles: [[72, 104, 15, "#ffd45c"], [408, 100, 16, "#ff7ac8"], [82, 380, 13, "#ffd45c"], [402, 378, 12, "#ff7ac8"]],
  },
  {
    src: "overlay/assets/mascot.webp",
    out: "animacje/pig-turniej.gif",
    inner: 396, bob: 13, rot: 3.2, pulse: 0.02,
    sparkles: [[66, 92, 18, "#ffd45c"], [414, 118, 14, "#ff7ac8"], [70, 372, 12, "#ff7ac8"], [408, 376, 16, "#ffd45c"]],
  },
  {
    src: "overlay/assets/reklama.png",
    out: "animacje/pig-zagraj.gif",
    inner: 404, bob: 18, rot: 4, hop: true, fillSign: true,
    sparkles: [[64, 100, 17, "#ffd45c"], [414, 104, 14, "#ff7ac8"], [78, 366, 13, "#ff7ac8"], [406, 368, 16, "#ffd45c"]],
  },
];

/* ---------- wycięcie białego tła (z zewnątrz, flood fill) ---------- */
function keyWhite(data: Buffer, orig: Buffer, w: number, h: number, fillSign?: boolean) {
  const n = w * h;
  const seen = new Uint8Array(n);
  const stack: number[] = [];
  const isWhite = (p: number) => {
    const k = p * 4;
    return data[k] > 234 && data[k + 1] > 234 && data[k + 2] > 234;
  };
  for (let x = 0; x < w; x++) { stack.push(x); stack.push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
  while (stack.length) {
    const p = stack.pop()!;
    if (seen[p] || !isWhite(p)) continue;
    seen[p] = 1;
    data[p * 4 + 3] = 0;
    const px = p % w, py = (p - px) / w;
    if (px > 0) stack.push(p - 1);
    if (px < w - 1) stack.push(p + 1);
    if (py > 0) stack.push(p - w);
    if (py < h - 1) stack.push(p + w);
  }
  // opcjonalnie: przywróć oryginalne wnętrze tabliczki (gdyby wycięcie weszło do środka)
  if (fillSign) {
    const x0 = Math.round(w * 0.196), x1 = Math.round(w * 0.804);
    const y0 = Math.round(h * 0.646), y1 = Math.round(h * 0.952);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const k = (y * w + x) * 4;
        data[k] = orig[k]; data[k + 1] = orig[k + 1]; data[k + 2] = orig[k + 2]; data[k + 3] = 255;
      }
    }
  }
}

/* ---------- iskierki ---------- */
function starPath(cx: number, cy: number, r: number) {
  const s = r * 0.22;
  return `M ${cx} ${cy - r} L ${cx + s} ${cy - s} L ${cx + r} ${cy} L ${cx + s} ${cy + s} L ${cx} ${cy + r} L ${cx - s} ${cy + s} L ${cx - r} ${cy} L ${cx - s} ${cy - s} Z`;
}

function sparklesSvg(t: number, sparkles: Sparkle[]) {
  const parts: string[] = [];
  sparkles.forEach(([cx, cy, r, color], k) => {
    const osc = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t * 2 + k * 0.29));
    const op = (0.18 + 0.82 * osc * osc).toFixed(2);
    const rr = r * (0.72 + 0.42 * osc);
    parts.push(`<path d="${starPath(cx, cy, rr)}" fill="${color}" opacity="${op}"/>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
}

/* ---------- zapis GIF ---------- */
function encodeGif(frames: Buffer[], outPath: string) {
  const gif = GIFEncoder();
  for (const rgba of frames) {
    const palette = quantize(rgba, COLORS, { format: "rgb565" });
    const index = applyPalette(rgba, palette, "rgb565");
    const tIndex = palette.length;
    palette.push([0, 0, 0]);
    for (let i = 0, n = W * H; i < n; i++) {
      if (rgba[i * 4 + 3] < ALPHA_CUT) index[i] = tIndex;
    }
    gif.writeFrame(index, W, H, {
      palette,
      delay: DELAY_MS,
      transparent: true,
      transparentIndex: tIndex,
      dispose: 2,
    });
  }
  gif.finish();
  const bytes = gif.bytes();
  writeFileSync(outPath, bytes);
  return bytes.length;
}

/* ---------- render jednej grafiki ---------- */
async function animate(cfg: Cfg) {
  const srcPath = path.join(ROOT, cfg.src);
  const meta = await sharp(srcPath).metadata();
  const { data: raw, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const keyed = Buffer.from(raw);
  keyWhite(keyed, Buffer.from(raw), info.width, info.height, cfg.fillSign);
  const base = sharp(keyed, { raw: { width: info.width, height: info.height, channels: 4 } });

  const frames: Buffer[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FRAMES;
    const ph = 2 * Math.PI * t;
    let dy: number;
    if (cfg.hop) dy = -cfg.bob * Math.abs(Math.sin(ph));
    else dy = -cfg.bob * Math.sin(ph);
    const angle = cfg.rot * Math.sin(ph + 0.55);
    const scale = 1 + (cfg.pulse ?? 0) * Math.sin(ph * 2);
    const size = Math.round(cfg.inner * scale);

    const rot = await base.clone()
      .rotate(angle, { background: TRANSPARENT })
      .png()
      .toBuffer({ resolveWithObject: true });
    const small = await sharp(rot.data)
      .resize(size, size, { fit: "contain", background: TRANSPARENT })
      .png()
      .toBuffer({ resolveWithObject: true });
    const sw = small.info.width, sh = small.info.height;

    const left = Math.round((W - sw) / 2);
    const top = Math.round((H - sh) / 2 + dy);

    const frame = await sharp({ create: { width: W, height: H, channels: 4, background: TRANSPARENT } })
      .composite([
        { input: small.data, left, top },
        { input: Buffer.from(sparklesSvg(t, cfg.sparkles)), left: 0, top: 0 },
      ])
      .ensureAlpha()
      .raw()
      .toBuffer();

    frames.push(frame);
  }

  const bytes = encodeGif(frames, path.join(ROOT, cfg.out));
  console.log(`${cfg.out}  (${(bytes / 1024).toFixed(0)} KB, ${FRAMES} klatek, ${W}x${H}, źródło ${meta.width}x${meta.height})`);
}

for (const cfg of cfgs) await animate(cfg);
console.log("Gotowe.");
