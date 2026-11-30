// MAP-Elites on the healthy robot. Writes public/lab/gaits.json.
// Run: npx esbuild scripts/lab/train-gaits.ts --bundle --platform=node --outfile=node_modules/.tg.cjs && node node_modules/.tg.cjs 400000
import fs from "node:fs";
import { PARAMS, rollout } from "../../src/lab/breakaleg/robot";
import { Adapter, type GaitMap } from "../../src/lab/breakaleg/adapt";
import { rng } from "../../src/shared/research/decisionModel";

const B = 4; // bins per leg, 4^6 = 4096 cells
const EVALS = Number(process.argv[2] ?? 60000);
const r = rng(5);
const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2831853 * r());
const perf = new Float64Array(B ** 6).fill(-1);
const genes: Float64Array[] = new Array(B ** 6);
const descs: Float64Array[] = new Array(B ** 6);
const filled: number[] = [];
const history: number[] = [];
const duty = new Float64Array(6);
const t0 = Date.now();
for (let e = 0; e < EVALS; e++) {
  const g = new Float64Array(PARAMS);
  if (e < 3000 || !filled.length) for (let i = 0; i < PARAMS; i++) g[i] = r();
  else {
    const p = genes[filled[Math.floor(r() * filled.length)]];
    const q = genes[filled[Math.floor(r() * filled.length)]];
    const line = gauss() * 0.15;
    for (let i = 0; i < PARAMS; i++) {
      let v = p[i] + gauss() * 0.06 + line * (q[i] - p[i]);
      if (i % 4 === 0) v -= Math.floor(v);
      g[i] = Math.min(1, Math.max(0, v));
    }
  }
  const s = rollout(g, null, 5, duty);
  if (!Number.isFinite(s)) continue;
  let c = 0;
  for (let l = 0; l < 6; l++) c = c * B + Math.min(B - 1, Math.floor(duty[l] * B));
  if (s > perf[c]) {
    if (!genes[c]) {
      filled.push(c);
      history.push(c);
    }
    perf[c] = s;
    genes[c] = g;
    descs[c] = Float64Array.from(duty);
  }
  if (e % 20000 === 0) console.log(e, filled.length, Math.max(...perf).toFixed(3), ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
const n = filled.length;
const map: GaitMap = { n, perf: new Float64Array(n), desc: new Float64Array(n * 6), genes: new Float64Array(n * PARAMS), cell: new Int32Array(n) };
filled.forEach((c, i) => {
  map.cell[i] = c;
  map.genes.set(Array.from(genes[c], (v) => Math.round(v * 255) / 255), i * PARAMS);
  map.desc.set(Array.from(descs[c], (v) => Math.round(v * 255) / 255), i * 6);
  map.perf[i] = rollout(map.genes.subarray(i * PARAMS, (i + 1) * PARAMS), null, 5);
});
const top = map.perf.indexOf(Math.max(...map.perf));
console.log("map", n, "best", map.perf[top]);
const bg = map.genes.subarray(top * PARAMS, (top + 1) * PARAMS);
for (let mask = 1; mask < 64; mask++) {
  const br = Array.from({ length: 6 }, (_, i) => (mask >> i) & 1);
  const k = br.reduce((a, b) => a + b, 0);
  if (k > 2) continue;
  const before = rollout(bg, br, 5);
  const A = new Adapter(map, 0.05, 1);
  let t = 0;
  while (t < 20 && !(t > 0 && A.done())) {
    const i = A.next();
    A.add(i, rollout(map.genes.subarray(i * PARAMS, (i + 1) * PARAMS), br, 5));
    t++;
  }
  console.log(br.join(""), "old gait", before.toFixed(3), "adapted", A.best().speed.toFixed(3), "trials", t);
}
const u8 = (a: ArrayLike<number>) => Buffer.from(Uint8Array.from(a, (v) => Math.round(Math.min(1, Math.max(0, v)) * 255))).toString("base64");
fs.mkdirSync("public/lab", { recursive: true });
fs.writeFileSync("public/lab/gaits.json", JSON.stringify({ n, bins: B, evals: EVALS, perf: Array.from(map.perf, (v) => +v.toFixed(4)), cell: Array.from(map.cell), desc: u8(map.desc), genes: u8(map.genes) }));
