import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ACT, ESC, K, Learner, T, WAIT, agreement, belief, evaluate, greedy, idx, rng, sample, solve, type Action, type Costs } from "@/shared/research/decisionModel";
import { prefersReduced, useInView } from "@/shared/research/useInView";

const TOTAL = 600_000;
const PRESETS: { name: string; c: Costs }[] = [
  { name: "Moving a meeting", c: { wrong: 1, human: 0.9, ask: 0.08, clarity: 0.7 } },
  { name: "New mortgage lead", c: { wrong: 3, human: 0.6, ask: 0.04, clarity: 0.7 } },
  { name: "Legal intake", c: { wrong: 6, human: 0.7, ask: 0.03, clarity: 0.7 } },
];
const SLIDERS: { k: keyof Costs; label: string; min: number; max: number; step: number; fmt: (v: number) => string }[] = [
  { k: "wrong", label: "Cost of a wrong action", min: 0.5, max: 8, step: 0.5, fmt: (v) => v.toFixed(1) },
  { k: "human", label: "Cost of calling a person", min: 0.1, max: 2, step: 0.1, fmt: (v) => v.toFixed(1) },
  { k: "ask", label: "Cost of one more question", min: 0, max: 0.3, step: 0.01, fmt: (v) => v.toFixed(2) },
  { k: "clarity", label: "How reliable each answer is", min: 0.55, max: 0.95, step: 0.05, fmt: (v) => `${Math.round(v * 100)}%` },
];
const NAMES = ["act", "wait", "escalate"];
const CLS = ["is-act", "is-wait", "is-esc"];
const pct = (x: number) => `${Math.round(x * 100)}%`;
// Beliefs never reach certainty, so don't round up to 100%.
const sure = (k: number, c: Costs) => `${Math.min(99, Math.round(belief(k, c.clarity) * 100))}%`;
const num = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace("-", "−");

function Glyph({ a }: { a: Action }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      {a === ACT ? <path d="M3.5 8.5l3 3 6-7" /> : a === WAIT ? <path d="M6 4v8M10 4v8" /> : <path d="M8 12.5v-9M4.5 7L8 3.5 11.5 7" />}
    </svg>
  );
}

type Step = { s: number; a: Action; text: string; end?: "good" | "bad" };

