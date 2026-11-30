import { useEffect, useRef } from "react";
import { prefersReduced } from "@/shared/research/useInView";

// Hero graphic. Every point in the triangle is a policy: how likely the agent is to act, wait or
// escalate. The pointer moves the agent; on its own it drifts, and sample paths run from
// uncertainty to a decision. Labels are real DOM text so they stay crisp.

export type Choice = "act" | "wait" | "escalate";
const ORDER: Choice[] = ["wait", "act", "escalate"]; // top, left, right
type V2 = { x: number; y: number };
type Path = { p: V2[]; target: number; life: number; done: number };

function hex(c: string) {
  const h = c.trim().replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
const rgba = (c: number[], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export default function PolicySimplex({ onChange }: { onChange: (c: Choice) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    const box = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = prefersReduced();
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true, phase = 0.8, last = performance.now();
    const t0 = last;
    let verts: V2[] = [];
    let dots: { x: number; y: number; w: number[]; c: number[] }[] = [];
    let cols: number[][] = [];
    let ink = [0, 0, 0];
    let paths: Path[] = [];
    let current: Choice | null = null;
    let wNow = [1 / 3, 1 / 3, 1 / 3];
    const pos: V2 = { x: 0, y: 0 };
    let pointer: V2 | null = null;

    const mix = (w: number[]) => {
      // sharpen so each corner reads as its own colour
      const s = w.map((x) => Math.pow(x, 2));
      const sum = s[0] + s[1] + s[2] || 1;
      return [0, 1, 2].map((i) => (s[0] * cols[0][i] + s[1] * cols[1][i] + s[2] * cols[2][i]) / sum);
    };
    const colors = () => {
      const s = getComputedStyle(box);
      cols = ["--rs-wait", "--rs-act", "--rs-esc"].map((v) => hex(s.getPropertyValue(v)));
      ink = hex(s.getPropertyValue("--rs-ink"));
      dots.forEach((d) => (d.c = mix(d.w)));
    };
    const bary = (p: V2) => {
      const [a, b, c] = verts;
      const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
      const u = ((b.y - c.y) * (p.x - c.x) + (c.x - b.x) * (p.y - c.y)) / d;
      const v = ((c.y - a.y) * (p.x - c.x) + (a.x - c.x) * (p.y - c.y)) / d;
      return [u, v, 1 - u - v];
    };
    const at = (w: number[]): V2 => ({
      x: w[0] * verts[0].x + w[1] * verts[1].x + w[2] * verts[2].x,
      y: w[0] * verts[0].y + w[1] * verts[1].y + w[2] * verts[2].y,
    });
    const clampW = (w: number[]) => {
      const m = w.map((x) => Math.max(0.02, x));
      const s = m[0] + m[1] + m[2];
      return m.map((x) => x / s);
    };

    const layout = () => {
      W = box.clientWidth;
      H = box.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const padX = 46, padT = 58, padB = 64;
      const side = Math.max(60, Math.min(W - padX * 2, ((H - padT - padB) * 2) / Math.sqrt(3)));
      const h = (side * Math.sqrt(3)) / 2;
      const cx = W / 2, top = padT + (H - padT - padB - h) / 2;
      verts = [
        { x: cx, y: top },
        { x: cx - side / 2, y: top + h },
        { x: cx + side / 2, y: top + h },
      ];
      box.style.setProperty("--tx", `${cx}px`);
      box.style.setProperty("--ty", `${top}px`);
      box.style.setProperty("--by", `${top + h}px`);
      box.style.setProperty("--lx", `${cx - side / 2}px`);
      box.style.setProperty("--rx", `${W - cx - side / 2}px`);
      const n = side > 420 ? 26 : 19;
      dots = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= n - i; j++) {
          const w = [i / n, j / n, (n - i - j) / n];
          dots.push({ ...at(w), w, c: [0, 0, 0] });
        }
      colors();
      Object.assign(pos, at(wNow));
      paths = [];
    };

    const spawn = () => paths.push({ p: [at([1 / 3, 1 / 3, 1 / 3])], target: Math.floor(Math.random() * 3), life: 0, done: 0 });

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const time = (now - t0) / 1000;
      if (!reduce) {
        let goal: V2;
        if (pointer) goal = at(clampW(bary(pointer)));
        else {
          phase += dt * 0.55;
          goal = at(clampW([0, 2.094, -2.094].map((o) => 1 / 3 + 0.36 * Math.cos(phase - o))));
        }
        const f = 1 - Math.exp(-dt * (pointer ? 9 : 3));
        pos.x += (goal.x - pos.x) * f;
        pos.y += (goal.y - pos.y) * f;
      }
      const w = (wNow = clampW(bary(pos)));
      const best = w.indexOf(Math.max(...w));
      if (ORDER[best] !== current && (current === null || w[best] - w[ORDER.indexOf(current)] > 0.06)) {
        current = ORDER[best];
        cb.current(current);
      }
      labels.current.forEach((el, i) => {
        if (el) el.textContent = `${Math.round(w[i] * 100)}%`;
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // soft glow under the agent
      const pc = mix(w);
      const R = Math.max(W, H) * 0.34;
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, R);
      g.addColorStop(0, rgba(pc, 0.2));
      g.addColorStop(1, rgba(pc, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // lattice of policies
      for (const d of dots) {
        const dx = d.x - pos.x, dy = d.y - pos.y;
        const dist = Math.hypot(dx, dy);
        const near = Math.exp(-(dist * dist) / 9000);
        const ripple = 0.5 + 0.5 * Math.sin(dist * 0.045 - time * 2.4);
        const push = dist > 0.1 ? (near * 7) / dist : 0;
        ctx.beginPath();
        ctx.arc(d.x + dx * push, d.y + dy * push, 1.75 + near * 3.2 + ripple * 0.75, 0, 6.283);
        ctx.fillStyle = rgba(d.c, 0.5 + ripple * 0.28 + near * 0.22);
        ctx.fill();
      }

      // sample paths from uncertainty to a decision
      if (!reduce) {
        if (paths.length < 5 && Math.random() < dt * 1.6) spawn();
        paths = paths.filter((p) => p.life < 1);
        for (const p of paths) {
          const head = p.p[p.p.length - 1];
          const v = verts[p.target];
          const dx = v.x - head.x, dy = v.y - head.y, dd = Math.hypot(dx, dy);
          if (dd > 14) {
            const sp = 95 * dt;
            const n = (Math.random() - 0.5) * 3.4;
            const ux = dx / dd, uy = dy / dd;
            p.p.push(at(clampW(bary({ x: head.x + (ux - uy * n) * sp, y: head.y + (uy + ux * n) * sp }))));
            if (p.p.length > 160) p.p.shift();
          } else {
            p.done += dt;
            p.life = p.done / 0.9;
          }
          const c = cols[p.target];
          ctx.lineWidth = 1.5;
          ctx.lineJoin = "round";
          ctx.beginPath();
          p.p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
          ctx.strokeStyle = rgba(c, 0.55 * (1 - p.life));
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(head.x, head.y, 3, 0, 6.283);
          ctx.fillStyle = rgba(c, 1 - p.life);
          ctx.fill();
          if (p.done > 0) {
            ctx.beginPath();
            ctx.arc(v.x, v.y, 10 + p.life * 26, 0, 6.283);
            ctx.strokeStyle = rgba(c, 0.6 * (1 - p.life));
            ctx.stroke();
          }
        }
      }

      // agent: weighted lines to each choice
      verts.forEach((v, i) => {
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(v.x, v.y);
        ctx.lineWidth = 0.8 + w[i] * 4;
        ctx.strokeStyle = rgba(cols[i], 0.15 + w[i] * 0.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(v.x, v.y, 5 + w[i] * 7, 0, 6.283);
        ctx.fillStyle = rgba(cols[i], 1);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 15 + Math.sin(time * 3) * 2, 0, 6.283);
      ctx.strokeStyle = rgba(ink, 0.28);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 8.5, 0, 6.283);
      ctx.fillStyle = rgba(ink, 1);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 3.6, 0, 6.283);
      ctx.fillStyle = rgba(pc, 1);
      ctx.fill();
    };

    const loop = (now: number) => {
      draw(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (raf || !visible || reduce) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    if (reduce) wNow = [0.2, 0.62, 0.18];
    layout();
    if (reduce) draw(performance.now());
    else start();

    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (reduce) {
        Object.assign(pos, at(clampW(bary(pointer))));
        draw(performance.now());
      }
    };
    const leave = () => {
      // resume the drift from wherever the pointer left it
      phase = Math.atan2((wNow[1] - wNow[2]) / Math.sqrt(3), wNow[0] - 1 / 3);
      pointer = null;
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerdown", move);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointercancel", leave);
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === W && box.clientHeight === H) return;
      layout();
      draw(performance.now());
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(box);
    const mo = new MutationObserver(() => {
      colors();
      if (reduce) draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointercancel", leave);
    };
  }, []);

  return (
    <div className="rs-simplex" ref={wrap} aria-hidden>
      <canvas ref={canvas} />
      {ORDER.map((c, i) => (
        <span key={c} className={`rs-simplex__label at-${c}`}>
          <b>{c}</b>
          <span
            ref={(el) => {
              labels.current[i] = el;
            }}
          >
            33%
          </span>
        </span>
      ))}
    </div>
  );
}
