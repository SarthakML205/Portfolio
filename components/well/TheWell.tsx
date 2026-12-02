"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { useInView } from "@/components/useInView"
import { useReducedMotion } from "@/components/useReducedMotion"
import {
  BARS,
  CHIP_SLOTS,
  createWellEngine,
  emptyWellDom,
  readChip,
  readRow,
  RESPONSE_LINES,
  RINGS,
  ROWS,
  type WellConfig,
  type WellEngine,
} from "./wellEngine"
import { GRID_LINES, gridCoordinate, WELL_LAYOUTS, type Label, type WellLayout } from "./wellLayout"

export const WELL_CONFIG: WellConfig & {
  colors: Record<"accent" | "ink" | "muted" | "line" | "grid" | "stage" | "panel", string>
  wideQuery: string
  captions: { query: string; tokens: string; embed: string; layers: string; logits: string; sample: string }
  labels: { model: string; idsNote: string; valuesNote: string; feedback: string; run: string; temperature: string; aria: string; summary: string; wellAria: string }
} = {
  colors: {
    accent: "var(--burgundy-bright)",
    ink: "var(--ink)",
    muted: "var(--muted)",
    line: "var(--line)",
    grid: "var(--well-stroke)",
    stage: "var(--well-stage)",
    panel: "var(--well-fill)",
  },
  wideQuery: "(min-width: 768px)",
  temperature: { min: 0.2, max: 1.5, step: 0.05, initial: 0.8 },
  // Seconds at full speed. Each later token runs at speedup^n of these, down to minSpeed.
  timing: {
    typeChar: 0.05,
    typeHold: 0.4,
    split: 0.8,
    toIds: 0.7,
    idHold: 0.5,
    embed: 0.8,
    embedHold: 0.4,
    fallEach: 0.9,
    fallStagger: 0.1,
    orbit: 0.6,
    layers: 1.1,
    emerge: 0.5,
    logitsIn: 0.6,
    logitsHold: 0.8,
    softmax: 0.9,
    probHold: 0.6,
    spark: 0.45,
    drop: 0.55,
    feedback: 1.1,
    reembed: 0.4,
    loopPause: 1.5,
  },
  speedup: 0.72,
  minSpeed: 0.26,
  warp: { fall: 0.3, hover: 0.3, response: 5 },
  logitTemplate: [7.1, 5.3, 4.2, 3.1, 2.0, 0.9, -0.4, -1.6],
  fillers: [" the", " a", " to", ",", " and", " your", ".", " it", " you"],
  // tokens must join back into text. Each step is "chosen|alternative|…"; a leading space is part of the token.
  queries: [
    {
      text: "How do I reset my password?",
      tokens: ["How", " do", " I", " reset", " my", " pass", "word", "?"],
      steps: ["Open|Go|Visit|Click", " Settings| Account| Profile", ",| and| then", " choose| open| select", " Security| Privacy| Login", ",| and| then", " then| and| next", " select| click| tap", " Reset| Change| Forgot", " password| your| PIN", ".| now| here"],
    },
    {
      text: "Can I export my data?",
      tokens: ["Can", " I", " ex", "port", " my", " data", "?"],
      steps: ["Yes|You|Sure", ".|,| you", " Open| Go| Visit", " Account| Settings| Profile", ",| and| then", " then| and| next", " choose| select| click", " Export| Download| Backup", " data| your| all", ".| now| here"],
    },
    {
      text: "Why is my upload failing?",
      tokens: ["Why", " is", " my", " up", "load", " fail", "ing", "?"],
      steps: ["Check|Try|Make", " the| your| that", " file| upload| image", " size| type| name", " and| or| ,", " your| the| network", " connection| network| Wi", ",| and| then", " then| and| or", " retry| try| upload", ".| again| now"],
    },
    {
      text: "Where can I see my invoices?",
      tokens: ["Where", " can", " I", " see", " my", " in", "voices", "?"],
      steps: ["Open|Go|Visit", " Billing| Account| Settings", " and| ,| then", " select| choose| open", " Invoices| History| Payments", ".| now| here"],
    },
  ],
  captions: {
    query: "1 · query",
    tokens: "2 · tokenize → IDs",
    embed: "3 · embeddings",
    layers: "4 · attention × N layers",
    logits: "5 · logits → softmax",
    sample: "6 · sample → response",
  },
  labels: {
    model: "Language Model",
    idsNote: "illustrative IDs",
    valuesNote: "illustrative values",
    feedback: "fed back in",
    run: "Run another query",
    temperature: "Temperature",
    aria: "Animated diagram: a query is tokenized, embedded, passed through a language model, and answered one sampled token at a time.",
    wellAria: "Language model core. Transformer layers: attention plus feed-forward.",
    summary:
      "How a language model answers a query: the text splits into subword tokens; each token maps to an integer ID and then to an embedding vector; the vectors pass through stacked attention and feed-forward layers; the model outputs a score, called a logit, for each candidate next token; softmax turns those scores into probabilities that sum to 1; one token is sampled, added to the response, and fed back in as input to predict the next token, until the reply is complete.",
  },
  copy: {
    context: "context ▸",
    wellTip: "Transformer layers: attention + feed-forward",
    status: [
      "Query in: the question arrives as plain text.",
      "Tokenize: the text splits into subword pieces, and each piece maps to an integer ID in the vocabulary.",
      "Embed: each ID looks up a learned vector. From here on, the model only sees numbers.",
      "Inside the model: in every layer each token attends to the others, then passes through a feed-forward step.",
      "Logits → softmax: the model scores every candidate next token, and softmax turns the scores into probabilities that sum to 1.",
      "Sample: the most likely token is taken, added to the response, and fed back in to predict the next one.",
    ],
    reduced:
      "Reduced motion is on, so this is the finished state: the query became tokens, IDs and embeddings; the model scored candidate next tokens; softmax turned the scores into probabilities; and each sampled token was fed back in until the reply was complete. The temperature slider still updates the probabilities.",
  },
}

