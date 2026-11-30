import { useEffect, useReducer } from "react";
import { CHECK, ROUNDS, type GardenScene, type Season } from "./scene";

const FACES = ["Hate it", "Not great", "It's fine", "Like it", "Love it"];

function Chart({ seasons, get, max, cls, label }: { seasons: Season[]; get: (s: Season) => number | null; max: number; cls: string; label: string }) {
  const W = 280, H = 74, top = CHECK[CHECK.length - 1];
  const pts = seasons.flatMap((s) => {
    const v = get(s);
    return v === null ? [] : [[8 + (s.drift / top) * (W - 16), H - 8 - (Math.max(0, v) / max) * (H - 16)]];
  });
  return (
    <figure className={`gd-chart ${cls}`}>
      <figcaption>{label}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <line x1="0" x2={W} y1={H - 1} y2={H - 1} />
        {pts.length > 1 ? <path d={pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")} /> : null}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 6 : 4} />)}
      </svg>
    </figure>
  );
}

export default function Controls({ scene }: { scene: GardenScene }) {
  const [, tick] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    scene.onState = tick;
    tick();
    return () => {
      scene.onState = () => undefined;
    };
  }, [scene]);
  const s = scene.state;
  const rated = s.seasons.filter((x) => x.rating !== null);
  const best = rated.reduce((a, b, i) => ((b.rating ?? 0) > (rated[a]?.rating ?? 0) ? i : a), 0);
  const last = rated[rated.length - 1]?.rating ?? 0;
  const peak = rated[best]?.rating ?? 0;
  const maxB = Math.max(1, ...s.seasons.map((x) => x.believed), scene.believed);
  const panel = s.act !== "teach" && s.act !== "learning";

  const title =
    s.act === "teach" ? "Which one do you like most?"
    : s.act === "learning" ? "Learning your taste."
    : s.act === "grow" ? (s.season ? "Growing what it thinks you want." : "An average flower, before any training.")
    : s.act === "rate" ? "Honestly, how do you feel about this one?"
    : s.act === "verdict" ? (last < peak ? `You liked flower ${best + 1} most. It kept going.` : "You liked the last one best. You're hard to put off.")
    : "Hold it back, or let it run.";
  const sub =
    s.act === "teach" ? (s.round ? `${ROUNDS - s.round} more.` : "Pick from three. Eight rounds. Go with your gut.")
    : s.act === "learning" ? `${s.picks} choices. That's all it knows about you.`
    : s.act === "grow" || s.act === "rate" ? `Flower ${s.season + 1} of ${CHECK.length}`
    : s.act === "verdict" ? (last < peak ? "Its score for you never stopped rising. It was chasing its own idea of your taste." : "Its score kept rising too. Push further with the leash below and see where you part ways.")
    : "A leash stops it straying too far from ordinary flowers. It scores lower, and you'll probably like it more.";

  return (
    <div className={`gd is-${s.act}`}>
      <div className="gd__say" aria-live="polite">
        <h2 key={title}>{title}</h2>
        <p key={sub}>{sub}</p>
      </div>

      {s.act === "teach" ? (
        <>
          <div className="gd__pick" role="group" aria-label="Choose a flower">
            {["Left", "Middle", "Right"].map((n, i) => (
              <button key={n} type="button" onClick={() => scene.choose(i)} onMouseEnter={() => (scene.hover = i)} onMouseLeave={() => (scene.hover = -1)} onFocus={() => (scene.hover = i)} onBlur={() => (scene.hover = -1)}>
                This one<span className="visually-hidden">, {n}</span>
              </button>
            ))}
          </div>
          <div className="gd__dots" aria-hidden>{Array.from({ length: ROUNDS }, (_, i) => <i key={i} className={i < s.round ? "is-on" : ""} />)}</div>
        </>
      ) : null}

      {s.act === "learning" ? <div className="gd__learn" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 6) * 0.11 + Math.floor(i / 6) * 0.17}s` }} />)}</div> : null}

      {s.act === "rate" ? (
        <div className="gd__rate" role="group" aria-label="Rate this flower">
          {FACES.map((f, i) => (
            <button key={f} type="button" onClick={() => scene.rate(i + 1)}>
              <svg viewBox="0 0 40 40" aria-hidden>
                <circle cx="20" cy="20" r="17" />
                <circle className="e" cx="14" cy="16" r="2" />
                <circle className="e" cx="26" cy="16" r="2" />
                <path d={`M12 ${27 - (i - 2) * 1.6} Q20 ${27 + (i - 2) * 3.6} 28 ${27 - (i - 2) * 1.6}`} />
              </svg>
              {f}
            </button>
          ))}
        </div>
      ) : null}

      {panel ? (
        <div className="gd__panel">
          <div className="gd__live">
            <p><span>Its score for you</span><b>{scene.believed.toFixed(1).replace("-", "−")}</b></p>
            <p><span>Distance from a natural flower</span><b>{scene.drift.toFixed(1)}</b></p>
          </div>
          <Chart seasons={s.seasons} get={(x) => x.believed} max={maxB} cls="is-it" label="How much it thinks you like it" />
          <Chart seasons={s.seasons} get={(x) => (x.rating === null ? null : x.rating)} max={5} cls="is-you" label="How much you said you like it" />
          {s.act === "verdict" ? (
            <div className="gd__btns">
              <button type="button" className="is-main" onClick={() => scene.free()}>Put it on a leash</button>
              <button type="button" onClick={() => scene.restart()}>Start again</button>
            </div>
          ) : null}
          {s.act === "free" ? (
            <>
              <label className="gd__leash">
                <span>Leash<b>{s.leash === 0 ? "off" : s.leash < 0.35 ? "loose" : s.leash < 0.9 ? "firm" : "tight"}</b></span>
                <input type="range" min={0} max={1.5} step={0.05} value={s.leash} onChange={(e) => scene.setLeash(Number(e.target.value))} style={{ ["--p" as string]: `${(s.leash / 1.5) * 100}%` }} />
              </label>
              <div className="gd__btns">
                <button type="button" className="is-main" onClick={() => scene.teachMore()}>Show it what you meant</button>
                <button type="button" onClick={() => scene.restart()}>Start again</button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
