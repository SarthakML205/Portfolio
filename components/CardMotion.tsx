import type { ReactNode } from "react"

const LINE = "var(--well-stroke)"
const CARD = "var(--card)"
const ACCENT = "var(--shape)"
const MUTED = "var(--muted)"
const INK = "var(--ink)"

function Frame({ loop, children }: { loop: number; children: ReactNode }) {
  return (
    <div className="cm" data-motion="" data-loop={loop}>
      <svg viewBox="0 0 320 150" aria-hidden="true">
        {children}
      </svg>
    </div>
  )
}

function Label({ x, y, children, fill = MUTED, size = 8.5, anchor }: { x: number; y: number; children: ReactNode; fill?: string; size?: number; anchor?: "middle" | "end" }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor}>
      {children}
    </text>
  )
}

function Router() {
  const rows = [
    { y: 10, label: "status API" },
    { y: 30, label: "status API" },
    { y: 50, label: "status API" },
    { y: 74, label: "DB query" },
    { y: 94, label: "DB query" },
    { y: 118, label: "+3 more tools" },
  ]
  return (
    <Frame loop={6500}>
      <Label x={10} y={16}>citizen asks</Label>
      <rect x="8" y="24" width="106" height="46" rx="8" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      <text x="17" y="43" fill={INK} fontSize="12" className="cm-deva">माझा अर्ज</text>
      <text x="17" y="60" fill={INK} fontSize="12" className="cm-deva">कुठे आहे?</text>
      <Label x={10} y={84}>Marathi · English</Label>
      <g data-win="0.76,0.99">
        <rect x="8" y="96" width="106" height="34" rx="8" fill={ACCENT} fillOpacity="0.12" stroke={ACCENT} />
        <Label x={17} y={117} fill={INK} size={9.5}>answer + status</Label>
      </g>

      {rows.map((row) => (
        <line key={row.y} x1="166" y1="70" x2="200" y2={row.y + 8} stroke={LINE} strokeOpacity="0.28" />
      ))}
      <path d="M166 70 L200 38" stroke={ACCENT} strokeWidth="1.6" fill="none" data-draw="0.22,0.31" data-win="0.22,0.52" />
      <path d="M166 70 L200 82" stroke={ACCENT} strokeWidth="1.6" fill="none" data-draw="0.46,0.55" data-win="0.46,0.74" />
      {rows.map((row, index) => (
        <g key={`${row.y}-row`}>
          <rect x="200" y={row.y} width="112" height="16" rx="4" fill={CARD} stroke={LINE} strokeOpacity="0.45" />
          {index === 1 ? (
            <rect x="200" y={row.y} width="112" height="16" rx="4" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} data-win="0.3,0.52" />
          ) : null}
          {index === 3 ? (
            <rect x="200" y={row.y} width="112" height="16" rx="4" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} data-win="0.54,0.74" />
          ) : null}
          <Label x={208} y={row.y + 11.5} fill={index === 5 ? MUTED : INK} size={9}>
            {row.label}
          </Label>
        </g>
      ))}

      <circle cx="150" cy="70" r="16" fill={CARD} stroke={LINE} strokeOpacity="0.6" />
      <circle cx="150" cy="70" r="19" fill="none" stroke={ACCENT} strokeOpacity="0.8" opacity="0" data-win="0.18,0.74" />
      <Label x={150} y={73} fill={INK} size={8.5} anchor="middle">agent</Label>
      <Label x={150} y={102} anchor="middle">8 tools</Label>

      <circle cx="0" cy="0" r="3.2" fill={ACCENT} opacity="0" data-win="0.02,0.19" data-path="0.03:114,47 0.17:134,70" />
      <circle cx="0" cy="0" r="3.2" fill={ACCENT} opacity="0" data-win="0.72,0.86" data-path="0.73:134,74 0.84:114,108" />
    </Frame>
  )
}

