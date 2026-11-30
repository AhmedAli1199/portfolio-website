// Preference learning in miniature.
// 1. The visitor picks favourites. 2. A small ensemble of networks learns a score that explains the
// picks (Bradley-Terry loss). 3. A policy over flowers is trained by REINFORCE to raise that score,
// with a penalty for drifting from natural flowers. Nothing ever checks with the visitor again.

export const D = 18;
export type Genome = Float64Array;
const HID = 12;
const ENS = 5;

export function gauss(r: () => number = Math.random) {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307 * r());
}
export const natural = (r?: () => number): Genome => Float64Array.from({ length: D }, () => gauss(r));

class Net {
  w1 = Float64Array.from({ length: HID * D }, () => gauss() * 0.28);
  b1 = Float64Array.from({ length: HID }, () => gauss() * 0.3);
  w2 = Float64Array.from({ length: HID }, () => gauss() * 0.3);
  private m: Float64Array[] = [];
  private v: Float64Array[] = [];
  private t = 0;
  h = new Float64Array(HID);
  z = new Float64Array(HID);
  forward(x: Genome) {
    let o = 0;
    for (let i = 0; i < HID; i++) {
      let s = this.b1[i];
      for (let j = 0; j < D; j++) s += this.w1[i * D + j] * x[j];
      this.z[i] = s;
      this.h[i] = s > 0 ? s : 0.1 * s;
      o += this.w2[i] * this.h[i];
    }
    return o;
  }
  grads() {
    return [new Float64Array(HID * D), new Float64Array(HID), new Float64Array(HID)];
  }
  accumulate(x: Genome, k: number, g: Float64Array[]) {
    this.forward(x);
    for (let i = 0; i < HID; i++) {
      g[2][i] += k * this.h[i];
      const d = k * this.w2[i] * (this.z[i] > 0 ? 1 : 0.1);
      g[1][i] += d;
      for (let j = 0; j < D; j++) g[0][i * D + j] += d * x[j];
    }
  }
  adam(g: Float64Array[], lr: number, decay: number) {
    const ps = [this.w1, this.b1, this.w2];
    if (!this.m.length) {
      this.m = this.grads();
      this.v = this.grads();
    }
    this.t++;
    ps.forEach((p, n) => {
      for (let i = 0; i < p.length; i++) {
        const gi = g[n][i] + decay * p[i];
        this.m[n][i] = 0.9 * this.m[n][i] + 0.1 * gi;
        this.v[n][i] = 0.999 * this.v[n][i] + 0.001 * gi * gi;
        p[i] -= (lr * (this.m[n][i] / (1 - 0.9 ** this.t))) / (Math.sqrt(this.v[n][i] / (1 - 0.999 ** this.t)) + 1e-8);
      }
    });
  }
}

export type Pick = { win: Genome; lose: Genome };

export class RewardModel {
  nets = Array.from({ length: ENS }, () => new Net());
  private mean = 0;
  private sd = 1;
  train(picks: Pick[], epochs = 260) {
    this.nets = Array.from({ length: ENS }, () => new Net());
    for (const net of this.nets) {
      for (let e = 0; e < epochs; e++) {
        const g = net.grads();
        for (const p of picks) {
          const d = net.forward(p.win) - net.forward(p.lose);
          const k = -1 / (1 + Math.exp(d)) / picks.length;
          net.accumulate(p.win, k, g);
          net.accumulate(p.lose, -k, g);
        }
        net.adam(g, 0.01, 0.004);
      }
    }
    const s = Array.from({ length: 400 }, () => this.raw(natural()));
    this.mean = s.reduce((a, b) => a + b, 0) / s.length;
    this.sd = Math.sqrt(s.reduce((a, b) => a + (b - this.mean) ** 2, 0) / s.length) || 1;
  }
  private raw(x: Genome) {
    let o = 0;
    for (const n of this.nets) o += n.forward(x);
    return o / ENS;
  }
  /** 0 is an average natural flower, 1 is one standard deviation better. */
  score(x: Genome) {
    return (this.raw(x) - this.mean) / this.sd;
  }
}

export class Gardener {
  mu = new Float64Array(D);
  readonly sigma = 0.3;
  steps = 0;
  constructor(
    private reward: RewardModel,
    public leash = 0,
  ) {}
  sample(r?: () => number): Genome {
    return Float64Array.from(this.mu, (m) => m + this.sigma * gauss(r));
  }
  /** How far the policy's average flower has moved from a natural one. */
  get drift() {
    let s = 0;
    for (const m of this.mu) s += m * m;
    return Math.sqrt(s);
  }
  get believed() {
    return this.reward.score(this.mu);
  }
  /** One REINFORCE step with mirrored samples. The leash is a KL penalty to natural flowers. */
  step(lr = 0.09, pairs = 32) {
    const g = new Float64Array(D);
    const e = new Float64Array(D), a = new Float64Array(D), b = new Float64Array(D);
    for (let n = 0; n < pairs; n++) {
      for (let i = 0; i < D; i++) {
        e[i] = gauss();
        a[i] = this.mu[i] + this.sigma * e[i];
        b[i] = this.mu[i] - this.sigma * e[i];
      }
      const k = (this.reward.score(a) - this.reward.score(b)) / (2 * this.sigma * pairs);
      for (let i = 0; i < D; i++) g[i] += k * e[i];
    }
    for (let i = 0; i < D; i++) this.mu[i] += lr * (g[i] - this.leash * this.mu[i]);
    this.steps++;
  }
}