export default function DecisionLab() {
  const [costs, setCosts] = useState<Costs>(PRESETS[1].c);
  const [boxRef, inView] = useInView<HTMLDivElement>(true, 0.2);
  const learner = useRef<Learner | null>(null);
  const curve = useRef<{ n: number; v: number }[]>([]);
  const [, tick] = useState(0);
  const [run, setRun] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [pin, setPin] = useState(idx(0, 0));
  const [path, setPath] = useState<Step[]>([]);
  const timer = useRef(0);
  const seed = useRef(22);
  const opt = useMemo(() => solve(costs), [costs]);

  // Train whenever the problem changes, once the section is on screen.
  useEffect(() => {
    if (!inView) return;
    const L = new Learner(costs, 100 + run);
    learner.current = L;
    curve.current = [];
    window.clearTimeout(timer.current);
    setPath([]);
    const push = () => curve.current.push({ n: L.episodes, v: evaluate(L.Q, costs) });
    if (prefersReduced()) {
      while (L.episodes < TOTAL) {
        L.run(2000);
        push();
      }
      tick((x) => x + 1);
      return;
    }
    let raf = 0;
    let frame = 0;
    let t0 = 0;
    const loop = (now: number) => {
      // Slow at first so you can watch it, faster later. Timed, so refresh rate doesn't matter.
      t0 ||= now;
      const goal = Math.min(TOTAL, 10 * Math.pow(TOTAL / 10, (now - t0) / 5000));
      L.run(Math.max(0, Math.min(30000, Math.ceil(goal) - L.episodes)));
      if (frame++ % 3 === 0 || L.episodes >= TOTAL) {
        push();
        tick((x) => x + 1);
      }
      if (L.episodes < TOTAL) raf = requestAnimationFrame(loop);
    };
    tick((x) => x + 1);
    const wait = window.setTimeout(() => (raf = requestAnimationFrame(loop)), 200);
    return () => {
      window.clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
  }, [costs, inView, run]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const L = learner.current;
  const done = !!L && L.episodes >= TOTAL;
  const last = curve.current[curve.current.length - 1];
  const playing = path.length > 0 && !path[path.length - 1].end;

  const play = useCallback(() => {
    const l = learner.current;
    if (!l) return;
    window.clearTimeout(timer.current);
    const r = rng((seed.current += 7919));
    const steps: Step[] = [];
    let s = 0;
    while (s >= 0) {
      const t = Math.floor(s / K), k = s % K, a = greedy(l.Q, s);
      const o = sample(t, k, a, costs, r);
      const b = sure(k, costs);
      const text =
        a === ACT
          ? o.right ? `${b} sure. It acts, and it's right.` : `${b} sure. It acts, and gets it wrong.`
          : a === ESC
            ? `${b} sure. It calls in a person.`
            : o.next < 0 ? `${b} sure. It asks again, and the caller hangs up.` : `${b} sure. It asks another question.`;
      steps.push({ s, a, text, end: o.next < 0 ? (o.right ? "good" : "bad") : undefined });
      s = o.next;
    }
    let i = 0;
    const show = () => {
      i++;
      setPath(steps.slice(0, i));
      setPin(steps[i - 1].s);
      if (i < steps.length) timer.current = window.setTimeout(show, 850);
    };
    setSel(null);
    show();
  }, [costs]);

  const shown = sel ?? pin;
  const st = Math.floor(shown / K), sk = shown % K;
  const q = L ? [0, 1, 2].map((a) => L.Q[shown * 3 + a]) : [0, 0, 0];
  const lo = Math.min(-1, ...q), hi = Math.max(1, ...q);
  const choice = L && L.seen(shown) ? greedy(L.Q, shown) : null;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: K, ArrowUp: -K }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = i + step;
    if (n < 0 || n >= T * K || (Math.abs(step) === 1 && Math.floor(n / K) !== Math.floor(i / K))) return;
    (e.currentTarget.parentElement?.querySelector(`[data-i="${n}"]`) as HTMLElement | null)?.focus();
  };

  return (
    <div className="rs-lab" ref={boxRef}>
      <div className="rs-lab__side">
        <p className="rs-lab__h">Pick a situation</p>
        <div className="rs-presets">
          {PRESETS.map((p) => {
            const on = (Object.keys(p.c) as (keyof Costs)[]).every((k) => p.c[k] === costs[k]);
            return (
              <button key={p.name} type="button" aria-pressed={on} className={on ? "is-on" : ""} onClick={() => setCosts(p.c)}>
                {p.name}
              </button>
            );
          })}
        </div>
        <p className="rs-lab__h">Or change the stakes</p>
        {SLIDERS.map((s) => (
          <label key={s.k} className="rs-slider">
            <span>
              {s.label}
              <b>{s.fmt(costs[s.k])}</b>
            </span>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={costs[s.k]}
              style={{ "--p": `${((costs[s.k] - s.min) / (s.max - s.min)) * 100}%` } as CSSProperties}
              onChange={(e) => setCosts({ ...costs, [s.k]: Number(e.target.value) })}
            />
          </label>
        ))}
        <div className="rs-lab__btns">
          <button type="button" className="rs-btn is-primary" disabled={!done || playing} onClick={play}>
            <svg viewBox="0 0 12 12" aria-hidden>
              <path d="M3 1.5v9l7-4.5z" fill="currentColor" />
            </svg>
            Play a call
          </button>
          <button type="button" className="rs-btn" onClick={() => setRun((r) => r + 1)}>
            Train again
          </button>
        </div>
      </div>

      <div className="rs-lab__main">
        <div className="rs-legend">
          {NAMES.map((n, i) => (
            <span key={n} className={CLS[i]}>
              <i>
                <Glyph a={i as Action} />
              </i>
              {n}
            </span>
          ))}
        </div>
        <div className="rs-gridwrap">
          <span className="rs-axis is-y">questions asked</span>
          <div className="rs-rows" aria-hidden>
            {Array.from({ length: T }, (_, t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="rs-grid" role="group" aria-label="Learned choice for every situation" onMouseLeave={() => setSel(null)}>
            {Array.from({ length: T * K }, (_, i) => {
              const t = Math.floor(i / K), k = i % K;
              const a = L && L.seen(i) ? greedy(L.Q, i) : null;
              let conf = 0;
              if (L && a !== null) {
                const v = [0, 1, 2].map((x) => L.Q[i * 3 + x]).sort((x, y) => y - x);
                conf = Math.min(1, (v[0] - v[1]) * 1.6);
              }
              const n = path.findIndex((p) => p.s === i);
              const cls = [
                "rs-cell",
                a === null ? "" : CLS[a],
                n >= 0 ? "is-path" : "",
                n >= 0 && n === path.length - 1 ? "is-now" : "",
                shown === i ? "is-sel" : "",
              ].join(" ");
              return (
                <button
                  key={i}
                  type="button"
                  data-i={i}
                  tabIndex={i === pin ? 0 : -1}
                  className={cls}
                  style={{ "--c": (0.66 + conf * 0.34).toFixed(2) } as CSSProperties}
                  aria-label={`${sure(k, costs)} sure after ${t} questions: ${a === null ? "not learned yet" : NAMES[a]}`}
                  onMouseEnter={() => setSel(i)}
                  onFocus={() => {
                    setPin(i);
                    setSel(null);
                  }}
                  onClick={() => setPin(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  {a === null ? null : <Glyph a={a} />}
                </button>
              );
            })}
          </div>
          <div className="rs-cols" aria-hidden>
            {Array.from({ length: K }, (_, k) => (
              <span key={k}>{sure(k, costs)}</span>
            ))}
          </div>
          <span className="rs-axis is-x">how sure the agent is</span>
        </div>
      </div>

      <div className="rs-lab__read">
        <div className="rs-read">
          <p className="rs-read__t">
            <b>{sure(sk, costs)} sure</b> after {st} {st === 1 ? "question" : "questions"}
          </p>
          {NAMES.map((n, a) => (
            <div key={n} className={`rs-q ${CLS[a]} ${choice === a ? "is-best" : ""}`}>
              <span>{n}</span>
              <div>
                <i style={{ transform: `scaleX(${Math.max(0.015, (q[a] - lo) / (hi - lo)).toFixed(3)})` }} />
              </div>
              <b>{num(q[a])}</b>
            </div>
          ))}
          <p className="rs-read__n">Expected reward for each choice, as learned so far.</p>
        </div>

        <div className="rs-log" aria-live="polite">
          {path.length ? (
            path.slice(-4).map((p) => (
              <p key={p.s} className={`${CLS[p.a]} ${p.end ? `is-${p.end}` : ""}`}>
                <i>
                  <Glyph a={p.a} />
                </i>
                {p.text}
              </p>
            ))
          ) : (
            <p className="is-hint">Play a call to watch it decide, one question at a time.</p>
          )}
        </div>

        <div className="rs-train">
          <p className="rs-train__t">
            Reward per call
            <span className={`rs-status ${done ? "is-done" : ""}`}>{done ? "Trained" : L ? "Learning" : "Ready"}</span>
          </p>
          <Curve pts={curve.current} best={opt.V[0]} />
          <dl className="rs-train__nums">
            <div>
              <dt>Calls practised</dt>
              <dd>{(L?.episodes ?? 0).toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt>Near-optimal choices</dt>
              <dd>{L ? pct(agreement(L.Q, opt.Q)) : "0%"}</dd>
            </div>
            <div>
              <dt>Reward, against best possible</dt>
              <dd>
                {num(last?.v ?? 0)} / {num(opt.V[0])}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

/* Reward per call against practice (log scale), with the exact optimum as a dashed line. */
function Curve({ pts, best }: { pts: { n: number; v: number }[]; best: number }) {
  const W = 320, H = 74;
  const floor = Math.min(best - 0.5, ...pts.map((p) => p.v));
  const x = (n: number) => ((Math.log10(Math.max(10, n)) - 1) / (Math.log10(TOTAL) - 1)) * W;
  const y = (v: number) => 10 + (1 - (v - floor) / (best - floor)) * (H - 16);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(p.n).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const l = pts[pts.length - 1];
  return (
    <svg className="rs-curve" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <line x1="0" x2={W} y1="10" y2="10" />
      {l ? <path className="is-area" d={`${d}L${x(l.n)},${H}L${x(pts[0].n)},${H}Z`} /> : null}
      {l ? <path d={d} /> : null}
    </svg>
  );
}