function GpuStack() {
  const gpus = [118, 166, 214, 262]
  const levels = [0.72, 0.58, 0.8, 0.64]
  return (
    <Frame loop={5200}>
      <Label x={10} y={18}>requests</Label>
      <Label x={118} y={18} fill={INK} size={9}>4× A100 80GB</Label>
      {gpus.map((x, index) => (
        <g key={x}>
          <rect x={x} y="30" width="40" height="84" rx="6" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
          <rect x={x + 7} y="38" width="26" height="68" rx="3" fill={LINE} opacity="0.12" />
          <rect
            x={x + 7}
            y={38 + 68 * (1 - levels[index])}
            width="26"
            height={68 * levels[index]}
            rx="3"
            fill={ACCENT}
            opacity="0.55"
            data-wave={`2,${index * 0.23},0.62,1.28`}
          />
          <Label x={x + 20} y={128} anchor="middle">A100</Label>
        </g>
      ))}
      {Array.from({ length: 8 }, (_, index) => {
        const target = gpus[index % 4] + 20
        const start = index / 8
        return (
          <circle
            key={index}
            cx="0"
            cy="0"
            r="3"
            fill={ACCENT}
            opacity="0"
            data-win={`${start},${start + 0.32}`}
            data-path={`${start}:22,${52 + (index % 3) * 18} ${start + 0.14}:92,72 ${start + 0.3}:${target},34`}
          />
        )
      })}
      <circle cx="22" cy="52" r="3" fill={MUTED} />
      <circle cx="22" cy="70" r="3" fill={MUTED} />
      <circle cx="22" cy="88" r="3" fill={MUTED} />
      <Label x={10} y={144} fill={INK} size={9}>100+ concurrent users</Label>
    </Frame>
  )
}

function LeaseLinks() {
  const paragraphs = [24, 56, 88, 118]
  const fields = [
    { label: "Lessee", y: 14, from: 0, start: 0.04 },
    { label: "Rent", y: 56, from: 2, start: 0.31 },
    { label: "Term", y: 98, from: 1, start: 0.58 },
  ]
  return (
    <Frame loop={7600}>
      <rect x="10" y="8" width="118" height="134" rx="4" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      {paragraphs.map((y, index) => (
        <g key={y}>
          <Label x={15} y={y + 6} size={7}>¶{index + 1}</Label>
          {[0, 7, 14].slice(0, index === 3 ? 2 : 3).map((offset, line) => (
            <rect key={offset} x="28" y={y + offset} width={line === 2 ? 60 : 90} height="3.5" rx="1.75" fill={LINE} opacity="0.35" />
          ))}
        </g>
      ))}
      {fields.map((field) => {
        const top = paragraphs[field.from]
        const { start } = field
        return (
          <g key={field.label}>
            <rect x="24" y={top - 3} width="98" height="22" rx="3" fill={ACCENT} fillOpacity="0.16" data-win={`${start},0.97`} />
            <Label x={186} y={field.y + 8} size={8.5}>{field.label}</Label>
            <rect x="186" y={field.y + 13} width="126" height="20" rx="4" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
            <rect x="192" y={field.y + 20} width="64" height="6" rx="3" fill={INK} opacity="0.75" data-win={`${start + 0.16},0.97`} />
            <g data-win={`${start + 0.2},0.97`}>
              <Label x={306} y={field.y + 26} fill={ACCENT} size={7.5} anchor="end">{`p.¶${field.from + 1}`}</Label>
            </g>
            <path
              d={`M186 ${field.y + 23} C 158 ${field.y + 23}, 150 ${top + 8}, 124 ${top + 8}`}
              fill="none"
              stroke={ACCENT}
              strokeWidth="1.2"
              data-draw={`${start + 0.17},${start + 0.26}`}
              data-win={`${start + 0.17},0.97`}
            />
            <rect
              x="0"
              y="0"
              width="48"
              height="8"
              rx="4"
              fill={ACCENT}
              opacity="0"
              data-win={`${start + 0.04},${start + 0.17}`}
              data-path={`${start + 0.04}:40,${top + 4} ${start + 0.16}:192,${field.y + 19}`}
            />
          </g>
        )
      })}
      <Label x={186} y={146} size={7.5}>each value links to page + ¶</Label>
    </Frame>
  )
}

