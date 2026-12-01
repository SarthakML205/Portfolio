import fs from "node:fs"
import path from "node:path"

export type TextDoc = {
  file: string
  fields: Record<string, string>
}

const PROJECT_KEYS = new Set([
  "title",
  "slug",
  "year",
  "role",
  "tags",
  "github",
  "video",
  "featured",
  "summary",
  "order",
  "stack",
  "image",
  "category",
  "subtitle",
  "context",
  "live",
  "liveLabel",
  "index",
  "lane",
])

const STUDY_KEYS = new Set([
  "title",
  "slug",
  "problem",
  "approach",
  "outcome",
  "highlights",
  "order",
  "overview",
  "built",
  "metrics",
])

const SKILL_KEYS = new Set(["title", "order", "items"])

const EXPERIENCE_KEYS = new Set([
  "title",
  "company",
  "dates",
  "location",
  "order",
  "summary",
  "bullets",
])

const RESEARCH_KEYS = new Set(["title", "slug", "status", "summary", "order", "body"])

const ACHIEVEMENT_KEYS = new Set(["title", "metric", "body", "order", "icon"])

const PROFILE_KEYS = new Set([
  "name",
  "role",
  "location",
  "email",
  "phone",
  "github",
  "githubLabel",
  "linkedin",
  "availability",
  "headline",
  "skills",
  "focus",
  "education",
  "resume",
  "videoCv",
  "production",
  "research",
  "interface",
])

const STORY_KEYS = new Set([
  "lede",
  ...Array.from({ length: 9 }, (_, index) => {
    const n = index + 1
    return [`s${n}-title`, `s${n}-body`]
  }).flat(),
])

function allowedKeys(folder: string): Set<string> {
  if (folder === "projects") return PROJECT_KEYS
  if (folder === "case-studies") return STUDY_KEYS
  if (folder === "experience") return EXPERIENCE_KEYS
  if (folder === "research") return RESEARCH_KEYS
  if (folder === "achievements") return ACHIEVEMENT_KEYS
  if (folder === "skills") return SKILL_KEYS
  return new Set()
}

export function parseText(raw: string, keys: Set<string>): Record<string, string> {
  const fields: Record<string, string> = {}
  let current: string | null = null

  for (const line of raw.split(/\r?\n/)) {
    const match = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
    if (match && keys.has(match[1])) {
      current = match[1]
      fields[current] = match[2]
      continue
    }
    if (!current) continue
    fields[current] = fields[current] ? `${fields[current]}\n${line}` : line
  }

  for (const key of Object.keys(fields)) {
    fields[key] = fields[key].trim()
  }
  return fields
}

export function readFolder(folder: string): TextDoc[] {
  const dir = path.join(process.cwd(), "content", folder)
  if (!fs.existsSync(dir)) return []
  const keys = allowedKeys(folder)
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".txt") && name.toLowerCase() !== "readme.txt")
    .sort()
    .map((name) => ({
      file: name,
      fields: parseText(fs.readFileSync(path.join(dir, name), "utf8"), keys),
    }))
}

function readOne(file: string, keys: Set<string>): Record<string, string> {
  const full = path.join(process.cwd(), "content", file)
  return parseText(fs.readFileSync(full, "utf8"), keys)
}

function byOrder(docs: TextDoc[]): TextDoc[] {
  return docs.toSorted((a, b) => {
    const ao = Number(a.fields.order || 0)
    const bo = Number(b.fields.order || 0)
    if (ao !== bo) return bo - ao
    return a.file.localeCompare(b.file)
  })
}

export function getProfile() {
  return readOne("profile.txt", PROFILE_KEYS)
}

export function getStory() {
  const fields = readOne("story.txt", STORY_KEYS)
  const sections: { title: string; body: string }[] = []
  for (let index = 1; index <= 9; index += 1) {
    const title = fields[`s${index}-title`]
    const body = fields[`s${index}-body`]
    if (!title && !body) continue
    sections.push({ title: title ?? "", body: body ?? "" })
  }
  return { lede: fields.lede ?? "", sections }
}

export type Metric = {
  value: string
  label: string
}

export type Project = {
  slug: string
  title: string
  year: string
  role: string
  tags: string[]
  github: string
  video: string
  featured: boolean
  summary: string
  stack: string
  image: string
  order: number
  category: string
  subtitle: string
  context: string
  live: string
  liveLabel: string
  index: string
  lane: string
}

function parseMetrics(raw: string): Metric[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cut = line.indexOf("|")
      if (cut === -1) return { value: line, label: "" }
      return { value: line.slice(0, cut).trim(), label: line.slice(cut + 1).trim() }
    })
    .filter((metric) => metric.value)
}

function parseSteps(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim().replace(/^(?:\d+\.\s+|-\s+)/, ""))
    .filter(Boolean)
}

