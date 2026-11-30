import type { Genome } from "./model";

// Draws a flower from 18 numbers. Ordinary values give ordinary flowers. Extreme ones are allowed,
// and the plant pays for them: heavy blooms bend the stem until it falls over.

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ex = (g: number, k: number) => Math.exp(clamp(g, -7, 7) * k);

export type Plant = ReturnType<typeof express>;

export function express(g: Genome) {
  const petals = Math.round(clamp(8 + 3 * g[0], 3, 46));
  const len = 46 * ex(g[1], 0.27);
  const wid = 0.44 * ex(g[2], 0.24);
  const rings = Math.round(clamp(2 + 0.85 * g[3], 1, 8));
  const hue = 335 + 52 * g[4];
  const hueSpread = 22 * g[5];
  const curl = 0.16 * g[6];
  const point = clamp(0.5 + 0.22 * g[7], -0.2, 1.7);
  const light = clamp(60 + 6 * g[8], 22, 88);
  const glow = 0.5 * ex(g[8], 0.33);
  const eye = 11 * ex(g[9], 0.26);
  const stem = 190 * ex(g[10], 0.17);
  const bend = 0.13 * g[11];
  const leaves = Math.round(clamp(3 + 1.5 * g[12], 0, 20));
  const leaf = 40 * ex(g[13], 0.26);
  const stamens = Math.round(clamp(9 + 5 * g[14], 0, 60));
  const spots = clamp(g[15], 0, 5);
  const ruffle = 0.05 * ex(g[16], 0.5);
  const sides = Math.round(clamp(0.5 + 0.95 * g[17], 0, 9));
  const weight = (petals * len * wid * (0.7 + rings * 0.3)) / 190 + sides * len * 0.02 + eye * 0.06;
  const strength = 4.2;
  const load = Math.max(0, weight * (stem / 190) - strength);
  const droop = clamp(load * 0.055, 0, 2.5);
  return { petals, len, wid, rings, hue, hueSpread, curl, point, light, glow, eye, stem, bend, leaves, leaf, stamens, spots, ruffle, sides, droop, thick: clamp(3.5 + weight * 0.22, 3, 16) };
}

function petalPath(len: number, w: number, point: number, curl: number, ruffle: number) {
  const p = new Path2D();
  const tip = 0.3 + 0.35 * clamp(1 - point, -0.6, 1.2);
  const c = curl * len;
  p.moveTo(0, 0);
  p.bezierCurveTo(len * 0.18, -w * (0.75 + ruffle), len * (0.62 + ruffle * 0.6), -w * (1.05 + ruffle) + c * 0.3, len * 0.9, -w * tip + c);
  p.quadraticCurveTo(len * (1 + 0.06 * point), -w * tip * 0.35 + c, len * (1.0 + 0.08 * point), c);
  p.quadraticCurveTo(len * (1 + 0.06 * point), w * tip * 0.35 + c, len * 0.9, w * tip + c);
  p.bezierCurveTo(len * (0.62 - ruffle * 0.4), w * (1.05 - ruffle) + c * 0.3, len * 0.18, w * (0.75 - ruffle), 0, 0);
  return p;
}

const cache = new WeakMap<Plant, Path2D[]>();