function PetitionIndex() {
  const parts = [
    { label: "Petitioner", y: 40 },
    { label: "Respondent", y: 64 },
    { label: "Prayer", y: 104 },
  ]
  const scanAt = (y: number) => ((y - 20) / 112) * 0.7
  return (
    <Frame loop={6400}>
      <rect x="10" y="8" width="122" height="134" rx="4" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      <Label x={18} y={24} fill={INK} size={8.5}>Writ petition</Label>
      {[36, 44, 60, 68, 82, 90, 100, 108, 122, 130].map((y, index) => (
        <rect key={y} x="18" y={y} width={index % 2 ? 70 : 104} height="3.5" rx="1.75" fill={LINE} opacity="0.35" />
      ))}
      {parts.map((part) => (
        <rect key={part.label} x="14" y={part.y - 6} width="114" height="16" rx="3" fill={ACCENT} fillOpacity="0.15" stroke={ACCENT} strokeOpacity="0.6" data-win={`${scanAt(part.y)},0.97`} />
      ))}
      <rect x="0" y="0" width="122" height="2" fill={ACCENT} opacity="0" data-win="0,0.72" data-path="0:10,20 0.7:10,132" />

      <rect x="174" y="12" width="138" height="20" rx="10" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      <circle cx="187" cy="22" r="4" fill="none" stroke={MUTED} />
      <line x1="190" y1="25" x2="193" y2="28" stroke={MUTED} />
      <Label x={198} y={25}>search every case</Label>
      <Label x={176} y={50}>index</Label>
      {parts.map((part, index) => {
        const at = scanAt(part.y)
        const rowY = 62 + index * 22
        return (
          <g key={part.label}>
            <g data-win={`${at + 0.08},0.97`}>
              <rect x="174" y={rowY - 11} width="138" height="17" rx="4" fill={CARD} stroke={LINE} strokeOpacity="0.45" />
              <circle cx="183" cy={rowY - 2.5} r="2.5" fill={ACCENT} />
              <Label x={191} y={rowY + 0.5} fill={INK} size={9}>{part.label}</Label>
            </g>
            <rect
              x="0"
              y="0"
              width="40"
              height="8"
              rx="4"
              fill={ACCENT}
              opacity="0"
              data-win={`${at},${at + 0.09}`}
              data-path={`${at}:60,${part.y - 2} ${at + 0.08}:180,${rowY - 7}`}
            />
          </g>
        )
      })}
      <Label x={176} y={144} size={7.5}>tagged, then searchable</Label>
    </Frame>
  )
}

function GuidedSteps() {
  const step = (label: string, win: string, enter: string, opacity: string) => (
    <g data-win={win} data-path={enter} transform="translate(0 0)" opacity={opacity}>
      <Label x={18} y={30} fill={ACCENT} size={9}>{label}</Label>
      <rect x="18" y="40" width="112" height="4" rx="2" fill={INK} opacity="0.7" />
      <rect x="18" y="50" width="96" height="4" rx="2" fill={LINE} opacity="0.4" />
      <rect x="18" y="60" width="104" height="4" rx="2" fill={LINE} opacity="0.4" />
      <rect x="18" y="70" width="70" height="4" rx="2" fill={LINE} opacity="0.4" />
    </g>
  )
  return (
    <Frame loop={7200}>
      <rect x="8" y="10" width="140" height="130" rx="8" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      {step("Step 1", "0.02,0.48", "0.02:24,0 0.1:0,0", "1")}
      {step("Step 2", "0.52,0.98", "0.52:24,0 0.6:0,0", "0")}
      <rect x="18" y="108" width="54" height="20" rx="10" fill={CARD} stroke={LINE} strokeOpacity="0.6" />
      <rect x="18" y="108" width="54" height="20" rx="10" fill={ACCENT} fillOpacity="0.25" stroke={ACCENT} opacity="0" data-win="0.42,0.52;0.92,0.99" />
      <Label x={30} y={121} fill={INK} size={9}>Next ›</Label>

      <rect x="164" y="10" width="148" height="130" rx="8" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      <Label x={172} y={26}>manual figure</Label>
      <rect x="196" y="44" width="84" height="56" rx="4" fill="none" stroke={LINE} strokeOpacity="0.7" />
      <rect x="206" y="54" width="28" height="18" rx="2" fill="none" stroke={LINE} strokeOpacity="0.7" />
      <circle cx="260" cy="64" r="9" fill="none" stroke={LINE} strokeOpacity="0.7" />
      <line x1="210" y1="100" x2="210" y2="118" stroke={LINE} strokeOpacity="0.7" />
      <line x1="266" y1="100" x2="266" y2="118" stroke={LINE} strokeOpacity="0.7" />
      <rect x="202" y="86" width="72" height="8" rx="2" fill="none" stroke={LINE} strokeOpacity="0.7" />
      <rect x="203" y="51" width="34" height="24" rx="3" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} data-win="0.08,0.48" />
      <circle cx="260" cy="64" r="13" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} opacity="0" data-win="0.58,0.98" />
      <Label x={172} y={132} size={7.5}>figure follows the step</Label>
    </Frame>
  )
}

