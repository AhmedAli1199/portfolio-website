// A six-legged robot in a small rigid-body simulation.
// The body moves in x, y, yaw, height, roll and pitch. Feet follow commanded paths in the body frame,
// push on the ground through stiff springs, and grip through friction proportional to their load.
// Nothing about walking is scripted: speed, limping and falling on the belly all come out of contact.

export const LEGS = 6;
export const PARAMS = 24; // per leg: phase, duty, stride, centre
export const FREQ = 1.2;
export const DT = 1 / 240;

const H = 0.105; // commanded body height
const LIFT = 0.055;
const STRIDE = 0.075;
const MASS = 2;
const G = 9.81;
const KZ = 900;
const CZ = 26;
const MU = 0.9;
const IR = 0.02; // roll and pitch inertia
const IY = 0.028;

// Order: left front, left middle, left back, right front, right middle, right back.
export const MOUNT = [
  [0.14, 0.07], [0, 0.095], [-0.14, 0.07],
  [0.14, -0.07], [0, -0.095], [-0.14, -0.07],
];
const OUT = [
  [0.1, 0.14], [0, 0.17], [-0.1, 0.14],
  [0.1, -0.14], [0, -0.17], [-0.1, -0.14],
];
export const REST = MOUNT.map((m, i) => [m[0] + OUT[i][0], m[1] + OUT[i][1]]);
export const BELLY = 0.05;
const CORNERS = [[0.17, 0.06], [0, 0.085], [-0.17, 0.06], [0.17, -0.06], [0, -0.085], [-0.17, -0.06]];

export type Gait = ArrayLike<number>; // PARAMS values in [0, 1]

/** Commanded foot position of a leg in the body frame. Writes x, y, z. */
export function footCommand(g: Gait, leg: number, t: number, out: Float64Array | number[]) {
  const o = leg * 4;
  const duty = 0.08 + g[o + 1] * 0.88;
  const A = g[o + 2] * STRIDE;
  const c = (g[o + 3] - 0.5) * 0.06;
  let p = t * FREQ + g[o];
  p -= Math.floor(p);
  let s: number, lift: number;
  if (p < duty) {
    s = 1 - (2 * p) / duty;
    lift = 0;
  } else {
    const q = (p - duty) / (1 - duty);
    s = -Math.cos(Math.PI * q);
    lift = Math.sin(Math.PI * q) * LIFT;
  }
  out[0] = REST[leg][0] + c + s * A;
  out[1] = REST[leg][1];
  out[2] = -H + lift;
}

export class Robot {
  x = 0; y = 0; yaw = 0; z = H; roll = 0; pitch = 0;
  vx = 0; vy = 0; w = 0; vz = 0; wr = 0; wp = 0;
  t = 0;
  broken = new Uint8Array(LEGS);
  contact = new Float64Array(LEGS); // load on each foot
  feet = new Float64Array(LEGS * 3); // body frame
  private prev = new Float64Array(LEGS * 3);
  private buf = new Float64Array(3);

  reset(g: Gait) {
    this.x = this.y = this.yaw = this.roll = this.pitch = 0;
    this.vx = this.vy = this.w = this.vz = this.wr = this.wp = 0;
    this.z = H;
    this.t = 0;
    this.pose(g);
    this.prev.set(this.feet);
  }

  private pose(g: Gait) {
    for (let i = 0; i < LEGS; i++) {
      footCommand(g, i, this.t, this.buf);
      this.feet[i * 3] = this.buf[0];
      this.feet[i * 3 + 1] = this.buf[1];
      this.feet[i * 3 + 2] = this.buf[2];
    }
  }

  /** Change gait without a jump: call before stepping with a new gait. */
  blendFrom(a: Gait, b: Gait, k: number, out: Float64Array) {
    for (let i = 0; i < PARAMS; i++) out[i] = a[i] + (b[i] - a[i]) * k;
  }

  step(g: Gait) {
    const { feet, prev } = this;
    this.t += DT;
    prev.set(feet);
    this.pose(g);
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    let Fx = 0, Fy = 0, Tz = 0, Fz = -MASS * G, Tr = 0, Tp = 0;

    for (let n = 0; n < LEGS * 2; n++) {
      const foot = n < LEGS;
      let px: number, py: number, pz: number, ux = 0, uy = 0, uz = 0;
      if (foot) {
        if (this.broken[n]) {
          this.contact[n] = 0;
          continue;
        }
        const o = n * 3;
        px = feet[o]; py = feet[o + 1]; pz = feet[o + 2];
        ux = (px - prev[o]) / DT; uy = (py - prev[o + 1]) / DT; uz = (pz - prev[o + 2]) / DT;
      } else {
        px = CORNERS[n - LEGS][0]; py = CORNERS[n - LEGS][1]; pz = -BELLY;
      }
      const h = this.z + pz - px * this.pitch + py * this.roll;
      if (h >= 0) {
        if (foot) this.contact[n] = 0;
        continue;
      }
      const hv = this.vz + uz - px * this.wp + py * this.wr;
      const N = Math.max(0, -KZ * h - CZ * hv);
      if (foot) this.contact[n] = N;
      // slip velocity in the world
      const bx = ux - this.w * py, by = uy + this.w * px;
      const sx = this.vx + cy * bx - sy * by, syv = this.vy + sy * bx + cy * by;
      const sp = Math.sqrt(sx * sx + syv * syv) + 0.05;
      const f = (-(foot ? MU : 1.6) * N) / sp;
      const fx = f * sx, fy = f * syv;
      Fx += fx; Fy += fy;
      const rx = cy * px - sy * py, ry = sy * px + cy * py;
      Tz += rx * fy - ry * fx;
      Fz += N;
      Tr += py * N;
      Tp -= px * N;
    }
    this.vx += (Fx / MASS) * DT; this.vy += (Fy / MASS) * DT; this.w += (Tz / IY) * DT;
    this.vz += (Fz / MASS) * DT;
    this.wr += ((Tr - 0.02 * this.wr) / IR) * DT;
    this.wp += ((Tp - 0.02 * this.wp) / IR) * DT;
    this.x += this.vx * DT; this.y += this.vy * DT; this.yaw += this.w * DT;
    this.z += this.vz * DT; this.roll += this.wr * DT; this.pitch += this.wp * DT;
  }
}

/** Forward speed (m/s) and share of time each foot spends on the ground. */
export function rollout(g: Gait, broken: ArrayLike<number> | null, seconds = 5, duty?: Float64Array) {
  const r = new Robot();
  if (broken) for (let i = 0; i < LEGS; i++) r.broken[i] = broken[i];
  r.reset(g);
  const warm = Math.round(1 / DT), n = Math.round(seconds / DT);
  let x0 = 0, y0 = 0, yaw0 = 0;
  duty?.fill(0);
  for (let i = 0; i < warm + n; i++) {
    if (i === warm) {
      x0 = r.x; y0 = r.y; yaw0 = r.yaw;
    }
    r.step(g);
    if (duty && i >= warm) for (let l = 0; l < LEGS; l++) if (r.contact[l] > 0) duty[l] += 1 / n;
  }
  return ((r.x - x0) * Math.cos(yaw0) + (r.y - y0) * Math.sin(yaw0)) / seconds;
}
