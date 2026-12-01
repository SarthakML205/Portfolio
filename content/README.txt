How to update the site
=====================

The pages read the text files in this folder. Add a new .txt file and the
site picks it up. You do not need to edit the React pages.

profile.txt
  Name, role, contact, skills, and the short line on the home page.

story.txt
  The About page. Sections are s1-title / s1-body through s5. Add s6-title
  and s6-body if you need another section.

experience/
  One file per role. Filename can be anything ending in .txt.
  Fields: title, company, dates, location, order, summary, bullets.
  A higher order number appears first. In bullets, a line that starts with
  "- " is a bullet. Any other line is a small heading.

projects/
  One file per project. Fields: title, slug, year, role, tags, github,
  video, featured, summary, order, stack, image.
  featured: yes puts it on the home page and on Works.
  image: a path such as /images/project-quant.jpg. Leave it blank for the dot field.
  video: a direct link to an mp4. Leave it blank if there is no video.
  slug becomes the address /projects/<slug>. Keep it unique.

case-studies/
  One file per write-up. The slug must match the project slug.
  Fields: slug, title, problem, approach, outcome, highlights.
  In highlights, one line is one point on the case study.
  A project with no case study still has a page, using its summary.

achievements/
  One file per card on the home page.
  Fields: title, metric, body, order, icon.
  icon is a path such as /images/icon-rag.jpg.

research/
  One file per note.
  status: coming-soon shows the title on the list and does not open a page.
  status: published opens /research/<slug> and shows summary and body.
  Fields: title, slug, status, summary, order, body.

Example project file:

  title: Example system
  slug: example-system
  year: 2026
  role: AI Engineer
  tags: Python, RAG
  github: https://github.com/SarthakML205/example-system
  video:
  featured: no
  summary: One sentence about what it does.
  order: 10
  stack: Python
