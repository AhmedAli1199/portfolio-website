// A small "act, wait or escalate" decision problem, solved two ways:
// exactly (dynamic programming) and by learning from experience (tabular Q-learning).
//
// A caller wants one of two things. Each question the agent asks gives a noisy answer that is
// right with probability `clarity`. Everything the agent knows is the lead k that one option has
// over the other, so (k, questions asked) is a full description of the state.

export type Action = 0 | 1 | 2;
export const ACT = 0 as Action;
export const WAIT = 1 as Action;
export const ESC = 2 as Action;

export const K = 7; // evidence lead 0..6
export const T = 8; // questions asked 0..7
export const HANGUP = 1; // penalty when the caller runs out of patience

export type Costs = { wrong: number; human: number; ask: number; clarity: number };

export const idx = (t: number, k: number) => t * K + k;

/** Probability that the leading option is the right one. */
export const belief = (k: number, clarity: number) => 1 / (1 + Math.pow((1 - clarity) / clarity, k));

const pUp = (k: number, q: number) => {
  if (k === 0) return 1;
  const b = belief(k, q);
  return b * q + (1 - b) * (1 - q);
};
const up = (k: number) => Math.min(K - 1, k + 1);
const down = (k: number) => Math.max(0, k - 1);

const actValue = (k: number, c: Costs) => {
  const b = belief(k, c.clarity);
  return b - (1 - b) * c.wrong;
};
const escValue = (c: Costs) => 1 - c.human;

function waitValue(t: number, k: number, c: Costs, V: Float64Array) {
  if (t === T - 1) return -c.ask - HANGUP;
  const p = pUp(k, c.clarity);
  return -c.ask + p * V[idx(t + 1, up(k))] + (1 - p) * V[idx(t + 1, down(k))];
}

/** Exact optimal action values. */
export function solve(c: Costs) {
  const V = new Float64Array(T * K);
  const Q = new Float64Array(T * K * 3);
  for (let t = T - 1; t >= 0; t--)
    for (let k = 0; k < K; k++) {
      const i = idx(t, k);
      Q[i * 3] = actValue(k, c);
      Q[i * 3 + 1] = waitValue(t, k, c, V);
      Q[i * 3 + 2] = escValue(c);
      V[i] = Math.max(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]);
    }
  return { Q, V };
}

export function greedy(Q: Float64Array, i: number): Action {
  let a = 0;
  if (Q[i * 3 + 1] > Q[i * 3 + a]) a = 1;
  if (Q[i * 3 + 2] > Q[i * 3 + a]) a = 2;
  return a as Action;
}

/** Exact expected reward per call when following the greedy policy of Q from a fresh call. */
export function evaluate(Q: Float64Array, c: Costs) {
  const V = new Float64Array(T * K);
  for (let t = T - 1; t >= 0; t--)
    for (let k = 0; k < K; k++) {
      const i = idx(t, k);
      const a = greedy(Q, i);
      V[i] = a === ACT ? actValue(k, c) : a === ESC ? escValue(c) : waitValue(t, k, c, V);
    }
  return V[0];
}

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** One sampled transition. `next` is -1 when the call is over. */
export function sample(t: number, k: number, a: Action, c: Costs, r: () => number) {
  if (a === ACT) {
    const right = r() < belief(k, c.clarity);
    return { reward: right ? 1 : -c.wrong, next: -1, right };
  }
  if (a === ESC) return { reward: 1 - c.human, next: -1, right: true };
  if (t === T - 1) return { reward: -c.ask - HANGUP, next: -1, right: false };
  const nk = r() < pUp(k, c.clarity) ? up(k) : down(k);
  return { reward: -c.ask, next: idx(t + 1, nk), right: true };
}

export class Learner {
  Q = new Float64Array(T * K * 3);
  N = new Float64Array(T * K * 3);
  episodes = 0;
  private r: () => number;
  constructor(
    private c: Costs,
    seed = 7,
  ) {
    this.r = rng(seed);
  }
  /** Q-learning with random starting states and exploration. */
  run(n: number) {
    const { Q, N, r, c } = this;
    for (let e = 0; e < n; e++) {
      let s = Math.floor(r() * T * K);
      while (s >= 0) {
        const t = Math.floor(s / K);
        const k = s % K;
        const a = (r() < 0.35 ? Math.floor(r() * 3) : greedy(Q, s)) as Action;
        const o = sample(t, k, a, c, r);
        const j = s * 3 + a;
        N[j] += 1;
        const future = o.next < 0 ? 0 : Math.max(Q[o.next * 3], Q[o.next * 3 + 1], Q[o.next * 3 + 2]);
        Q[j] += Math.pow(N[j], -0.85) * (o.reward + future - Q[j]);
        s = o.next;
      }
    }
    this.episodes += n;
  }
  seen(i: number) {
    return this.N[i * 3] + this.N[i * 3 + 1] + this.N[i * 3 + 2] > 0;
  }
}

/** Share of states where the learned choice is optimal, or within 0.03 reward of it. */
export function agreement(Q: Float64Array, opt: Float64Array) {
  let ok = 0;
  for (let i = 0; i < T * K; i++) {
    const best = Math.max(opt[i * 3], opt[i * 3 + 1], opt[i * 3 + 2]);
    if (best - opt[i * 3 + greedy(Q, i)] <= 0.03) ok++;
  }
  return ok / (T * K);
}