export function listProjects(): Project[] {
  return byOrder(readFolder("projects")).map((doc) => ({
    slug: doc.fields.slug || doc.file.replace(/\.txt$/, ""),
    title: doc.fields.title || doc.file,
    year: doc.fields.year || "",
    role: doc.fields.role || "",
    tags: (doc.fields.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    github: doc.fields.github || "",
    video: doc.fields.video || "",
    featured: /^(yes|true|1)$/i.test(doc.fields.featured || ""),
    summary: doc.fields.summary || "",
    stack: doc.fields.stack || "",
    image: doc.fields.image || "",
    order: Number(doc.fields.order || 0),
    category: doc.fields.category || "",
    subtitle: doc.fields.subtitle || "",
    context: doc.fields.context || "",
    live: doc.fields.live || "",
    liveLabel: doc.fields.liveLabel || "",
    index: doc.fields.index || "",
    lane: (doc.fields.lane || "").toLowerCase(),
  }))
}

export function listFeaturedProjects(): Project[] {
  const featured = listProjects().filter((project) => project.featured)
  return featured.length > 0 ? featured : listProjects().slice(0, 6)
}

export type CaseStudy = {
  slug: string
  title: string
  problem: string
  approach: string
  outcome: string
  highlights: string[]
  overview: string
  built: string[]
  metrics: Metric[]
}

export type WorkPiece = Project & CaseStudy

export function listCaseStudies(): CaseStudy[] {
  return readFolder("case-studies").map((doc) => ({
    slug: doc.fields.slug || doc.file.replace(/\.txt$/, ""),
    title: doc.fields.title || "",
    problem: doc.fields.problem || "",
    approach: doc.fields.approach || "",
    outcome: doc.fields.outcome || "",
    highlights: (doc.fields.highlights || "").split("\n").map((line) => line.trim()).filter(Boolean),
    overview: doc.fields.overview || "",
    built: parseSteps(doc.fields.built || ""),
    metrics: parseMetrics(doc.fields.metrics || ""),
  }))
}

export function getCaseStudy(slug: string): WorkPiece | undefined {
  const project = listProjects().find((item) => item.slug === slug)
  const study = listCaseStudies().find((item) => item.slug === slug)
  if (!project && !study) return undefined
  const built = study?.built.length ? study.built : parseSteps(study?.approach || "")
  return {
    slug,
    title: study?.title || project?.title || slug,
    year: project?.year || "",
    role: project?.role || "",
    tags: project?.tags || [],
    github: project?.github || "",
    video: project?.video || "",
    featured: project?.featured || false,
    summary: project?.summary || "",
    stack: project?.stack || "",
    image: project?.image || "",
    order: project?.order || 0,
    category: project?.category || "",
    subtitle: project?.subtitle || "",
    context: project?.context || "",
    live: project?.live || "",
    liveLabel: project?.liveLabel || "",
    index: project?.index || "",
    lane: project?.lane || "",
    problem: study?.problem || "",
    approach: study?.approach || "",
    outcome: study?.outcome || "",
    highlights: study?.highlights || [],
    overview: study?.overview || project?.summary || "",
    built,
    metrics: study?.metrics || [],
  }
}

export function listShippedWorks(): WorkPiece[] {
  return listProjects()
    .filter((project) => project.lane === "shipped")
    .map((project) => getCaseStudy(project.slug))
    .filter((piece): piece is WorkPiece => Boolean(piece))
}

export type SkillGroup = {
  title: string
  items: string[]
  order: number
}

export function listSkills(): SkillGroup[] {
  return byOrder(readFolder("skills")).map((doc) => ({
    title: doc.fields.title || "",
    items: (doc.fields.items || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    order: Number(doc.fields.order || 0),
  }))
}

export function drivePreviewUrl(url: string) {
  const match = /\/file\/d\/([^/?]+)/.exec(url)
  if (!match) return url
  return `https://drive.google.com/file/d/${match[1]}/preview`
}

export function driveDownloadUrl(url: string) {
  const match = /\/file\/d\/([^/?]+)/.exec(url)
  if (!match) return url
  return `https://drive.google.com/uc?export=download&id=${match[1]}`
}

export type Achievement = {
  title: string
  metric: string
  body: string
  icon: string
  order: number
}

export function listAchievements(): Achievement[] {
  return byOrder(readFolder("achievements")).map((doc) => ({
    title: doc.fields.title || "",
    metric: doc.fields.metric || "",
    body: doc.fields.body || "",
    icon: doc.fields.icon || "",
    order: Number(doc.fields.order || 0),
  }))
}

export function projectSlugs(): string[] {
  const slugs = new Set<string>()
  for (const project of listProjects()) slugs.add(project.slug)
  for (const study of listCaseStudies()) slugs.add(study.slug)
  return [...slugs]
}

export type Experience = {
  title: string
  company: string
  dates: string
  location: string
  summary: string
  lines: string[]
  order: number
}

export function listExperience(): Experience[] {
  return byOrder(readFolder("experience")).map((doc) => ({
    title: doc.fields.title || "",
    company: doc.fields.company || "",
    dates: doc.fields.dates || "",
    location: doc.fields.location || "",
    summary: doc.fields.summary || "",
    lines: (doc.fields.bullets || "").split("\n").map((line) => line.trim()).filter(Boolean),
    order: Number(doc.fields.order || 0),
  }))
}

export type ResearchNote = {
  slug: string
  title: string
  status: string
  summary: string
  body: string
  order: number
}

export function listResearch(): ResearchNote[] {
  return byOrder(readFolder("research")).map((doc) => ({
    slug: doc.fields.slug || doc.file.replace(/\.txt$/, ""),
    title: doc.fields.title || "Untitled",
    status: (doc.fields.status || "published").toLowerCase(),
    summary: doc.fields.summary || "",
    body: doc.fields.body || "",
    order: Number(doc.fields.order || 0),
  }))
}

export function getResearch(slug: string): ResearchNote | undefined {
  return listResearch().find((note) => note.slug === slug && note.status !== "coming-soon")
}
