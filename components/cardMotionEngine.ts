type Window = [number, number]

type Track = {
  el: SVGGraphicsElement
  wins?: Window[]
  floor: number
  path?: { t: number; x: number; y: number }[]
  draw?: { win: Window; length: number }
  grow?: { win: Window; axis: "x" | "y" }
  wave?: { cycles: number; phase: number; min: number; max: number }
}

const FADE = 0.03

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function ease(value: number) {
  const t = clamp01(value)
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function local(u: number, [a, b]: Window) {
  const span = b - a
  const offset = (((u - a) % 1) + 1) % 1
  return offset <= span ? offset / span : -1
}

function numbers(raw: string) {
  return raw.split(",").map((part) => Number(part.trim()))
}

function parse(el: SVGGraphicsElement): Track {
  const track: Track = { el, floor: Number(el.dataset.floor ?? 0) }
  if (el.dataset.win) {
    track.wins = el.dataset.win.split(";").map((part) => numbers(part) as Window)
  }
  if (el.dataset.path) {
    track.path = el.dataset.path
      .trim()
      .split(/\s+/)
      .map((stop) => {
        const [t, point] = stop.split(":")
        const [x, y] = numbers(point)
        return { t: Number(t), x, y }
      })
  }
  if (el.dataset.draw && "getTotalLength" in el) {
    track.draw = {
      win: numbers(el.dataset.draw) as Window,
      length: (el as unknown as SVGGeometryElement).getTotalLength(),
    }
  }
  if (el.dataset.grow) {
    const [a, b, axis] = el.dataset.grow.split(",")
    track.grow = { win: [Number(a), Number(b)], axis: axis?.trim() === "y" ? "y" : "x" }
  }
  if (el.dataset.wave) {
    const [cycles, phase, min, max] = numbers(el.dataset.wave)
    track.wave = { cycles, phase, min, max }
  }
  return track
}

function apply(track: Track, u: number) {
  const { el } = track
  const transforms: string[] = []

  if (track.wins) {
    let opacity = track.floor
    for (const win of track.wins) {
      const t = local(u, win)
      if (t < 0) continue
      const span = win[1] - win[0]
      const fade = Math.min(FADE / span, 0.5)
      opacity = Math.max(opacity, clamp01(t / fade) * clamp01((1 - t) / fade))
    }
    el.style.opacity = opacity.toFixed(3)
  }

  if (track.path) {
    const stops = track.path
    let x = stops[0].x
    let y = stops[0].y
    if (u >= stops[stops.length - 1].t) {
      x = stops[stops.length - 1].x
      y = stops[stops.length - 1].y
    } else {
      for (let i = 1; i < stops.length; i++) {
        if (u < stops[i].t) {
          const prev = stops[i - 1]
          const next = stops[i]
          const t = u <= prev.t ? 0 : ease((u - prev.t) / (next.t - prev.t))
          x = prev.x + (next.x - prev.x) * t
          y = prev.y + (next.y - prev.y) * t
          break
        }
      }
    }
    transforms.push(`translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`)
  }

  if (track.draw) {
    const t = local(u, track.draw.win)
    const progress = t < 0 ? (u > track.draw.win[1] ? 1 : 0) : ease(t)
    el.style.strokeDasharray = `${track.draw.length}`
    el.style.strokeDashoffset = `${(track.draw.length * (1 - progress)).toFixed(2)}`
  }

  if (track.grow || track.wave) {
    el.style.transformBox = "fill-box"
    let scale = 1
    let axis: "x" | "y" = "y"
    if (track.grow) {
      const t = local(u, track.grow.win)
      scale = t < 0 ? (u > track.grow.win[1] ? 1 : 0) : ease(t)
      axis = track.grow.axis
    }
    if (track.wave) {
      const { cycles, phase, min, max } = track.wave
      scale *= min + (max - min) * (0.5 + 0.5 * Math.sin(Math.PI * 2 * (u * cycles + phase)))
    }
    el.style.transformOrigin = axis === "x" ? "left center" : "center bottom"
    transforms.push(axis === "x" ? `scaleX(${scale.toFixed(3)})` : `scaleY(${scale.toFixed(3)})`)
  }

  if (transforms.length > 0) el.style.transform = transforms.join(" ")
}

function reset(track: Track) {
  const { style } = track.el
  style.removeProperty("opacity")
  style.removeProperty("transform")
  style.removeProperty("transform-box")
  style.removeProperty("transform-origin")
  style.removeProperty("stroke-dasharray")
  style.removeProperty("stroke-dashoffset")
}

export function playCardMotion(root: HTMLElement) {
  const loop = Number(root.dataset.loop ?? 6000)
  const tracks = Array.from(
    root.querySelectorAll<SVGGraphicsElement>("[data-win],[data-path],[data-draw],[data-grow],[data-wave]"),
  ).map(parse)
  const started = performance.now()
  let frame = 0

  function tick(now: number) {
    const u = ((now - started) % loop) / loop
    for (const track of tracks) apply(track, u)
    frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(frame)
    tracks.forEach(reset)
  }
}
