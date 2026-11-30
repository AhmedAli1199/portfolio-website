import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Sound } from "./sound";
import { powerUp } from "./powerup";

// The house lights go out, the machinery wakes up, a scene explains the problem in a few lines,
// then the visitor takes over. A show provides a scene; the theatre handles everything around it.

export type Director = {
  sound: Sound;
  reduced: boolean;
  readonly skipped: boolean;
  wait: (ms: number) => Promise<void>;
  /** Show a line of text. Resolves after `hold`; the line stays until the next one or clear(). */
  say: (text: string, o?: { hold?: number; small?: boolean; low?: boolean }) => Promise<void>;
  clear: (ms?: number) => Promise<void>;
  blackout: (on: boolean) => void;
};

export interface Scene {
  intro(d: Director): Promise<void>;
  /** Put the scene in its final state, ready for the visitor. Called after the intro or a skip. */
  ready(): void;
  dispose(): void;
}

export type Show<S extends Scene> = {
  title: string;
  kicker: string;
  load: (stage: HTMLElement, sound: Sound) => Promise<S>;
  Controls: ComponentType<{ scene: S; sound: Sound }>;
};

type Phase = "lights" | "power" | "intro" | "demo";

async function lockScroll(on: boolean) {
  document.documentElement.classList.toggle("th-lock", on);
  const { default: ScrollSmoother } = await import("gsap/ScrollSmoother");
  ScrollSmoother.get()?.paused(on);
}

function Stage<S extends Scene>({ show, skip, onExit }: { show: Show<S>; skip: boolean; onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>("lights");
  const [line, setLine] = useState<{ id: number; text: string; small?: boolean; low?: boolean; out?: boolean } | null>(null);
  const [black, setBlack] = useState(true);
  const [muted, setMuted] = useState(false);
  const [scene, setScene] = useState<S | null>(null);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const machine = useRef<HTMLCanvasElement>(null);
  const sound = useRef<Sound>(null as unknown as Sound);
  if (!sound.current) sound.current = new Sound();
  const ctl = useRef({ skipped: skip, dead: false, wake: new Set<() => void>() });

  const doSkip = useCallback(() => {
    ctl.current.skipped = true;
    ctl.current.wake.forEach((f) => f());
    ctl.current.wake.clear();
  }, []);

  useEffect(() => {
    // A fresh controller per run, so a cancelled run can never come back to life.
    const c = (ctl.current = { skipped: skip, dead: false, wake: new Set<() => void>() });
    const s = sound.current;
    s.start();
    void lockScroll(true);
    root.current?.focus();
    let loading: Promise<S> | null = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) c.skipped = true;

    const wait = (ms: number) =>
      new Promise<void>((r) => {
        if (c.skipped || c.dead) return r();
        const end = () => {
          clearTimeout(id);
          c.wake.delete(end);
          r();
        };
        const id = setTimeout(end, ms);
        c.wake.add(end);
      });
    let n = 0;
    const d: Director = {
      sound: s,
      reduced,
      get skipped() {
        return c.skipped || c.dead;
      },
      wait,
      say: async (text, o = {}) => {
        if (c.skipped || c.dead) return;
        setLine({ id: ++n, text, small: o.small, low: o.low });
        await wait(o.hold ?? 900 + text.length * 48);
      },
      clear: async (ms = 500) => {
        setLine((l) => (l ? { ...l, out: true } : l));
        await wait(ms);
        setLine(null);
      },
      blackout: setBlack,
    };

    void (async () => {
      try {
        loading = show.load(stage.current!, s);
        loading.catch(() => undefined);
        if (!c.skipped) {
          for (let i = 0; i < 4; i++) {
            s.clunk(1 - i * 0.1);
            await wait(260);
          }
          await wait(800);
          if (c.dead) return;
          setPhase("power");
          await wait(60);
          if (machine.current && !c.skipped) await powerUp(machine.current, s, () => c.skipped || c.dead);
          s.impact();
          s.bed("hum", 0.05, 1);
        }
        const made = await loading;
        if (c.dead) return;
        setScene(made);
        setPhase("intro");
        if (!c.skipped) {
          await wait(500);
          await made.intro(d);
        }
        if (c.dead) return;
        setLine(null);
        setBlack(false);
        s.bed("hum", 0.025, 2);
        made.ready();
        setPhase("demo");
      } catch (e) {
        console.error(e);
        if (!c.dead) setFailed(true);
      }
    })();

    return () => {
      c.dead = true;
      c.wake.forEach((f) => f());
      c.wake.clear();
      // Also covers leaving before the scene has finished loading.
      loading?.then((x) => x.dispose(), () => undefined);
      s.stop();
      void lockScroll(false);
    };
  }, [show, skip]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onExit();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [onExit]);

  const C = show.Controls;
  return (
    <div className={`th is-${phase}`} ref={root} role="dialog" aria-modal="true" aria-label={show.title} tabIndex={-1}>
      <div className="th__bands" aria-hidden>
        <i /><i /><i /><i />
      </div>
      <div className="th__stage" ref={stage} />
      <canvas className="th__machine" ref={machine} aria-hidden />
      <div className={`th__black ${black ? "is-on" : ""}`} aria-hidden />
      {line ? (
        <p key={line.id} className={`th__line ${line.small ? "is-small" : ""} ${line.low ? "is-low" : ""} ${line.out ? "is-out" : ""}`} aria-live="polite">
          {line.text.split(" ").map((w, i) => (
            <span key={i} style={{ animationDelay: `${i * 70}ms` }}>{w}&nbsp;</span>
          ))}
        </p>
      ) : null}
      {phase === "demo" && scene ? <C scene={scene} sound={sound.current} /> : null}
      {failed ? <p className="th__line is-small">This demo needs WebGL, and your browser couldn&apos;t start it.</p> : null}
      <div className="th__bar">
        {phase !== "demo" && !failed ? <button type="button" onClick={doSkip}>Skip intro</button> : null}
        <button
          type="button"
          aria-pressed={muted}
          onClick={() => {
            sound.current.mute(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
        <button type="button" onClick={onExit}>Leave</button>
      </div>
    </div>
  );
}

/** The big switch on a demo's page, and the theatre it opens. */
export default function Theatre<S extends Scene>({ show }: { show: Show<S> }) {
  const [open, setOpen] = useState<null | "full" | "skip">(null);
  const [thrown, setThrown] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const exit = useCallback(() => {
    setOpen(null);
    setThrown(false);
    setTimeout(() => btn.current?.focus({ preventScroll: true }), 50);
  }, []);
  const go = () => {
    if (thrown) return;
    setThrown(true);
    setTimeout(() => setOpen("full"), 330);
  };
  return (
    <div className="th-entry">
      <button ref={btn} type="button" className={`th-switch ${thrown ? "is-on" : ""}`} onClick={go} aria-label="Start the show">
        <span className="th-switch__plate"><i /></span>
        <span className="th-switch__txt">
          <b>Start the show</b>
          <small>Best with sound</small>
        </span>
      </button>
      <button type="button" className="th-skip" onClick={() => setOpen("skip")}>
        Go straight to the demo
      </button>
      {open ? createPortal(<Stage show={show} skip={open === "skip"} onExit={exit} />, document.body) : null}
    </div>
  );
}
