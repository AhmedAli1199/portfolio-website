import { useEffect, useState, type CSSProperties } from "react";
import { prefersReduced, useInView } from "@/shared/research/useInView";

/* Natural language processing: attention arcs over a sentence (illustrative weights). */
const WORDS = ["I", "need", "to", "move", "my", "slot"];
const ATT = [
  [0, 0.5, 0.1, 0.3, 0.6, 0.2],
  [0.8, 0, 0.3, 0.9, 0.1, 0.4],
  [0.1, 0.5, 0, 0.8, 0.1, 0.2],
  [0.4, 0.6, 0.4, 0, 0.3, 1],
  [0.9, 0.1, 0.1, 0.3, 0, 0.9],
  [0.2, 0.4, 0.2, 1, 0.8, 0],
];
const WX = [28, 88, 146, 206, 268, 326];

export function AttentionGraphic() {
  const [ref, inView] = useInView<HTMLDivElement>(false);
  const [a, setA] = useState(3);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (!inView || hold || prefersReduced()) return;
    const id = setInterval(() => setA((x) => (x + 1) % WORDS.length), 1700);
    return () => clearInterval(id);
  }, [inView, hold]);
  return (
    <div ref={ref} className="rs-viz" onMouseLeave={() => setHold(false)}>
      <svg viewBox="0 0 360 210" aria-hidden>
        {WX.map((x, i) =>
          i === a ? null : (
            <path
              key={i}
              className="rs-arc"
              d={`M${WX[a]},152 Q${(WX[a] + x) / 2},${152 - Math.abs(WX[a] - x) * 0.85 - 10} ${x},152`}
              style={{ strokeWidth: 1 + ATT[a][i] * 4, opacity: 0.15 + ATT[a][i] * 0.85 }}
            />
          ),
        )}
      </svg>
      <div className="rs-words">
        {WORDS.map((w, i) => (
          <button
            key={w}
            type="button"
            className={i === a ? "is-on" : ""}
            style={{ left: `${(WX[i] / 360) * 100}%`, "--w": i === a ? 1 : ATT[a][i] } as CSSProperties}
            onMouseEnter={() => {
              setHold(true);
              setA(i);
            }}
            onFocus={() => {
              setHold(true);
              setA(i);
            }}
            onBlur={() => setHold(false)}
            onClick={() => setA(i)}
          >
            {w}
          </button>
        ))}
      </div>
    </div>
  );
}

/* Reinforcement learning: the agent and environment loop, with reward going up as it learns. */
const REWARDS = [0.16, 0.3, 0.22, 0.42, 0.36, 0.55, 0.5, 0.68, 0.64, 0.8, 0.78, 0.9];

export function LoopGraphic() {
  const [ref, inView] = useInView<HTMLButtonElement>(false);
  const [n, setN] = useState(5);
  const [hold, setHold] = useState(0);
  const next = () => setN((x) => (x >= REWARDS.length ? 1 : x + 1));
  useEffect(() => {
    if (!inView || prefersReduced()) return;
    const id = setInterval(next, 1400);
    return () => clearInterval(id);
  }, [inView, hold]);
  return (
    <button
      ref={ref}
      type="button"
      className="rs-viz rs-viz--btn"
      aria-label="Run one learning step"
      onClick={() => {
        next();
        setHold((h) => h + 1);
      }}
    >
      <svg viewBox="0 0 360 210" aria-hidden>
        <path className="rs-wire" d="M118,50 C160,14 200,14 242,50" />
        <path className="rs-wire" d="M242,92 C200,128 160,128 118,92" />
        <path key={`a${n}`} className="rs-spark" d="M118,50 C160,14 200,14 242,50" />
        <path key={`r${n}`} className="rs-spark is-rew" d="M242,92 C200,128 160,128 118,92" />
        <g className="rs-node is-agent">
          <rect x="24" y="48" width="104" height="46" rx="14" />
          <text x="76" y="76">agent</text>
        </g>
        <g className="rs-node">
          <rect x="232" y="48" width="104" height="46" rx="14" />
          <text x="284" y="76">world</text>
        </g>
        <text className="rs-wirelabel" x="180" y="15">action</text>
        <text className="rs-wirelabel" x="180" y="138">reward</text>
        {REWARDS.map((r, i) => (
          <rect
            key={i}
            className={`rs-bar ${i < n ? "is-on" : ""} ${i === n - 1 ? "is-last" : ""}`}
            x={28 + i * 25.6}
            y={206 - 54 * r}
            width="18"
            height={54 * r}
            rx="4"
          />
        ))}
      </svg>
    </button>
  );
}

/* Sequential decisions: one path through a tree of choices. */
const PATHS = [
  [0, 1, 2, 5],
  [0, 0, 1, 2],
  [0, 1, 3, 6],
  [0, 0, 0, 1],
  [0, 1, 2, 4],
  [0, 0, 1, 3],
];
const PX = [34, 130, 226, 322];
const PY = (d: number, i: number) => 105 + (i - (2 ** d - 1) / 2) * [0, 98, 50, 25][d];
const edge = (d: number, p: number, i: number) => {
  const x0 = PX[d - 1], y0 = PY(d - 1, p), x1 = PX[d], y1 = PY(d, i), m = (x0 + x1) / 2;
  return `M${x0},${y0} C${m},${y0} ${m},${y1} ${x1},${y1}`;
};

export function TreeGraphic() {
  const [ref, inView] = useInView<HTMLButtonElement>(false);
  const [n, setN] = useState(0);
  const [hold, setHold] = useState(0);
  const next = () => setN((x) => (x + 1) % PATHS.length);
  useEffect(() => {
    if (!inView || prefersReduced()) return;
    const id = setInterval(next, 2400);
    return () => clearInterval(id);
  }, [inView, hold]);
  const path = PATHS[n];
  return (
    <button
      ref={ref}
      type="button"
      className="rs-viz rs-viz--btn"
      aria-label="Show another path"
      onClick={() => {
        next();
        setHold((h) => h + 1);
      }}
    >
      <svg viewBox="0 0 360 210" aria-hidden>
        {[1, 2, 3].map((d) =>
          Array.from({ length: 2 ** d }, (_, i) => <path key={`${d}-${i}`} className="rs-wire" d={edge(d, i >> 1, i)} />),
        )}
        {[1, 2, 3].map((d) => (
          <path
            key={`${n}-${d}`}
            className="rs-branch"
            pathLength={1}
            style={{ animationDelay: `${(d - 1) * 0.28}s` }}
            d={edge(d, path[d - 1], path[d])}
          />
        ))}
        {[0, 1, 2, 3].map((d) =>
          Array.from({ length: 2 ** d }, (_, i) => (
            <circle
              key={`${d}-${i}`}
              className={`rs-treedot ${path[d] === i ? "is-on" : ""}`}
              style={{ transitionDelay: path[d] === i ? `${d * 0.28}s` : "0s" }}
              cx={PX[d]}
              cy={PY(d, i)}
              r={path[d] === i ? 8 : 5}
            />
          )),
        )}
      </svg>
    </button>
  );
}