const LOG_MAX = Math.log10(3000)

function logWidth(ms: number) {
  return (Math.log10(ms) / LOG_MAX) * 180
}

function ResearchCouncil() {
  const rows = [
    { label: "keyword", ms: 2, value: "~2 ms" },
    { label: "hybrid rerank", ms: 180, value: "~180 ms" },
    { label: "local LLM", ms: 3000, low: 1500, value: "1.5–3 s" },
  ]
  const budget = [
    { tokens: 256, label: "rules" },
    { tokens: 1024, label: "context" },
    { tokens: 768, label: "history" },
  ]
  let offset = 10
  return (
    <Frame loop={6800}>
      <Label x={10} y={16}>ranking papers, three ways (log time)</Label>
      {rows.map((row, index) => {
        const y = 28 + index * 22
        const width = Math.max(logWidth(row.ms), 3)
        return (
          <g key={row.label}>
            <Label x={10} y={y + 9} fill={INK} size={9}>{row.label}</Label>
            <rect x="82" y={y} width="180" height="12" rx="3" fill={LINE} opacity="0.1" />
            <rect
              x="82"
              y={y}
              width={width}
              height="12"
              rx="3"
              fill={index === 1 ? ACCENT : MUTED}
              opacity={index === 1 ? 0.85 : 0.55}
              data-grow={`0.04,${0.04 + 0.42 * (width / 180)},x`}
            />
            {row.low ? <rect x={82 + logWidth(row.low)} y={y} width="1.5" height="12" fill={INK} opacity="0.6" /> : null}
            <Label x={316} y={y + 9} anchor="end" size={8.5}>{row.value}</Label>
          </g>
        )
      })}
      <Label x={10} y={106}>prompt budget, under 2,048 tokens</Label>
      {budget.map((part, index) => {
        const width = (part.tokens / 2048) * 300
        const x = offset
        offset += width
        const start = 0.52 + index * 0.1
        return (
          <g key={part.label}>
            <rect x={x} y="114" width={width - 2} height="12" rx="3" fill={ACCENT} opacity={0.35 + index * 0.25} data-grow={`${start},${start + 0.1},x`} />
          </g>
        )
      })}
      <Label x={10} y={142} size={8}>256 rules · 1,024 context · 768 history</Label>
    </Frame>
  )
}

