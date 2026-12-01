# Portfolio

A multi-page site for an AI engineer. Edit your details in [`content/site.ts`](content/site.ts). The pages read that file, so you can change your name, bio, experience, and projects without touching the layout.

## Run locally

```bash
npm install
npm run dev
```

## Update your information

Open `content/site.ts` and replace the sample profile, skills, experience, and projects.

- Each project needs a unique `slug`. Its page is `/projects/<slug>`.
- Set `featured` to `true` to show a project on the home page.
- To add a resume, put a PDF at `public/resume.pdf` and set `resumeUrl` to `"/resume.pdf"`.
- When you have a domain, set `siteUrl` (for example `"https://example.com"`).

## Deploy

This is a Next.js app. Import the repository on Vercel when the draft is ready.
