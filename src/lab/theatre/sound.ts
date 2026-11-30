// Every sound in the Lab is synthesised here, so there are no audio files to load.

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private verb!: GainNode;
  private noiseBuf!: AudioBuffer;
  private beds = new Map<string, { gain: GainNode; stop: () => void }>();
  muted = false;

  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const c = (this.ctx = new AC());
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 5;
    this.out = c.createGain();
    this.out.gain.value = this.muted ? 0 : 0.9;
    this.out.connect(comp).connect(c.destination);
    const n = c.sampleRate * 2;
    this.noiseBuf = c.createBuffer(1, n, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // a large dark room
    const len = c.sampleRate * 2.6;
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const x = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const conv = c.createConvolver();
    conv.buffer = ir;
    this.verb = c.createGain();
    this.verb.gain.value = 0.34;
    this.verb.connect(conv).connect(this.out);
  }

  mute(on: boolean) {
    this.muted = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  stop() {
    this.beds.forEach((b) => b.stop());
    this.beds.clear();
    const c = this.ctx;
    this.ctx = null;
    if (c) {
      this.out.gain.setTargetAtTime(0, c.currentTime, 0.12);
      setTimeout(() => void c.close(), 600);
    }
  }

  private env(gain: number, a: number, d: number, wet = 1, at = 0) {
    const c = this.ctx!;
    const g = c.createGain();
    const t = c.currentTime + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(this.out);
    if (wet > 0) {
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(w).connect(this.verb);
    }
    return { g, t, end: t + a + d + 0.05 };
  }
  private tone(type: OscillatorType, f0: number, f1: number, gain: number, a: number, d: number, wet = 1, at = 0) {
    if (!this.ctx) return;
    const e = this.env(gain, a, d, wet, at);
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, e.t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), e.t + a + d);
    o.connect(e.g);
    o.start(e.t);
    o.stop(e.end);
  }
  private noise(type: BiquadFilterType, f0: number, f1: number, q: number, gain: number, a: number, d: number, wet = 1, at = 0) {
    if (!this.ctx) return;
    const e = this.env(gain, a, d, wet, at);
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, e.t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), e.t + a + d);
    s.connect(f).connect(e.g);
    s.start(e.t, Math.random());
    s.stop(e.end);
  }

  /** A bank of lights switching off or on. */
  clunk(power = 1) {
    this.noise("lowpass", 1800, 200, 1, 0.5 * power, 0.002, 0.12);
    this.tone("square", 130, 48, 0.22 * power, 0.002, 0.16);
    this.tone("sine", 78, 34, 0.7 * power, 0.003, 0.5);
    this.noise("bandpass", 3400, 2200, 7, 0.14 * power, 0.001, 0.05, 1, 0.03);
  }
  tick(p = 1) {
    this.noise("highpass", 4200, 5200, 2, 0.09, 0.001, 0.025, 0.4);
    this.tone("sine", 1900 * p, 1500 * p, 0.05, 0.001, 0.05, 0.7);
  }
  riser(sec: number) {
    this.noise("bandpass", 160, 5200, 1.6, 0.17, sec * 0.96, 0.08);
    this.tone("sawtooth", 46, 190, 0.07, sec * 0.95, 0.09);
    this.tone("sine", 70, 560, 0.1, sec * 0.95, 0.09);
  }
  impact() {
    this.tone("sine", 120, 27, 1, 0.004, 1.9);
    this.tone("triangle", 62, 30, 0.45, 0.004, 1.2);
    this.noise("lowpass", 2600, 90, 0.8, 0.5, 0.003, 0.9);
  }
  snap() {
    this.noise("highpass", 2600, 900, 1, 0.75, 0.001, 0.07);
    this.noise("bandpass", 1100, 300, 3, 0.6, 0.001, 0.2, 1, 0.015);
    this.tone("square", 340, 60, 0.28, 0.001, 0.14);
    for (let i = 0; i < 4; i++) this.tone("triangle", 2300 - i * 260, 1900 - i * 260, 0.07, 0.001, 0.3, 1.2, 0.09 + i * 0.07);
  }
  bell(semi = 0, gain = 0.2) {
    const f = 392 * Math.pow(2, semi / 12);
    this.tone("sine", f, f, gain, 0.006, 1.7, 1.4);
    this.tone("sine", f * 2.01, f * 2, gain * 0.4, 0.004, 1, 1.4);
    this.tone("sine", f * 3.02, f * 3, gain * 0.14, 0.003, 0.5, 1.4);
  }
  step(gain = 0.07) {
    this.noise("lowpass", 900, 240, 1, gain, 0.002, 0.05, 0.5);
    this.tone("triangle", 190 + Math.random() * 40, 90, gain * 0.7, 0.002, 0.06, 0.4);
  }
  whoosh() {
    this.noise("bandpass", 260, 1500, 0.9, 0.16, 0.25, 0.5);
  }
  groan() {
    this.tone("sawtooth", 88, 38, 0.16, 0.2, 1.5, 1.3);
    this.tone("sawtooth", 93, 36, 0.12, 0.2, 1.6, 1.3);
  }

  /** Long background beds: "hum" (machinery) and "pad" (a soft chord). */
  bed(name: "hum" | "pad", level: number, fade = 1.2) {
    const c = this.ctx;
    if (!c) return;
    let b = this.beds.get(name);
    if (!b) {
      const gain = c.createGain();
      gain.gain.value = 0;
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = name === "hum" ? 210 : 720;
      f.connect(gain).connect(this.out);
      const w = c.createGain();
      w.gain.value = name === "pad" ? 1 : 0.4;
      gain.connect(w).connect(this.verb);
      const freqs = name === "hum" ? [50, 100.4, 149.7, 50.6] : [98, 146.8, 196, 246.9, 293.7];
      const os = freqs.map((hz, i) => {
        const o = c.createOscillator();
        o.type = name === "hum" ? "sawtooth" : "triangle";
        o.frequency.value = hz;
        o.detune.value = (i % 2 ? 1 : -1) * 5;
        const g = c.createGain();
        g.gain.value = 1 / freqs.length;
        const lfo = c.createOscillator();
        lfo.frequency.value = 0.07 + i * 0.043;
        const lg = c.createGain();
        lg.gain.value = 0.5 / freqs.length;
        lfo.connect(lg).connect(g.gain);
        lfo.start();
        o.connect(g).connect(f);
        o.start();
        return [o, lfo];
      });
      b = { gain, stop: () => os.flat().forEach((o) => o.stop(c.currentTime + 0.5)) };
      this.beds.set(name, b);
    }
    b.gain.gain.setTargetAtTime(level, c.currentTime, fade / 3);
  }
}