function ReplayDemo() {
  const discover = "0.02:150,128 0.12:96,50 0.24:76,76 0.36:236,50 0.48:216,76 0.56:216,76"
  const replay = "0.6:150,128 0.65:96,50 0.7:76,76 0.75:236,50 0.8:216,76 0.98:216,76"
  return (
    <Frame loop={8200}>
      <rect x="10" y="8" width="300" height="114" rx="6" fill={CARD} stroke={LINE} strokeOpacity="0.5" />
      <line x1="10" y1="22" x2="310" y2="22" stroke={LINE} strokeOpacity="0.35" />
      {[18, 26, 34].map((x) => (
        <circle key={x} cx={x} cy="15" r="2.2" fill={LINE} opacity="0.5" />
      ))}
      <Label x={46} y={18} size={7.5}>credit-union portal</Label>
      {[
        { x: 30, y: 40, w: 120, label: "member id", hit: "0.12,0.18;0.65,0.68" },
        { x: 30, y: 66, w: 92, label: "open account", hit: "0.24,0.3;0.7,0.73" },
        { x: 170, y: 40, w: 120, label: "deposit", hit: "0.36,0.42;0.75,0.78" },
        { x: 170, y: 66, w: 80, label: "confirm", hit: "0.48,0.54;0.8,0.83" },
      ].map((item) => (
        <g key={item.label}>
          <rect x={item.x} y={item.y} width={item.w} height="18" rx="4" fill="none" stroke={LINE} strokeOpacity="0.6" />
          <rect x={item.x} y={item.y} width={item.w} height="18" rx="4" fill={ACCENT} fillOpacity="0.25" stroke={ACCENT} opacity="0" data-win={item.hit} />
          <Label x={item.x + 8} y={item.y + 12.5} fill={INK} size={8.5}>{item.label}</Label>
        </g>
      ))}
      <g data-win="0.54,0.6;0.82,0.99" opacity="1">
        <rect x="30" y="94" width="110" height="18" rx="4" fill={ACCENT} fillOpacity="0.15" />
        <Label x={38} y={106.5} fill={ACCENT} size={8.5}>confirmation ID</Label>
      </g>

      <g data-path={`${discover} ${replay}`} transform="translate(216 76)">
        <path d="M0 0 L0 13 L3.5 9.5 L6 15 L8 14 L5.5 8.5 L10 8.5 Z" fill={INK} stroke="var(--well-stage)" strokeWidth="1" />
        <g data-win="0.03,0.55" opacity="0">
          <rect x="12" y="-14" width="34" height="12" rx="6" fill={CARD} stroke={LINE} strokeOpacity="0.6" />
          <Label x={29} y={-5} anchor="middle" size={7.5}>model</Label>
        </g>
      </g>

      <g data-win="0.02,0.58" opacity="0">
        <Label x={10} y={140} fill={INK} size={9}>discover once: a model picks each step</Label>
      </g>
      <g data-win="0.6,0.99" opacity="1">
        <Label x={10} y={140} fill={ACCENT} size={9}>replay many: 0 LLM calls</Label>
      </g>
    </Frame>
  )
}

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const MC_PATHS = (() => {
  const random = seeded(7)
  return Array.from({ length: 9 }, () => {
    let y = 36
    const points = ["10,36"]
    for (let step = 1; step <= 30; step++) {
      y += (random() - 0.5) * 9
      y = Math.max(14, Math.min(60, y))
      points.push(`${10 + step * 10},${Math.round(y * 10) / 10}`)
    }
    return points.join(" ")
  })
})()

function McConvergence() {
  const rows = [
    { label: "plain MC", paths: 500000, value: "500k" },
    { label: "antithetic", paths: 65000, value: "65k" },
    { label: "control var.", paths: 20000, value: "20k" },
    { label: "Sobol", paths: 5000, value: "5k" },
  ]
  return (
    <Frame loop={6600}>
      {MC_PATHS.map((points, index) => (
        <polyline key={index} points={points} fill="none" stroke={LINE} strokeOpacity="0.45" strokeWidth="1" data-draw={`0.02,${0.3 + index * 0.012}`} />
      ))}
      <line x1="10" y1="36" x2="310" y2="36" stroke={ACCENT} strokeDasharray="3 3" strokeOpacity="0.8" />
      <Label x={312} y={14} anchor="end" size={7.5}>simulated paths</Label>
      <Label x={10} y={80}>paths needed for 0.1% error (log scale)</Label>
      {rows.map((row, index) => {
        const y = 88 + index * 15
        const width = ((Math.log10(row.paths) - 3) / (Math.log10(500000) - 3)) * 170
        const sobol = index === 3
        return (
          <g key={row.label}>
            <Label x={10} y={y + 8.5} fill={sobol ? ACCENT : INK} size={8.5}>{row.label}</Label>
            <rect x="84" y={y} width={width} height="10" rx="3" fill={sobol ? ACCENT : MUTED} opacity={sobol ? 0.9 : 0.5} data-grow={`${0.44 + index * 0.06},${0.56 + index * 0.06},x`} />
            <Label x={84 + width + 5} y={y + 8.5} size={8} fill={sobol ? ACCENT : MUTED}>{row.value}</Label>
          </g>
        )
      })}
    </Frame>
  )
}

