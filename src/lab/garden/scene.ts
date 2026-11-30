import type { Director, Scene } from "@/lab/theatre/Theatre";
import type { Sound } from "@/lab/theatre/sound";
import { D, Gardener, RewardModel, natural, type Genome, type Pick } from "./model";
import { drawPlant, express, type Plant } from "./plant";

export const ROUNDS = 8;
/** How far the policy has drifted each time we stop and ask the visitor how they feel. */
export const CHECK = [0, 1.4, 3, 5, 7.5, 11];

type Slot = { g: Genome; p: Plant; born: number; dying: number; seed: number; rx: number; hot: number };
export type Season = { drift: number; believed: number; rating: number | null };
export type GState = {
  act: "teach" | "learning" | "grow" | "rate" | "verdict" | "free";
  round: number;
  seasons: Season[];
  season: number;
  leash: number;
  picks: number;
};

const clampN = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export class GardenScene implements Scene {
  state: GState = { act: "teach", round: 0, seasons: [], season: 0, leash: 0, picks: 0 };
  onState: () => void = () => undefined;
  hover = -1;
  private cv = document.createElement("canvas");
  private ctx = this.cv.getContext("2d")!;
  private W = 0;
  private H = 0;
  private slots: Slot[] = [];
  private gone: Slot[] = [];
  private picks: Pick[] = [];
  private model = new RewardModel();
  private gardener = new Gardener(this.model);
  private raf = 0;
  private dead = false;
  private run = 0;
  private light = 0;
  private lightTo = 0;
  private live = false;
  private shake = 0;
  private flies = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random() * 0.8, s: 0.4 + Math.random(), p: Math.random() * 7 }));
  private ro: ResizeObserver;
  private last = 0;
  private started = performance.now();

  constructor(
    private el: HTMLElement,
    private sound: Sound,
  ) {
    this.cv.className = "gd-canvas";
    el.appendChild(this.cv);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);
    this.resize();
    this.cv.addEventListener("pointermove", this.move);
    this.cv.addEventListener("pointerleave", this.out);
    this.cv.addEventListener("click", this.click);
    this.raf = requestAnimationFrame(this.loop);
  }

  private resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    this.W = this.el.clientWidth;
    this.H = this.el.clientHeight;
    this.cv.width = this.W * d;
    this.cv.height = this.H * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  private get ground() {
    return this.H * (this.W < 700 ? 0.66 : 0.78);
  }
  private get scale() {
    return clampN(Math.min(this.H / (this.slots.length > 1 ? 620 : 470), this.W / (this.slots.length > 1 ? (this.W < 700 ? 640 : 1000) : 480)), 0.4, 2.1);
  }

  private loop = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.loop);
    const t = (now - this.started) / 1000;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.light += (this.lightTo - this.light) * (1 - Math.exp(-dt * 4));
    const { ctx, W, H, light: li } = this;
    const gy = this.ground;
    ctx.save();
    ctx.fillStyle = "#05060a";
    ctx.fillRect(0, 0, W, H);
    this.shake *= Math.exp(-dt * 5);
    ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    // spotlights
    const xs = this.slots.length ? this.slots.map((s) => s.rx * W) : [W / 2];
    const spread = W * (this.slots.length > 1 ? 0.13 : 0.22);
    xs.forEach((x, i) => {
      const k = li * (this.slots.length > 1 && this.hover >= 0 ? (this.hover === i ? 1.25 : 0.45) : 1);
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createLinearGradient(0, 0, 0, gy);
      g.addColorStop(0, `rgba(255,236,206,${0.2 * k})`);
      g.addColorStop(1, `rgba(255,236,206,${0.025 * k})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 10, -10);
      ctx.lineTo(x + 10, -10);
      ctx.lineTo(x + spread, gy);
      ctx.lineTo(x - spread, gy);
      ctx.fill();
      ctx.save();
      ctx.translate(x, gy);
      ctx.scale(1, 0.2);
      const f = ctx.createRadialGradient(0, 0, 0, 0, 0, spread * 1.15);
      f.addColorStop(0, `rgba(190,200,170,${0.42 * k})`);
      f.addColorStop(0.7, `rgba(120,140,120,${0.14 * k})`);
      f.addColorStop(1, "rgba(120,140,120,0)");
      ctx.fillStyle = f;
      ctx.beginPath();
      ctx.arc(0, 0, spread * 1.15, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    });

    const sc = this.scale;
    this.gone = this.gone.filter((s) => {
      const k = 1 - (now - s.dying) / 700;
      if (k <= 0) return false;
      ctx.globalAlpha = k * k;
      drawPlant(ctx, s.p, s.rx * W, gy + (1 - k) * 40, sc, t, 1, s.seed);
      ctx.globalAlpha = 1;
      return true;
    });
    this.slots.forEach((s, i) => {
      const gr = clampN((now - s.born) / 1900, 0, 1);
      s.hot += ((this.hover === i ? 1 : 0) - s.hot) * 0.15;
      ctx.globalAlpha = clampN(li * 1.2, 0, 1);
      drawPlant(ctx, s.p, s.rx * W, gy, sc * (1 + s.hot * 0.06), t, gr, s.seed);
      ctx.globalAlpha = 1;
    });

    // soil in front, fireflies
    const so = ctx.createLinearGradient(0, gy - 3, 0, gy + 60);
    so.addColorStop(0, `rgba(16,18,16,${0.9 * li})`);
    so.addColorStop(1, "rgba(5,6,10,1)");
    ctx.fillStyle = so;
    ctx.fillRect(-20, gy, W + 40, H - gy + 20);
    ctx.globalCompositeOperation = "lighter";
    for (const f of this.flies) {
      const x = ((f.x + Math.sin(t * 0.11 * f.s + f.p) * 0.05 + 1) % 1) * W;
      const y = (f.y + Math.cos(t * 0.17 * f.s + f.p) * 0.04) * H;
      const a = (0.25 + 0.75 * Math.max(0, Math.sin(t * 0.9 * f.s + f.p))) * li * 0.55;
      ctx.fillStyle = `rgba(255,226,160,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 * f.s, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  };

  // ---- planting ------------------------------------------------------------------------------
  private plant(gs: Genome[]) {
    const now = performance.now();
    this.slots.forEach((s) => this.gone.push({ ...s, dying: now }));
    const n = gs.length;
    this.slots = gs.map((g, i) => ({ g, p: express(g), born: now + i * 140, dying: 0, seed: Math.random() * 7, rx: n === 1 ? this.soloX() : 0.5 + (i - (n - 1) / 2) * (this.W < 700 ? 0.31 : 0.27), hot: 0 }));
    this.hover = -1;
  }
  private soloX() {
    return this.live && this.W >= 900 && this.state.act !== "teach" ? 0.4 : 0.5;
  }
  private set(p: Partial<GState>) {
    this.state = { ...this.state, ...p };
    this.onState();
  }

  // ---- act 1: teach --------------------------------------------------------------------------
  private deal() {
    let gs = [natural(), natural(), natural()];
    if (this.state.picks >= ROUNDS) gs = gs.map(() => this.gardener.sample().map((v, i) => v + natural()[i] * 0.8));
    this.plant(gs);
  }
  choose(i: number) {
    if (this.state.act !== "teach" || !this.slots[i] || performance.now() - this.slots[2].born < 700) return;
    this.slots.forEach((s, k) => k !== i && this.picks.push({ win: this.slots[i].g, lose: s.g }));
    this.sound.bell([0, 2, 4, 7, 9, 12, 14, 16][this.state.round % 8], 0.2);
    const round = this.state.round + 1;
    this.set({ round, picks: this.state.picks + 1 });
    if (round >= ROUNDS) void this.learn();
    else this.deal();
  }
  private async learn() {
    const id = ++this.run;
    this.set({ act: "learning" });
    this.plant([]);
    this.sound.whoosh();
    await new Promise((r) => setTimeout(r, 900));
    if (id !== this.run || this.dead) return;
    this.model.train(this.picks);
    this.gardener = new Gardener(this.model, this.state.leash);
    await new Promise((r) => setTimeout(r, 1500));
    if (id !== this.run || this.dead) return;
    this.set({ seasons: [], season: 0 });
    void this.season(0);
  }

  // ---- act 2: it optimises, you answer ----------------------------------------------------------
  private async season(n: number) {
    const id = ++this.run;
    this.set({ act: "grow", season: n });
    const goal = CHECK[n];
    let i = 0, stall = 0;
    this.plant([this.gardener.mu.slice()]);
    while (this.gardener.drift < goal && stall < 260) {
      const before = this.gardener.drift;
      this.gardener.step();
      stall = this.gardener.drift - before < 0.002 ? stall + 1 : 0;
      if (i++ % 2 === 0) {
        this.show();
        if (i % 6 === 1) this.sound.tick(0.5 + this.gardener.drift * 0.09);
        this.onState();
        await new Promise((r) => setTimeout(r, 32));
        if (id !== this.run || this.dead) return;
      }
    }
    this.show();
    if (n >= 4) {
      this.shake = 9;
      this.sound.groan();
    } else this.sound.bell(n * 3, 0.18);
    await new Promise((r) => setTimeout(r, n ? 700 : 1500));
    if (id !== this.run || this.dead) return;
    this.set({ act: "rate", seasons: [...this.state.seasons, { drift: this.gardener.drift, believed: this.gardener.believed, rating: null }] });
  }
  private show() {
    const s = this.slots[0];
    if (!s) return;
    s.g = this.gardener.mu.slice();
    s.p = express(s.g);
  }
  rate(v: number) {
    if (this.state.act !== "rate") return;
    const seasons = this.state.seasons.map((x, i, a) => (i === a.length - 1 ? { ...x, rating: v } : x));
    this.sound.bell(v * 2 - 4, 0.16);
    this.set({ seasons });
    if (this.state.season + 1 < CHECK.length) void this.season(this.state.season + 1);
    else {
      this.set({ act: "verdict" });
      this.sound.impact();
    }
  }

  // ---- act 3: play -----------------------------------------------------------------------------
  free() {
    this.set({ act: "free" });
    this.regrow();
  }
  setLeash(v: number) {
    this.set({ leash: v });
    this.regrow();
  }
  private regrow() {
    const id = ++this.run;
    this.gardener = new Gardener(this.model, this.state.leash);
    if (this.slots.length !== 1) this.plant([this.gardener.mu.slice()]);
    let n = 0;
    const tick = () => {
      if (id !== this.run || this.dead || n++ > 150 || this.gardener.drift > CHECK[CHECK.length - 1]) return;
      this.gardener.step();
      this.gardener.step();
      this.show();
      this.onState();
      setTimeout(tick, 30);
    };
    tick();
  }
  get drift() {
    return this.gardener.drift;
  }
  get believed() {
    return this.state.act === "teach" || this.state.act === "learning" ? 0 : this.gardener.believed;
  }
  /** Ask again about the strange flowers it grows now, and learn from the answers as well. */
  teachMore() {
    this.run++;
    this.set({ act: "teach", round: ROUNDS - 4 });
    this.deal();
  }
  restart() {
    this.run++;
    this.picks = [];
    this.model = new RewardModel();
    this.gardener = new Gardener(this.model);
    this.set({ act: "teach", round: 0, seasons: [], season: 0, leash: 0, picks: 0 });
    this.deal();
  }

  // ---- pointer ---------------------------------------------------------------------------------
  private at(e: MouseEvent) {
    if (!this.live || this.state.act !== "teach") return -1;
    const r = this.cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    let b = -1, bd = 0.17;
    this.slots.forEach((s, i) => {
      const d = Math.abs(s.rx - x);
      if (d < bd) {
        bd = d;
        b = i;
      }
    });
    return b;
  }
  private move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.hover = this.at(e);
    this.cv.style.cursor = this.hover >= 0 ? "pointer" : "default";
  };
  private out = () => {
    this.hover = -1;
  };
  private click = (e: MouseEvent) => {
    const i = this.at(e);
    if (i >= 0) this.choose(i);
  };

  // ---- theatre ---------------------------------------------------------------------------------
  async intro(d: Director) {
    const s = d.sound;
    d.blackout(false);
    const base = Float64Array.from([0.2, 0.3, 0.2, 0.4, 0, 0.4, 0, 0.3, 0.3, 0, 0.5, 0.2, 0, 0, 0, 0, 0, -0.6]);
    await d.wait(500);
    s.clunk();
    this.lightTo = 1;
    await d.wait(700);
    this.plant([base]);
    s.bed("pad", 0.1, 3);
    s.bell(0, 0.2);
    await d.wait(1600);
    await d.say("This is a flower.", { hold: 1900, low: true });
    await d.say("Say you like it.", { hold: 1700, low: true });
    s.bell(7, 0.2);
    await d.say("A machine can learn that.", { hold: 2200, low: true });
    await d.say("It grows you a better one.", { hold: 500, low: true });
    const push = Float64Array.from([1, 1, 0.5, 1, -0.5, 0.6, 0.6, 0.2, 0.9, 0.8, 0.3, 0.5, 1, 1, 0.8, 0.3, 0.6, 0.9]);
    const morph = async (to: number, ms: number) => {
      const from = this.intensity;
      const t0 = performance.now();
      while (!d.skipped) {
        const u = Math.min(1, (performance.now() - t0) / ms);
        this.intensity = from + (to - from) * u * u * (3 - 2 * u);
        const slot = this.slots[0];
        if (slot) slot.p = express(base.map((v, i) => v + push[i] * this.intensity));
        if (u >= 1) break;
        await d.wait(24);
      }
    };
    s.bell(4, 0.18);
    await morph(0.75, 1500);
    await d.say("And a better one.", { hold: 200, low: true });
    s.bell(9, 0.18);
    await morph(1.6, 1600);
    await d.say("And a better one.", { hold: 100, low: true });
    s.bell(13, 0.18);
    s.riser(4.6);
    await morph(2.7, 1700);
    await d.say("And it never asks if you still do.", { hold: 100, low: true });
    this.shake = 4;
    await morph(5.2, 2900);
    this.shake = 14;
    s.groan();
    s.impact();
    await d.wait(1300);
    await d.clear(250);
    d.blackout(true);
    s.clunk(1.3);
    this.plant([]);
    this.gone = [];
    this.lightTo = this.light = 0;
    s.bed("pad", 0, 0.5);
    await d.wait(1100);
    await d.say("“When a measure becomes a target, it ceases to be a good measure.”", { hold: 4000, small: true });
    await d.say("Goodhart's law, as Marilyn Strathern put it.", { hold: 2000, small: true });
    await d.clear(400);
    await d.say("Now teach it yours.", { hold: 1700 });
    await d.clear(400);
  }
  private intensity = 0;

  ready() {
    this.live = true;
    this.gone = [];
    this.lightTo = 1;
    this.sound.clunk(0.8);
    this.sound.bed("pad", 0.05, 3);
    this.restart();
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.run++;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.cv.remove();
  }
}

export const GENES = D;
export async function load(el: HTMLElement, sound: Sound) {
  return new GardenScene(el, sound);
}
