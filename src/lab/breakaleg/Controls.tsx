import { useEffect, useReducer, useRef, useState } from "react";
import type { BreakALegScene } from "./scene";
import type { Sound } from "@/lab/theatre/sound";

const NAMES = ["left front", "left middle", "left back", "right front", "right middle", "right back"];
// top view, robot facing up
const PATHS = [
  "M44 38 L26 28 L14 12", "M40 60 L20 60 L4 66", "M44 82 L26 92 L14 110",
  "M76 38 L94 28 L106 12", "M80 60 L100 60 L116 66", "M76 82 L94 92 L106 110",
];
const STOPS = [[14, 17, 38], [34, 52, 130], [70, 112, 255], [120, 205, 255], [255, 244, 214]];
function heat(v: number) {
  const x = Math.max(0, Math.min(0.999, v)) * (STOPS.length - 1), i = Math.floor(x), f = x - i;
  return STOPS[i].map((c, k) => c + (STOPS[i + 1][k] - c) * f);
}

/** The map of gaits: 4096 cells, six nested dimensions, one per leg. Bright means fast. */
function MapView({ scene }: { scene: BreakALegScene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const S = 64, img = new ImageData(S, S);
    const off = document.createElement("canvas");
    off.width = off.height = S;
    const ox = off.getContext("2d")!;
    const top = Math.max(...scene.map.perf);
    const xy = Array.from(scene.map.cell, (c) => {
      const d = [1024, 256, 64, 16, 4, 1].map((p) => Math.floor(c / p) % 4);
      return [d[0] * 16 + d[2] * 4 + d[4], d[1] * 16 + d[3] * 4 + d[5]];
    });
    const shown = Float64Array.from(scene.map.perf);
    const t0 = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const src = scene.adapter ? scene.adapter.mean : scene.map.perf;
      const known = scene.map.n * Math.min(1, (now - t0) / 2600); // cells appear in the order they were discovered
      for (let i = 0; i < S * S; i++) img.data.set([15, 18, 28, 255], i * 4);
      for (let i = 0; i < scene.map.n; i++) {
        shown[i] += (src[i] - shown[i]) * 0.08;
        if (i > known) continue;
        const [r, g, b] = heat(Math.max(0.05, shown[i] / top));
        const o = (xy[i][1] * S + xy[i][0]) * 4;
        img.data[o] = r;
        img.data[o + 1] = g;
        img.data[o + 2] = b;
      }
      ox.putImageData(img, 0, 0);
      const W = (cv.width = cv.clientWidth * 2), k = W / S;
      cv.height = W;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, W, W);
      ctx.strokeStyle = "rgba(5,6,10,.9)";
      ctx.lineWidth = 3;
      for (let i = 1; i < 4; i++) {
        ctx.strokeRect(i * 16 * k, -9, 0, W + 18);
        ctx.strokeRect(-9, i * 16 * k, W + 18, 0);
      }
      const st = scene.status;
      st.trials.forEach((t) => {
        const [x, y] = xy[t.cell];
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 3;
        ctx.strokeRect(x * k - 4, y * k - 4, k + 8, k + 8);
      });
      if (st.current >= 0) {
        const [x, y] = xy[st.current];
        const p = 0.5 + 0.5 * Math.sin(now * 0.008);
        ctx.strokeStyle = st.stage === "found" ? "#5ee08a" : "#ffb14a";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc((x + 0.5) * k, (y + 0.5) * k, k * (1.6 + p * 0.7), 0, 7);
        ctx.stroke();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [scene]);
  return <canvas ref={ref} className="bl-map" role="img" aria-label="Map of thousands of ways to walk. Brighter cells are predicted to be faster." />;
}