const C = WELL_CONFIG.colors
const MONO = { fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }

function subscribeWide(onChange: () => void) {
  const media = window.matchMedia(WELL_CONFIG.wideQuery)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function useWellLayout(): WellLayout | null {
  const wide = useSyncExternalStore<boolean | null>(
    subscribeWide,
    () => window.matchMedia(WELL_CONFIG.wideQuery).matches,
    () => null,
  )
  if (wide === null) return null
  return wide ? WELL_LAYOUTS.wide : WELL_LAYOUTS.tall
}

function Caption({ at, size, children, register }: { at: Label; size: number; children: string; register?: (node: SVGTextElement | null) => void }) {
  return (
    <text ref={register} x={at.x} y={at.y} textAnchor={at.anchor} fontSize={size} fill={C.muted}>
      {children}
    </text>
  )
}

function ChipShape({ layout, register }: { layout: WellLayout; register: (node: SVGGElement | null) => void }) {
  const { w, h } = layout.chips
  const size = layout.font.chip
  return (
    <g ref={register} style={{ opacity: 0 }}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={C.panel} stroke={C.line} />
      <text y={size * 0.36} textAnchor="middle" fontSize={size} fill={C.ink}>
        <tspan data-r="mark" fill={C.muted} />
        <tspan data-r="body" />
      </text>
      <text data-r="id" y={size * 0.36} textAnchor="middle" fontSize={size} fill={C.accent} opacity={0} />
      <g data-r="bars" opacity={0}>
        {Array.from({ length: BARS }, (_, index) => (
          <rect key={index} x={-2} y={-0.5} width={4} height={1} fill={index % 3 === 0 ? C.accent : C.muted} />
        ))}
      </g>
    </g>
  )
}

export function TheWell() {
  const layout = useWellLayout()
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root, "120px")
  const dom = useRef(emptyWellDom())
  const engine = useRef<WellEngine | null>(null)
  const layoutRef = useRef<WellLayout | null>(null)
  const [temperature, setTemperature] = useState(WELL_CONFIG.temperature.initial)
  const arrowId = `${useId().replace(/:/g, "")}-arrow`

  useEffect(() => {
    layoutRef.current = layout
    if (!layout) return
    engine.current ??= createWellEngine(WELL_CONFIG, () => layoutRef.current, dom.current)
    engine.current.draw()
  }, [layout])

  useEffect(() => {
    const current = engine.current
    if (!layout || !current) return
    if (reduced) current.showFinal(current.index)
    else if (!current.running) current.startRun(current.index)
  }, [layout, reduced])

  useEffect(() => {
    const current = engine.current
    if (!layout || !current || reduced || !inView) return
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      current.tick(Math.min(0.1, (now - last) / 1000))
      last = now
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [layout, reduced, inView])

  function nextQuery() {
    const current = engine.current
    if (!current) return
    const next = (current.index + 1) % WELL_CONFIG.queries.length
    if (reduced) current.showFinal(next)
    else current.startRun(next)
  }

  const L = layout
  const { captions, labels } = WELL_CONFIG

  return (
    <div ref={root} className="overflow-hidden rounded-3xl border border-line bg-[var(--well-stage)]">
      <p className="sr-only">{labels.summary}</p>
      {L ? (
        <svg viewBox={`0 0 ${L.width} ${L.height}`} className="block h-auto w-full" style={MONO} role="img" aria-label={labels.aria}>
          <defs>
            <marker id={arrowId} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L8 4 L0 8 z" fill={C.accent} />
            </marker>
          </defs>

          <g fill="none" stroke={C.grid} strokeWidth={0.8}>
            {Array.from({ length: GRID_LINES * 2 }, (_, index) => (
              <path
                key={index}
                ref={(node) => {
                  dom.current.grid[index] = node
                }}
                strokeOpacity={(0.12 + 0.5 * (1 - Math.abs(gridCoordinate(index % GRID_LINES)))).toFixed(2)}
              />
            ))}
          </g>

          <g
            ref={(node) => {
              dom.current.core = node
            }}
          >
            {RINGS.map((radius, index) => (
              <ellipse
                key={radius}
                ref={(node) => {
                  dom.current.rings[index] = node
                }}
                rx={radius}
                ry={radius * 0.28}
                fill="none"
                stroke={C.accent}
                strokeWidth={1}
                style={{ opacity: 0.3 }}
              />
            ))}
            <ellipse rx={22} ry={7} fill={C.stage} stroke={C.accent} strokeWidth={1.5} />
            <text y={34} textAnchor="middle" fontSize={L.font.base} fill={C.ink}>
              {labels.model}
            </text>
            <text
              ref={(node) => {
                dom.current.layersCaption = node
              }}
              y={52}
              textAnchor="middle"
              fontSize={L.font.small}
              fill={C.muted}
            >
              {captions.layers}
            </text>
          </g>

          <ellipse
            cx={L.well.cx}
            cy={L.well.cy + L.well.depth * 0.35}
            rx={L.well.rx * 1.1}
            ry={L.well.ry + L.well.depth * 0.55}
            fill="transparent"
            tabIndex={0}
            role="img"
            aria-label={labels.wellAria}
            onPointerEnter={() => engine.current?.setHoverWell(true)}
            onPointerLeave={() => engine.current?.setHoverWell(false)}
            onFocus={() => engine.current?.setHoverWell(true)}
            onBlur={() => engine.current?.setHoverWell(false)}
          />

          <circle
            ref={(node) => {
              dom.current.emerge = node
            }}
            r={4}
            fill={C.accent}
            style={{ opacity: 0 }}
          />

          <g
            ref={(node) => {
              dom.current.feedbackGroup = node
            }}
            style={{ opacity: 0 }}
          >
            <path
              ref={(node) => {
                dom.current.feedbackPath = node
              }}
              d={L.feedback.d}
              fill="none"
              stroke={C.accent}
              strokeOpacity={0.7}
              strokeDasharray="4 5"
              markerEnd={`url(#${arrowId})`}
            />
            <Caption at={L.feedback.label} size={L.font.small}>
              {labels.feedback}
            </Caption>
          </g>

          <rect x={L.query.x} y={L.query.y} width={L.query.w} height={L.query.h} rx={10} fill={C.panel} stroke={C.line} />
          <text
            ref={(node) => {
              dom.current.query = node
            }}
            x={L.query.x + 14}
            y={L.query.y + L.query.h / 2 + L.font.base * 0.36}
            fontSize={L.font.base}
            fill={C.ink}
          />
          <rect
            ref={(node) => {
              dom.current.queryCaret = node
            }}
            y={L.query.y + L.query.h / 2 - L.font.base * 0.6}
            width={2}
            height={L.font.base * 1.2}
            fill={C.accent}
            style={{ opacity: 0 }}
          />
          <text
            ref={(node) => {
              dom.current.context = node
            }}
            x={L.query.x}
            y={L.contextY}
            fontSize={L.font.small}
            fill={C.muted}
          />

          {(["query", "tokens", "embed", "logits", "sample"] as const).map((key, index) => (
            <Caption
              key={key}
              at={L.captions[key]}
              size={L.font.small}
              register={(node) => {
                dom.current.captions[index] = node
              }}
            >
              {captions[key]}
            </Caption>
          ))}
          <Caption at={L.idsNote} size={L.font.small}>
            {labels.idsNote}
          </Caption>
          <Caption at={L.valuesNote} size={L.font.small}>
            {labels.valuesNote}
          </Caption>

          <line
            ref={(node) => {
              dom.current.axis = node
            }}
            y1={L.logits.y - 14}
            y2={L.logits.y + (ROWS - 1) * L.logits.rowH + 14}
            stroke={C.line}
            style={{ opacity: 0 }}
          />
          {Array.from({ length: ROWS }, (_, index) => {
            const y = L.logits.y + index * L.logits.rowH
            return (
              <g
                key={index}
                ref={(node) => {
                  dom.current.rows[index] = readRow(node)
                }}
                style={{ opacity: 0 }}
              >
                <text data-r="label" x={L.logits.labelRight} y={y + L.font.small * 0.36} textAnchor="end" fontSize={L.font.small} fill={C.ink} />
                <rect data-r="bar" y={-L.logits.barH / 2} width={1} height={L.logits.barH} fill={C.muted} />
                <text data-r="value" y={y + L.font.small * 0.36} fontSize={L.font.small} fill={C.muted} />
                <rect
                  x={L.logits.x}
                  y={y - L.logits.rowH / 2}
                  width={L.response.w}
                  height={L.logits.rowH}
                  fill="transparent"
                  onPointerEnter={() => engine.current?.setHoverRow(index)}
                  onPointerLeave={() => engine.current?.setHoverRow(-1)}
                />
              </g>
            )
          })}
          <circle
            ref={(node) => {
              dom.current.spark = node
            }}
            r={6}
            fill="none"
            stroke={C.accent}
            strokeWidth={2}
            style={{ opacity: 0 }}
          />

          <rect x={L.response.x} y={L.response.y} width={L.response.w} height={L.response.h} rx={12} fill={C.panel} stroke={C.line} />
          {Array.from({ length: RESPONSE_LINES }, (_, index) => (
            <text
              key={index}
              ref={(node) => {
                dom.current.response[index] = node
              }}
              x={L.response.x + 14}
              y={L.response.y + 30 + index * L.response.lineH}
              fontSize={L.font.response}
              fill={C.ink}
              xmlSpace="preserve"
            />
          ))}
          <rect
            ref={(node) => {
              dom.current.responseCaret = node
            }}
            width={2}
            height={L.font.response}
            fill={C.accent}
            style={{ opacity: 0 }}
          />
          <text
            ref={(node) => {
              dom.current.drop = node
            }}
            fill={C.accent}
            xmlSpace="preserve"
            style={{ opacity: 0 }}
          />

          {Array.from({ length: CHIP_SLOTS }, (_, index) => (
            <ChipShape
              key={index}
              layout={L}
              register={(node) => {
                dom.current.chips[index] = readChip(node)
              }}
            />
          ))}
          <ChipShape
            layout={L}
            register={(node) => {
              dom.current.feed = readChip(node)
            }}
          />

          <g
            ref={(node) => {
              dom.current.tip = node
            }}
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <rect
              ref={(node) => {
                dom.current.tipRect = node
              }}
              height={26}
              rx={6}
              fill={C.panel}
              stroke={C.accent}
              strokeOpacity={0.6}
            />
            <text
              ref={(node) => {
                dom.current.tipText = node
              }}
              x={10}
              y={17}
              fontSize={L.font.small}
              fill={C.ink}
            />
          </g>
        </svg>
      ) : (
        <div className="aspect-[360/1030] md:aspect-[1200/520]" />
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line px-5 py-4">
        <button type="button" className="btn-line font-mono text-xs" onClick={nextQuery}>
          {labels.run}
        </button>
        <label className="flex items-center gap-3 font-mono text-xs text-muted">
          {labels.temperature}
          <input
            type="range"
            min={WELL_CONFIG.temperature.min}
            max={WELL_CONFIG.temperature.max}
            step={WELL_CONFIG.temperature.step}
            value={temperature}
            onChange={(event) => {
              const value = Number(event.target.value)
              setTemperature(value)
              engine.current?.setTemperature(value)
            }}
            className="w-32 accent-[var(--burgundy-bright)]"
          />
          <output className="w-9 text-ink tabular-nums">{temperature.toFixed(2)}</output>
        </label>
        <p
          ref={(node) => {
            dom.current.status = node
          }}
          className="min-h-[2.75rem] flex-1 basis-72 text-sm leading-snug text-muted"
        />
      </div>
    </div>
  )
}
