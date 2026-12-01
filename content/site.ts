/**
 * Portfolio content
 * -----------------
 * Edit this file to update the site. Pages and components read from here,
 * so you can change your name, bio, experience, and projects without
 * touching the layout.
 *
 * Projects: keep each `slug` unique. The page lives at /projects/<slug>.
 * Set `featured` to true to show a project on the home page.
 * Resume: save a PDF at public/resume.pdf and set resumeUrl to "/resume.pdf".
 * Site URL: set siteUrl when you have a domain, for example "https://example.com".
 * copyrightYear: the year shown in the footer.
 */

export type SocialLink = {
  label: string
  href: string
}

export type SkillGroup = {
  label: string
  items: string[]
}

export type Experience = {
  company: string
  title: string
  dates: string
  location: string
  bullets: string[]
}

export type ProjectLink = {
  label: string
  href: string
}

export type Project = {
  slug: string
  title: string
  summary: string
  year: string
  role: string
  tags: string[]
  featured: boolean
  problem: string[]
  approach: string[]
  outcome: string[]
  links?: ProjectLink[]
}

export const profile = {
  name: "Your Name",
  role: "AI Engineer",
  copyrightYear: 2026,
  location: "City, Country",
  email: "you@example.com",
  availability: "Open to new roles",
  siteUrl: null as string | null,
  resumeUrl: null as string | null,
  headline:
    "I build reliable systems around language models — retrieval, evaluation, and the product surface people actually use.",
  excerpt:
    "I am an AI engineer who treats a model as one part of a system. The work I like best is making that system measurable, cited, and calm enough to put in front of a person.",
  about: [
    "Most of my time goes to the gap between a demo and a tool someone trusts on a Tuesday afternoon. That usually means a clear task, a corpus or a trace, an evaluation that can fail in public, and an interface that shows its work.",
    "I have shipped retrieval assistants, evaluation harnesses, and smaller on-device prototypes. I write the product path in TypeScript and the model path in Python, and I stay close to both.",
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/your-handle" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-handle" },
  ] satisfies SocialLink[],
}

export const projectsIntro =
  "Selected systems, from retrieval and evaluation to the interface in front of the model."

export const contact = {
  prompt: "Have a model in search of a system?",
  note: "Send a short note about the problem, the model, and what done looks like. I reply to thoughtful messages.",
}

export const skillGroups: SkillGroup[] = [
  {
    label: "Models",
    items: ["Language models", "Embeddings", "Evaluation", "Fine-tuning"],
  },
  {
    label: "Systems",
    items: ["Retrieval", "Orchestration", "Python", "TypeScript"],
  },
  {
    label: "Practice",
    items: ["Evals", "Prompt design", "Data pipelines", "Product sense"],
  },
]

export const experience: Experience[] = [
  {
    company: "Harbor Labs",
    title: "AI Engineer",
    dates: "2024 — Present",
    location: "Remote",
    bullets: [
      "Shipped an internal assistant that answers from company documents and cites the passage it used.",
      "Built an evaluation set from real support tickets and gated releases on it.",
      "Worked with design on a writing surface that shows uncertainty instead of hiding it.",
    ],
  },
  {
    company: "Northline",
    title: "Machine Learning Engineer",
    dates: "2022 — 2024",
    location: "City",
    bullets: [
      "Replaced a brittle prompt chain with a retrieval pipeline and a smaller, cheaper model.",
      "Introduced offline evals for tone, refusal, and factual support before each prompt change.",
      "Mentored two engineers moving from classical ML into applied language systems.",
    ],
  },
  {
    company: "Fieldnote",
    title: "Software Engineer",
    dates: "2020 — 2022",
    location: "City",
    bullets: [
      "Built the product API and the early data model for a note-taking tool.",
      "Added the first summarization feature and the review UI editors used to correct it.",
      "Kept the on-call path boring: typed errors, tracing, and a rollback that took one command.",
    ],
  },
]

export const projects: Project[] = [
  {
    slug: "retrieval-assistant",
    title: "Internal retrieval assistant",
    summary:
      "A documentation assistant that cites its sources and stays quiet when the corpus has no answer.",
    year: "2025",
    role: "AI Engineer",
    tags: ["Retrieval", "Evaluation", "TypeScript"],
    featured: true,
    problem: [
      "The team had a pile of wikis, specs, and incident notes, and a chatbot that answered confidently from none of them. People stopped checking the source because the source was not in the reply.",
    ],
    approach: [
      "I indexed the corpus with passage-level citations, required every answer to point at a span, and added a refusal path when retrieval scores were weak. The interface shows the passage beside the reply, not behind a tooltip.",
      "Releases went out only after a fixed set of questions: some the corpus can answer, some it must refuse, and a handful of near-misses that used to hallucinate.",
    ],
    outcome: [
      "Support engineers adopted it for onboarding questions. The useful change was not a higher benchmark score. It was that a wrong answer became visible, because the cited passage was sitting right there.",
    ],
    links: [{ label: "Sample write-up", href: "https://example.com" }],
  },
  {
    slug: "eval-harness",
    title: "Support-model evaluation harness",
    summary:
      "A small harness that scores draft replies for grounding, tone, and whether a human still needs to step in.",
    year: "2024",
    role: "Machine Learning Engineer",
    tags: ["Evals", "Python", "Annotation"],
    featured: true,
    problem: [
      "Prompt changes shipped because they looked better in a notebook. A week later, the support queue told a different story: warmer tone, weaker facts, and no record of which change caused it.",
    ],
    approach: [
      "I pulled a few hundred real tickets, stripped customer data, and wrote rubrics a reviewer could apply in under a minute. The harness runs the current prompt and the candidate side by side and blocks a release when grounding drops.",
      "Scores live next to the diff, so a product review can see the failure instead of trusting a single average.",
    ],
    outcome: [
      "The team stopped debating prompts from memory. Two changes that looked fluent in staging were rejected because they invented policy. One quieter change shipped and cut repeat contacts.",
    ],
  },
  {
    slug: "on-device-summaries",
    title: "On-device meeting summaries",
    summary:
      "A prototype that summarizes a meeting on the laptop, with the audio never leaving the machine.",
    year: "2023",
    role: "Software Engineer",
    tags: ["On-device", "Privacy", "Product"],
    featured: false,
    problem: [
      "A team wanted meeting notes without sending recordings to a third-party API. The cloud summary was good. The privacy review was not going to allow it.",
    ],
    approach: [
      "I ran a small model locally, constrained the summary to decisions, owners, and open questions, and showed the transcript lines each bullet came from. If the model was unsure, the bullet stayed out.",
    ],
    outcome: [
      "The prototype was slower than the cloud version and accurate enough for internal meetings. It became the reference design for a later product bet, precisely because the constraint was honest.",
    ],
    links: [{ label: "Sample notes", href: "https://example.com" }],
  },
]
