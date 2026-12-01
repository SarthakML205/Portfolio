# Portfolio

A portfolio for Sarthak Pandey. The home page is the profile and the achievements. Works lists the public systems. Light and dark mode sit in the bottom dock. The resume and video CV render on `/cv`, linked from About and Contact.

## Run locally

```bash
npm install
npm run dev
```

## Update the words

Edit the text files in [`content/`](content/README.txt). A new `.txt` file in `experience`, `projects`, `case-studies`, or `research` shows up on the site without a layout change. The format is written in `content/README.txt`.

- `featured: yes` on a project puts it on the home page.
- `video:` is a direct mp4 link. Leave it blank when there is no demo.
- A case study uses the same `slug` as its project.
- A research note with `status: coming-soon` stays on the list and does not open. `status: published` opens a page.

## Deploy

This is a Next.js app. Import the repository on Vercel when the draft is ready.
