# Versions

Production: https://portfolio-sarthak-80a6.vercel.app

Each release keeps a permanent URL that always serves that exact build.

| Version | Date | Commit | Deployment | Frozen URL |
| --- | --- | --- | --- | --- |
| v1.2.0 | 2026-12-02 | `4e2f973` | `dpl_AdpPZuVgPHREEDvu3wRQfbB6EadP` | https://sarthak-portfolio-v1-2-0.vercel.app |
| v1.1.0 | 2026-12-02 | `eebf27b` | `dpl_EsZ38zkW6goZbRe6xYtXKHDczzZV` | https://sarthak-portfolio-v1-1-0.vercel.app |
| v1.0.0 | 2026-12-01 | `82f1592` | `dpl_DaFjSr4k9B5HFdwVHrCiequaQARq` | https://sarthak-portfolio-v1-0-0.vercel.app |

## Roll back production

Point production at an earlier build. Nothing is rebuilt.

1. Vercel dashboard: open the `portfolio` project, go to Deployments, open the deployment listed above, and choose **Promote to Production** (or use **Instant Rollback** on the current one).
2. Or with the CLI: `vercel promote <deployment-url-or-id>`, or `vercel rollback <deployment-url-or-id>`.

## Rebuild an old version

```bash
git checkout v1.0.0
npm ci
npm run build
```

## Releasing a new version

1. Bump `version` in `package.json` (patch for fixes, minor for features, major for redesigns).
2. Add an entry at the top of `CHANGELOG.md`.
3. Commit, then tag: `git tag -a vX.Y.Z -m "vX.Y.Z" && git push origin vX.Y.Z`.
4. Deploy to production and alias the deployment to `sarthak-portfolio-vX-Y-Z.vercel.app`.
5. Add a row to the table above with the commit and deployment id.