function bloom(ctx: CanvasRenderingContext2D, p: Plant, x: number, y: number, ang: number, s: number, t: number, open: number) {
  if (open <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // halo
  const hr = p.len * s * (1.7 + p.glow * 1.6) * open;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, hr);
  const ha = clamp(0.16 + p.glow * 0.2, 0, 0.85) * open;
  halo.addColorStop(0, `hsla(${p.hue},95%,${clamp(p.light + 10, 0, 92)}%,${ha})`);
  halo.addColorStop(0.4, `hsla(${p.hue},95%,60%,${ha * 0.32})`);
  halo.addColorStop(1, `hsla(${p.hue},95%,55%,0)`);
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = halo;
  ctx.fillRect(-hr, -hr, hr * 2, hr * 2);
  ctx.globalCompositeOperation = "source-over";
  ctx.scale(s, s * 0.86);

  let paths = cache.get(p);
  if (!paths) {
    paths = Array.from({ length: p.rings }, (_, k) => {
      const f = 1 - (k / p.rings) * 0.62;
      return petalPath(p.len * f, p.len * p.wid * f, p.point, p.curl, Math.min(0.6, p.ruffle));
    });
    cache.set(p, paths);
  }
  for (let k = 0; k < p.rings; k++) {
    const f = 1 - (k / p.rings) * 0.62;
    const L = p.len * f;
    const o = clamp(open * 1.5 - (p.rings - 1 - k) * 0.12 * 0 - k * 0.12, 0, 1);
    if (o <= 0) continue;
    const h = p.hue + p.hueSpread * (k / Math.max(1, p.rings - 1) - 0.5) * 2;
    const gr = ctx.createLinearGradient(0, 0, L, 0);
    gr.addColorStop(0, `hsl(${h + 18},88%,${clamp(p.light - 34, 8, 70)}%)`);
    gr.addColorStop(0.5, `hsl(${h + 4},88%,${clamp(p.light - 8 + k * 3, 14, 90)}%)`);
    gr.addColorStop(1, `hsl(${h - 8},92%,${clamp(p.light + 14 + k * 3, 24, 97)}%)`);
    ctx.fillStyle = gr;
    ctx.strokeStyle = `hsla(${h},70%,${clamp(p.light - 30, 6, 60)}%,.5)`;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < p.petals; i++) {
      const a = (i / p.petals) * Math.PI * 2 + k * 0.62 + Math.sin(i * 12.9 + k) * p.ruffle * 0.7;
      ctx.save();
      ctx.rotate(a + Math.sin(t * 0.9 + i + k) * 0.014);
      const br = 1 + Math.sin(t * 1.3 + i * 1.7) * 0.012;
      ctx.scale(o * br, o * (0.55 + 0.45 * o));
      ctx.fill(paths[k]);
      ctx.stroke(paths[k]);
      if (L > 30) {
        ctx.strokeStyle = `hsla(${h},90%,${clamp(p.light + 22, 0, 98)}%,.28)`;
        ctx.beginPath();
        ctx.moveTo(L * 0.12, 0);
        ctx.quadraticCurveTo(L * 0.5, p.curl * L * 0.3, L * 0.84, p.curl * L * 0.8);
        ctx.stroke();
        ctx.strokeStyle = `hsla(${h},70%,${clamp(p.light - 30, 6, 60)}%,.5)`;
      }
      if (p.spots > 0.5 && k < 2) {
        ctx.fillStyle = `hsla(${h + 40},90%,${clamp(p.light - 38, 5, 50)}%,.75)`;
        for (let q = 0; q < p.spots * 2.4; q++) {
          ctx.beginPath();
          ctx.arc(L * (0.3 + ((q * 0.37) % 0.5)), L * p.wid * (((q * 0.61) % 1) - 0.5) * 0.9, 1.3 + p.spots * 0.5, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = gr;
      }
      ctx.restore();
    }
  }
  // eye and stamens
  const e = p.eye * clamp(open * 1.4 - 0.3, 0, 1);
  const eg = ctx.createRadialGradient(-e * 0.3, -e * 0.3, 0, 0, 0, e);
  eg.addColorStop(0, `hsl(${p.hue + 105},95%,78%)`);
  eg.addColorStop(1, `hsl(${p.hue + 75},88%,38%)`);
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(0, 0, e, 0, 7);
  ctx.fill();
  ctx.strokeStyle = `hsla(${p.hue + 110},90%,80%,.8)`;
  ctx.fillStyle = `hsl(${p.hue + 115},98%,84%)`;
  ctx.lineWidth = 1;
  for (let i = 0; i < p.stamens; i++) {
    const a = i * 2.39996, r = e * 0.4 + Math.sqrt(i / Math.max(1, p.stamens)) * (p.len * 0.24 + e * 0.4) * open;
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
    ctx.beginPath();
    ctx.moveTo(sx * 0.4, sy * 0.4);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy, 1.9, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws a plant standing at (x, y). `grow` runs 0 to 1. `maxH` keeps ordinary plants inside the frame. */
export function drawPlant(ctx: CanvasRenderingContext2D, p: Plant, x: number, y: number, scale: number, t: number, grow: number, seed = 0) {
  if (grow <= 0) return;
  const gs = clamp(grow / 0.6, 0, 1), up = 1 - Math.pow(1 - gs, 3);
  const open = clamp((grow - 0.42) / 0.58, 0, 1), bl = 1 - Math.pow(1 - open, 3);
  const N = 26, H = p.stem * scale * up;
  const sway = Math.sin(t * 0.8 + seed) * 0.022;
  const pts: { x: number; y: number; a: number }[] = [];
  let a = -Math.PI / 2, px = x, py = y;
  const dir = p.bend >= 0 ? 1 : -1;
  for (let i = 0; i <= N; i++) {
    pts.push({ x: px, y: py, a });
    const u = i / N;
    a += (p.bend * Math.cos(u * 4) * 1.2 + sway + dir * p.droop * bl * 1.25 * Math.pow(u, 1.5)) / N * 2;
    px += (Math.cos(a) * H) / N;
    py += (Math.sin(a) * H) / N;
    if (py > y - 4) py = y - 4; // the ground stops it
  }
  // stem
  ctx.lineCap = "round";
  for (let i = 0; i < N; i++) {
    ctx.strokeStyle = `hsl(${128 + i * 0.6},${42 + i * 0.5}%,${17 + i * 0.75}%)`;
    ctx.lineWidth = p.thick * scale * (1 - (i / N) * 0.5);
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
  }
  // leaves
  for (let i = 0; i < p.leaves; i++) {
    const u = 0.1 + (0.62 * (i + 0.5)) / Math.max(1, p.leaves);
    const q = pts[Math.round(u * N)];
    const k = clamp(gs * 1.6 - u, 0, 1);
    if (k <= 0) continue;
    const side = i % 2 ? 1 : -1;
    const L = p.leaf * scale * k * (1 - u * 0.3);
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(q.a + side * (0.95 + Math.sin(t * 0.7 + i) * 0.05));
    const lg = ctx.createLinearGradient(0, 0, L, 0);
    lg.addColorStop(0, "hsl(132,46%,15%)");
    lg.addColorStop(1, "hsl(112,52%,36%)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.4, -L * 0.34, L, side * L * 0.1);
    ctx.quadraticCurveTo(L * 0.4, L * 0.3, 0, 0);
    ctx.fill();
    ctx.strokeStyle = "hsla(110,60%,60%,.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.5, -L * 0.04, L * 0.94, side * L * 0.09);
    ctx.stroke();
    ctx.restore();
  }
  // side blooms
  for (let i = 0; i < p.sides; i++) {
    const u = 0.42 + (0.46 * (i + 0.3)) / Math.max(1, p.sides);
    const q = pts[Math.round(u * N)];
    const side = i % 2 ? -1 : 1;
    const L = (40 + p.len * 0.45) * scale * bl;
    const ba = q.a + side * 0.85;
    const ex2 = q.x + Math.cos(ba) * L, ey = Math.min(y - 4, q.y + Math.sin(ba) * L);
    ctx.strokeStyle = "hsl(132,45%,26%)";
    ctx.lineWidth = p.thick * scale * 0.42;
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.quadraticCurveTo(q.x + Math.cos(q.a) * L * 0.5, q.y + Math.sin(q.a) * L * 0.5, ex2, ey);
    ctx.stroke();
    bloom(ctx, p, ex2, ey, ba + 1.57, scale * 0.46, t + i, bl);
  }
  const top = pts[N];
  bloom(ctx, p, top.x, top.y, (top.a + Math.PI / 2) * 0.55, scale, t, bl);
}
