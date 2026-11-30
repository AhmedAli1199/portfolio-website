// Adaptation by "intelligent trial and error" (Cully, Clune, Tarapore and Mouret, 2015):
// a Gaussian process whose prior mean is the map learned on the healthy robot. Each trial on the
// broken robot corrects the predictions, and similar gaits are corrected along with it.

export type GaitMap = { n: number; perf: Float64Array; desc: Float64Array; genes: Float64Array; cell: Int32Array };

const RHO = 0.38;
const NOISE = 0.001;

function matern(d: number) {
  const a = (Math.sqrt(5) * d) / RHO;
  return (1 + a + (a * a) / 3) * Math.exp(-a);
}

export class Adapter {
  mean: Float64Array;
  sigma: Float64Array;
  tried: number[] = [];
  got: number[] = [];
  constructor(
    private map: GaitMap,
    private kappa = 0.05,
    private scale = 1,
  ) {
    this.mean = Float64Array.from(map.perf);
    this.sigma = new Float64Array(map.n).fill(1);
  }
  private dist(i: number, j: number) {
    let s = 0;
    for (let d = 0; d < 6; d++) {
      const x = this.map.desc[i * 6 + d] - this.map.desc[j * 6 + d];
      s += x * x;
    }
    return Math.sqrt(s);
  }
  next() {
    let best = 0, bv = -Infinity;
    for (let i = 0; i < this.map.n; i++) {
      if (this.tried.includes(i)) continue;
      const v = this.mean[i] + this.kappa * this.scale * this.sigma[i];
      if (v > bv) {
        bv = v;
        best = i;
      }
    }
    return best;
  }
  /** Stop when something already tried is close to the best thing still predicted. */
  done(alpha = 0.9) {
    if (!this.got.length) return false;
    let m = -Infinity;
    for (let i = 0; i < this.map.n; i++) if (!this.tried.includes(i)) m = Math.max(m, this.mean[i]);
    return Math.max(...this.got) >= alpha * m;
  }
  best() {
    let b = 0;
    this.got.forEach((g, i) => g > this.got[b] && (b = i));
    return { cell: this.tried[b], speed: this.got[b] };
  }
  add(i: number, speed: number) {
    this.tried.push(i);
    this.got.push(speed);
    const m = this.tried.length;
    const K = new Float64Array(m * m);
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) K[a * m + b] = matern(this.dist(this.tried[a], this.tried[b])) + (a === b ? NOISE : 0);
    // Cholesky
    const L = new Float64Array(m * m);
    for (let a = 0; a < m; a++)
      for (let b = 0; b <= a; b++) {
        let s = K[a * m + b];
        for (let k = 0; k < b; k++) s -= L[a * m + k] * L[b * m + k];
        L[a * m + b] = a === b ? Math.sqrt(Math.max(1e-9, s)) : s / L[b * m + b];
      }
    const solveL = (v: Float64Array) => {
      for (let a = 0; a < m; a++) {
        let s = v[a];
        for (let k = 0; k < a; k++) s -= L[a * m + k] * v[k];
        v[a] = s / L[a * m + a];
      }
      return v;
    };
    const r = solveL(Float64Array.from(this.tried, (t, k) => this.got[k] - this.map.perf[t]));
    const k = new Float64Array(m);
    for (let c = 0; c < this.map.n; c++) {
      for (let a = 0; a < m; a++) k[a] = matern(this.dist(c, this.tried[a]));
      solveL(k);
      let mu = 0, v = 0;
      for (let a = 0; a < m; a++) {
        mu += k[a] * r[a];
        v += k[a] * k[a];
      }
      this.mean[c] = this.map.perf[c] + mu;
      this.sigma[c] = Math.sqrt(Math.max(0, 1 - v));
    }
  }
}
