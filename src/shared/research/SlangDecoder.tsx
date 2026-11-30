import { useState } from "react";

// Shows why emotion in social media text is hard. Hand-written examples, not model output.
type Tok = { t: string; m?: string };
const POSTS: { name: string; toks: Tok[]; literal: string; context: string }[] = [
  {
    name: "Slang",
    toks: [
      { t: "ngl", m: "not gonna lie" },
      { t: "that lecture" },
      { t: "lowkey", m: "kind of" },
      { t: "slapped", m: "was really good" },
      { t: "😭", m: "overwhelmed, in a good way" },
    ],
    literal: "Sadness",
    context: "Joy",
  },
  {
    name: "Exaggeration",
    toks: [
      { t: "this bug" },
      { t: "got me dead", m: "made me laugh a lot" },
      { t: "💀", m: "that's hilarious" },
      { t: "im crying", m: "I can't stop laughing" },
    ],
    literal: "Grief",
    context: "Amusement",
  },
  {
    name: "Sarcasm",
    toks: [
      { t: "oh great,", m: "not great" },
      { t: "another deadline." },
      { t: "living the dream", m: "the opposite of it" },
      { t: "fr", m: "for real" },
    ],
    literal: "Joy",
    context: "Frustration",
  },
];

export default function SlangDecoder() {
  const [i, setI] = useState(0);
  const [ctx, setCtx] = useState(false);
  const [tip, setTip] = useState<Tok | null>(null);
  const p = POSTS[i];
  return (
    <div className="rs-decoder">
      <div className="rs-decoder__tabs" role="group" aria-label="Example post">
        {POSTS.map((x, n) => (
          <button
            key={x.name}
            type="button"
            aria-pressed={n === i}
            className={n === i ? "is-on" : ""}
            onClick={() => {
              setI(n);
              setCtx(false);
              setTip(null);
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="rs-post" key={i}>
        {p.toks.map((t) => (
          <span key={t.t}>
            {t.m ? (
              <button
                type="button"
                className={`rs-tok ${ctx ? "is-ctx" : ""}`}
                onMouseEnter={() => setTip(t)}
                onMouseLeave={() => setTip(null)}
                onFocus={() => setTip(t)}
                onBlur={() => setTip(null)}
                onClick={() => setTip(t)}
              >
                {t.t}
              </button>
            ) : (
              t.t
            )}{" "}
          </span>
        ))}
      </p>
      <p className="rs-gloss" aria-live="polite">
        {tip ? (
          <>
            <b>{tip.t}</b> {tip.m}
          </>
        ) : (
          <span className="is-hint">Hover or tap a marked word to see what it means here.</span>
        )}
      </p>
      <div className="rs-decoder__foot">
        <div className="rs-switch" role="group" aria-label="How to read the post">
          <span className="rs-switch__thumb" style={{ transform: ctx ? "translateX(100%)" : "none" }} aria-hidden />
          <button type="button" aria-pressed={!ctx} className={ctx ? "" : "is-on"} onClick={() => setCtx(false)}>
            Word by word
          </button>
          <button type="button" aria-pressed={ctx} className={ctx ? "is-on" : ""} onClick={() => setCtx(true)}>
            In context
          </button>
        </div>
        <p className="rs-verdict" aria-live="polite">
          <span>Reads as</span>
          <b key={`${i}${ctx}`} className={ctx ? "is-right" : ""}>
            {ctx ? p.context : p.literal}
          </b>
        </p>
      </div>
    </div>
  );
}