function SequenceBench() {
  const models = [
    { name: "RNN", f1: 0.8668, ms: 360.77 },
    { name: "LSTM", f1: 0.8762, ms: 700.95 },
    { name: "GRU", f1: 0.8803, ms: 2216.22 },
    { name: "Bi-LSTM", f1: 0.8704, ms: 6028.82 },
  ]
  return (
    <Frame loop={6200}>
      <Label x={10} y={16}>IMDb test set, four architectures</Label>
      <Label x={58} y={34} size={7.5}>F1 (axis 0.86–0.885)</Label>
      <Label x={200} y={34} size={7.5}>ms per 1k reviews</Label>
      {models.map((model, index) => {
        const y = 44 + index * 24
        const f1Width = ((model.f1 - 0.86) / 0.025) * 96
        const msWidth = (model.ms / 6028.82) * 78
        return (
          <g key={model.name}>
            <Label x={10} y={y + 9} fill={INK} size={9}>{model.name}</Label>
            <rect x="58" y={y} width={f1Width} height="11" rx="3" fill={model.name === "GRU" ? ACCENT : MUTED} opacity={model.name === "GRU" ? 0.9 : 0.5} data-grow={`${0.05 + index * 0.05},${0.25 + index * 0.05},x`} />
            <Label x={58 + f1Width + 4} y={y + 9} size={8} fill={model.name === "GRU" ? ACCENT : MUTED}>{model.f1.toFixed(4)}</Label>
            <rect x="200" y={y} width={Math.max(msWidth, 2)} height="11" rx="3" fill={model.name === "RNN" ? ACCENT : MUTED} opacity={model.name === "RNN" ? 0.9 : 0.5} data-grow={`${0.45 + index * 0.05},${0.65 + index * 0.05},x`} />
            <Label x={200 + Math.max(msWidth, 2) + 4} y={y + 9} size={8} fill={model.name === "RNN" ? ACCENT : MUTED}>{Math.round(model.ms).toLocaleString("en-US")}</Label>
          </g>
        )
      })}
    </Frame>
  )
}

function PortfolioRl() {
  const rows = [
    { name: "Buy & hold", sharpe: 2.608, ret: "+34%" },
    { name: "LSTM", sharpe: 2.57, ret: "+18%" },
    { name: "SAC", sharpe: 1.45, ret: "+15%" },
    { name: "PPO", sharpe: 1.35, ret: "+13%" },
  ]
  return (
    <Frame loop={6000}>
      <Label x={10} y={16}>Sharpe ratio and return, test window</Label>
      {rows.map((row, index) => {
        const y = 30 + index * 24
        const width = (row.sharpe / 3) * 150
        const lstm = row.name === "LSTM"
        return (
          <g key={row.name}>
            <Label x={10} y={y + 10} fill={lstm ? ACCENT : INK} size={9}>{row.name}</Label>
            <rect x="76" y={y} width="150" height="13" rx="3" fill={LINE} opacity="0.08" />
            <rect x="76" y={y} width={width} height="13" rx="3" fill={lstm ? ACCENT : MUTED} opacity={lstm ? 0.9 : 0.5} data-grow={`${0.06 + index * 0.08},${0.4 + index * 0.08},x`} />
            <Label x={312} y={y + 10} size={8} anchor="end" fill={lstm ? ACCENT : MUTED}>{`${row.sharpe.toFixed(2)} · ${row.ret}`}</Label>
          </g>
        )
      })}
      <Label x={10} y={142} size={7.5}>AAPL · MSFT · GOOGL · AMZN · TSLA · NVDA</Label>
    </Frame>
  )
}

const VISUALS: Record<string, () => ReactNode> = {
  "mhada-sathi": Router,
  "on-prem-model-stack": GpuStack,
  "lease-data-extraction": LeaseLinks,
  "case-law-petitions": PetitionIndex,
  "genesis-genie": GuidedSteps,
  "local-research-council": ResearchCouncil,
  "record-once-replay-many": ReplayDemo,
  "quant-mc-engine": McConvergence,
  "neuro-sequence-benchmarking": SequenceBench,
  "market-analysis-rl": PortfolioRl,
}

export function CardMotion({ slug }: { slug: string }) {
  const Visual = VISUALS[slug]
  return Visual ? <Visual /> : null
}
