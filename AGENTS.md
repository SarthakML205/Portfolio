<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Versioning

Every change that reaches production is a release. Follow `VERSIONS.md`:

- Bump `version` in `package.json` (semver) and add a `CHANGELOG.md` entry.
- Tag the release commit `vX.Y.Z` and push the tag.
- Alias the production deployment to `sarthak-portfolio-vX-Y-Z.vercel.app` and record it in the `VERSIONS.md` table.
- Never move or delete an existing tag or version alias; those are the rollback points.
