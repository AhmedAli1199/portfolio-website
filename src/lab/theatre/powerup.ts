import type { Sound } from "./sound";

// The machinery that wakes up before every show: gears, wiring, bulbs and a pressure dial.

type Trace = { pts: [number, number][]; len: number; at: number; bulb: number };

function gear(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, teeth: number, a: number, lit: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.strokeStyle = `rgba(255,214,160,${0.1 + lit * 0.5})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const s = (Math.PI * 2) / teeth, b = i * s;
    const pts: [number, number][] = [
      [r, b], [r, b + s * 0.28], [r * 1.09, b + s * 0.36], [r * 1.09, b + s * 0.64], [r, b + s * 0.72],
    ];
    pts.forEach(([q, t], k) => ctx[i || k ? "lineTo" : "moveTo"](Math.cos(t) * q, Math.sin(t) * q));
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, 7);
  ctx.moveTo(r * 0.22, 0);
  ctx.arc(0, 0, r * 0.22, 0, 7);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const t = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(t) * r * 0.22, Math.sin(t) * r * 0.22);
    ctx.lineTo(Math.cos(t) * r * 0.72, Math.sin(t) * r * 0.72);
    ctx.stroke();
  }
  ctx.restore();
}

/** Plays for `ms` and resolves. `stopped()` ends it early. */
export function powerUp(cv: HTMLCanvasElement, sound: Sound, stopped: () => boolean, ms = 3600): Promise<void> {
  return new Promise((done) => {
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.17;
    const traces: Trace[] = [];
    const n = W < 700 ? 10 : 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.12;
      const ex = cx + Math.cos(a) * W * 0.62, ey = cy + Math.sin(a) * H * 0.66;
      const r = R * 1.5;
      const ix = cx + Math.cos(a) * r, iy = cy + Math.sin(a) * r;
      const horizontal = Math.abs(ex - ix) > Math.abs(ey - iy);
      const k = 0.35 + ((i * 37) % 30) / 100;
      const mid: [number, number][] = horizontal
        ? [[ex + (ix - ex) * k, ey], [ex + (ix - ex) * (k + 0.16), iy]]
        : [[ex, ey + (iy - ey) * k], [ix, ey + (iy - ey) * (k + 0.16)]];
      const pts: [number, number][] = [[ex, ey], ...mid, [ix, iy]];
      let len = 0;
      for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
      traces.push({ pts, len, at: 0.1 + ((i * 7) % n) / n * 0.5, bulb: 0 });
    }
    sound.bed("hum", 0.16, 2.4);
    sound.riser(ms / 1000);
    const t0 = performance.now();
    let last = t0, ga = 0, ticks = 0;
    const frame = (now: number) => {
      const u = Math.min(1, (now - t0) / ms);
      const dt = (now - last) / 1000;
      last = now;
      ga += dt * (0.1 + u * u * 4.6);
      const shake = u > 0.72 ? (u - 0.72) * 9 : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const flick = 0.85 + 0.15 * Math.sin(now * 0.05) * (Math.random() > 0.94 ? 0.2 : 1);
      const m = Math.min(W, H);
      gear(ctx, W * 0.04, H * 0.98, m * 0.36, 26, ga, u);
      gear(ctx, W * 0.04 + m * 0.5, H * 1.03, m * 0.165, 12, -ga * 2.17 + 0.1, u);
      gear(ctx, W * 0.98, H * 0.03, m * 0.31, 22, -ga * 1.1, u);
      gear(ctx, W * 0.98 - m * 0.45, H * -0.03, m * 0.155, 11, ga * 2.2 + 0.14, u);

      for (const tr of traces) {
        const p = Math.max(0, Math.min(1, (u - tr.at) / 0.26));
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(255,255,255,.06)";
        ctx.beginPath();
        tr.pts.forEach((q, j) => ctx[j ? "lineTo" : "moveTo"](q[0], q[1]));
        ctx.stroke();
        if (p <= 0) continue;
        ctx.strokeStyle = `rgba(255,206,140,${0.75 * flick})`;
        ctx.shadowColor = "#ffb347";
        ctx.shadowBlur = 14;
        ctx.setLineDash([tr.len * p, tr.len]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (p >= 1) {
          if (!tr.bulb) {
            tr.bulb = now;
            sound.tick(0.7 + tr.at);
          }
          const [bx, by] = tr.pts[tr.pts.length - 1];
          const pop = Math.exp(-(now - tr.bulb) / 220);
          ctx.fillStyle = "#fff1d6";
          ctx.beginPath();
          ctx.arc(bx, by, 4 + pop * 9, 0, 7);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      // pressure dial
      const N = 60, on = Math.floor(u * u * N + u * 4);
      for (let i = 0; i <= N; i++) {
        const a = Math.PI * 0.75 + (i / N) * Math.PI * 1.5;
        const hot = i <= on;
        ctx.strokeStyle = hot ? (i > N * 0.82 ? "#ff6a4d" : "#ffd9a0") : "rgba(255,255,255,.14)";
        ctx.lineWidth = hot ? 2.5 : 1.2;
        const r0 = R * (i % 5 ? 1.02 : 0.95);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * R * 1.14, cy + Math.sin(a) * R * 1.14);
        ctx.stroke();
      }
      if (on > ticks) {
        ticks = on;
        if (on % 3 === 0) sound.tick(0.4 + u);
      }
      const na = Math.PI * 0.75 + Math.min(1, u * u + u * 0.06 + Math.random() * 0.015 * u) * Math.PI * 1.5;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(na) * R * 0.16, cy - Math.sin(na) * R * 0.16);
      ctx.lineTo(cx + Math.cos(na) * R * 0.82, cy + Math.sin(na) * R * 0.82);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, 7);
      ctx.fill();
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 3);
      g.addColorStop(0, `rgba(255,190,110,${0.22 * u * u * flick})`);
      g.addColorStop(1, "rgba(255,190,110,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (u < 1 && !stopped()) requestAnimationFrame(frame);
      else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        done();
      }
    };
    requestAnimationFrame(frame);
  });
}
