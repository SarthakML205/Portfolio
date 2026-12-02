# Changelog

Every release has a git tag (`vX.Y.Z`), a frozen Vercel URL, and an entry here.
See `VERSIONS.md` for the URLs and how to roll back.

## v1.2.0 (2026-12-02)

- The hero is now the Well: a query is tokenized, embedded, and pulled into a language model. The model scores candidate next tokens, softmax turns the scores into probabilities, and the most likely token is fed back in until a short reply is written. A temperature slider recomputes the real softmax.
- Skills is now the Stack: one request travels the production path, and each tool lands in the stage that uses it. Scroll drives the packet on desktop. Replay and Skip to overview are under the diagram.
- Reduced motion shows the finished picture of each, with a written caption.
- No new dependencies. The stack uses the `motion` package already in the project for scroll progress.

## v1.1.0 (2026-12-02)

- Hero: words fall into the gravity well, and the model decodes a reply word by word. Each slot shows the chosen word and two fading runner-ups with their probabilities.
- Home cards: every shipped and public-bench card has a small animated scene.
  - MHADA-Sathi routes a Marathi question across 3 status APIs, 2 database queries and the rest of its tools.
  - Lease extraction links each value back to its page and paragraph.
  - Record Once, Replay Many shows a model-driven discover pass, then a replay with zero LLM calls.
  - The Monte Carlo, sequence-model, portfolio RL and research-council cards draw graphs from their READMEs.
- Only the hovered or most visible card in each rail animates. Off-screen animations pause.
- Stats count up when they scroll into view; "<4 s" gets a ring that fills in four real seconds.
- The dock highlights About, Works or Contact as you scroll the home page.
- The site version is shown in the footer.
- Reduced motion shows every animation as a finished still.

## v1.0.0 (2026-12-01)

- First tagged release: home, works, case studies, about, research, contact and the video CV page.
- Content comes from plain text files under `content/`.
- Black, grey, white and teal theme with light and dark mode.