export default function Controls({ scene, sound }: { scene: BreakALegScene; sound: Sound }) {
  const [, tick] = useReducer((x: number) => x + 1, 0);
  const [info, setInfo] = useState(false);
  useEffect(() => {
    scene.onStatus = tick;
    return () => {
      scene.onStatus = () => undefined;
    };
  }, [scene]);
  const s = scene.status;
  const f = (v: number) => v.toFixed(2);
  const max = Math.max(s.healthy, s.best, 0.4);
  const pct = Math.round((s.best / s.healthy) * 100);
  const line =
    s.stage === "walking" ? ["Pick a leg and break it.", "It's walking the classic way, three legs at a time."]
    : s.stage === "hurt" ? [`Its old walk just failed: ${f(s.healthy)} to ${f(s.hurt)} m/s.`, "All it can feel is that it's slower."]
    : s.stage === "trying" ? [`Attempt ${s.trials.length + (s.trials.some((t) => t.cell === s.current) ? 0 : 1)}`, "It picks the gait it expects to be best, tries it, and lowers its hopes for similar ones."]
    : s.stage === "found" ? [`Back to ${pct}% of its speed in ${s.trials.length} ${s.trials.length === 1 ? "try" : "tries"}.`, s.using === "new" ? "It still doesn't know which leg it lost." : "This is the walk it would have been stuck with."]
    : ["It couldn't find anything better.", "Too much is broken for the walks it knows."];
  return (
    <div className="bl">
      <div className="bl__say" aria-live="polite">
        <h2 key={line[0]}>{line[0]}</h2>
        <p key={line[1]}>{line[1]}</p>
        {s.stage === "found" ? (
          <div className="bl__cmp" role="group" aria-label="Compare walks">
            <button type="button" aria-pressed={s.using === "old"} onClick={() => scene.use("old")}>Old walk</button>
            <button type="button" aria-pressed={s.using === "new"} onClick={() => scene.use("new")}>New walk</button>
          </div>
        ) : null}
      </div>

      <div className="bl__panel">
        <div className="bl__top">
          <svg viewBox="0 0 120 122" className="bl__legs" role="group" aria-label="Break a leg">
            <path className="bl__body" d="M48 24 L72 24 L82 60 L72 98 L48 98 L38 60 Z" />
            <circle cx="55" cy="30" r="2.4" /><circle cx="65" cy="30" r="2.4" />
            {PATHS.map((d, i) => {
              const gone = s.broken.includes(i);
              const hit = () => {
                if (!gone) void scene.breakLeg(i);
              };
              return (
                <g
                  key={i}
                  role="button"
                  tabIndex={gone ? -1 : 0}
                  aria-disabled={gone}
                  aria-label={`${gone ? "Broken: " : "Break the "}${NAMES[i]} leg`}
                  className={gone ? "is-gone" : ""}
                  onClick={hit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      hit();
                    }
                  }}
                >
                  <path d={d} className="bl__hit" />
                  <path d={d} className="bl__leg" />
                </g>
              );
            })}
          </svg>
          <div className="bl__bars">
            <p><span>Healthy</span><i style={{ transform: `scaleX(${s.healthy / max})` }} /><b>{f(s.healthy)}</b></p>
            <p className="is-hurt"><span>Hurt</span><i style={{ transform: `scaleX(${s.broken.length ? s.hurt / max : 0})` }} /><b>{s.broken.length ? f(s.hurt) : ""}</b></p>
            <p className="is-new"><span>Adapted</span><i style={{ transform: `scaleX(${s.best / max})` }} /><b>{s.best ? f(s.best) : ""}</b></p>
            <small>metres per second</small>
          </div>
        </div>
        <MapView scene={scene} />
        <div className="bl__cap">
          <p>{scene.map.n.toLocaleString("en-US")} ways to walk, found before the injury. Bright is fast.</p>
          <button type="button" aria-expanded={info} onClick={() => setInfo(!info)}>{info ? "Close" : "How to read this"}</button>
        </div>
        {info ? (
          <p className="bl__info">
            Each square is one way of walking, placed by how much it uses each leg. When a try disappoints, that square and its neighbours dim, because similar walks will probably fail too.
          </p>
        ) : null}
        <div className="bl__btns">
          <button type="button" disabled={!s.broken.length} onClick={() => scene.repair()}>Repair it</button>
          <button type="button" disabled={s.broken.length >= 5} onClick={() => {
            sound.start();
            const left = [0, 1, 2, 3, 4, 5].filter((i) => !s.broken.includes(i));
            void scene.breakLeg(left[Math.floor(Math.random() * left.length)]);
          }}>Break a random leg</button>
        </div>
      </div>
    </div>
  );
}
