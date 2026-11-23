// Custom, brand-specific graphics (pure SVG — no stock imagery).
// They inherit colors from CSS variables so they work in light & dark mode.

type NodeDef = { x: number; y: number; label: string; sub: string };

const FLOW_NODES: NodeDef[] = [
  { x: 40, y: 60, label: "Form submitted", sub: "GHL webhook" },
  { x: 40, y: 190, label: "Lead in CRM", sub: "HubSpot · GHL" },
  { x: 250, y: 125, label: "AI agent", sub: "Retell · GPT · Claude" },
  { x: 460, y: 60, label: "Call + qualify", sub: "11 languages" },
  { x: 460, y: 190, label: "Book meeting", sub: "Calendar API" },
];

const EDGES: [number, number][] = [
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
];

/** Animated node graph — "how an automation flows". */
export function WorkflowGraphic({ className = "" }: { className?: string }) {
  const w = 150;
  const h = 56;
  return (
    <svg
      className={`aa-flow ${className}`}
      viewBox="0 0 650 280"
      role="img"
      aria-label="Diagram: a form submission and CRM lead feed an AI agent, which calls the lead and books a meeting"
    >
      <defs>
        <pattern id="aa-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.2" className="aa-flow__dot" />
        </pattern>
      </defs>
      <rect width="650" height="280" fill="url(#aa-dots)" />
      {EDGES.map(([a, b], i) => {
        const A = FLOW_NODES[a];
        const B = FLOW_NODES[b];
        const x1 = A.x + w;
        const y1 = A.y + h / 2;
        const x2 = B.x;
        const y2 = B.y + h / 2;
        const mx = (x1 + x2) / 2;
        const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        return (
          <g key={i}>
            <path d={d} className="aa-flow__edge" />
            <path d={d} className="aa-flow__pulse" style={{ animationDelay: `${i * 0.45}s` }} />
          </g>
        );
      })}
      {FLOW_NODES.map((n, i) => (
        <g key={i} transform={`translate(${n.x},${n.y})`} className={i === 2 ? "aa-flow__node is-core" : "aa-flow__node"}>
          <rect width={w} height={h} rx="14" />
          <circle cx="20" cy={h / 2} r="6" className="aa-flow__led" style={{ animationDelay: `${i * 0.3}s` }} />
          <text x="36" y="24" className="aa-flow__label">
            {n.label}
          </text>
          <text x="36" y="42" className="aa-flow__sub">
            {n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Animated voice waveform — for voice-agent themed slots. */
export function VoiceWave({ bars = 36, className = "" }: { bars?: number; className?: string }) {
  return (
    <div className={`aa-wave ${className}`} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          style={{
            animationDelay: `${(i % 9) * 0.11}s`,
            height: `${20 + Math.round(60 * Math.abs(Math.sin(i * 0.7)))}%`,
          }}
        />
      ))}
    </div>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Deterministic generated cover art for blog posts (unique per title). */
export function PostCover({ title, category, className = "" }: { title: string; category: string; className?: string }) {
  const h = hash(title);
  const hue = 200 + (h % 60); // blues → violets, on brand
  const nodes = Array.from({ length: 7 }, (_, i) => ({
    x: 40 + ((h >> (i * 3)) % 520),
    y: 40 + ((h >> (i * 2 + 5)) % 260),
  }));
  return (
    <svg className={`aa-cover ${className}`} viewBox="0 0 600 380" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g${h}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 70% 14%)`} />
          <stop offset="1" stopColor={`hsl(${hue + 30} 60% 6%)`} />
        </linearGradient>
        <radialGradient id={`r${h}`} cx="0.8" cy="0.15" r="0.7">
          <stop offset="0" stopColor={`hsl(${hue} 95% 60%)`} stopOpacity="0.55" />
          <stop offset="1" stopColor={`hsl(${hue} 95% 60%)`} stopOpacity="0" />
        </radialGradient>
        <pattern id={`p${h}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="white" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width="600" height="380" fill={`url(#g${h})`} />
      <rect width="600" height="380" fill={`url(#p${h})`} />
      <rect width="600" height="380" fill={`url(#r${h})`} />
      {nodes.slice(1).map((n, i) => (
        <line key={i} x1={nodes[i].x} y1={nodes[i].y} x2={n.x} y2={n.y} stroke="white" strokeOpacity="0.18" />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 7 : 4} fill={i === 0 ? `hsl(${hue} 95% 70%)` : "white"} fillOpacity={i === 0 ? 1 : 0.5} />
      ))}
      <text x="32" y="340" fill="white" fillOpacity="0.85" fontSize="16" fontWeight="600" letterSpacing="2">
        {category.toUpperCase()}
      </text>
    </svg>
  );
}

/** "AA" monogram used as logo / favicon. */
export function Monogram({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="aa-mono">
      <rect width="32" height="32" rx="9" className="aa-mono__bg" />
      <path d="M7 23 L12 9 L17 23 M8.8 18h6.4" className="aa-mono__fg" />
      <path d="M15 23 L20 9 L25 23 M16.8 18h6.4" className="aa-mono__fg aa-mono__accent" />
    </svg>
  );
}
