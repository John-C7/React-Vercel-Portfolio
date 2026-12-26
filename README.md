# Portfolio

The source of [john-charles.vercel.app](https://john-charles.vercel.app/): a single page built with Preact and Vite, with three architecture case studies, a command menu and a working terminal. Preact is its only runtime dependency.

## Run it

Needs Node 20.19 or newer.

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173
npm run build      # writes frontend/build
```

## Change what it says

Everything the site says lives in two files. Components only draw it.

| File | Holds |
| --- | --- |
| `frontend/src/data/content.js` | Profile, experience, projects, papers, awards, skills |
| `frontend/src/data/caseStudies.js` | The case studies: diagram, decisions, numbers and their sources |

The structured data for search engines and the page shown without JavaScript are built from the same files.

Two rules, both enforced by `npm test`:

- **Every number names its source** and what it was measured on.
- **Private projects have no code link.** They are shown as case studies with a Private badge.

## How it fits together

```
content.js ─┬─► components          the page
            ├─► hooks/commands.js   the terminal, as plain functions
            └─► site/plugin.js      meta tags, JSON-LD, robots.txt, sitemap, no-JS page
caseStudies.js ─► CaseStudy.jsx ─► Diagram.jsx   data in, SVG out
```

- A case study has its own address, such as `/#/case/lastseen`, so it can be shared and the Back button closes it.
- Diagrams are data. One description gives a wide drawing on a desktop and a narrow one on a phone.
- Keys: `Ctrl`/`⌘` + `K` or `/` opens the command menu, and `` ` `` opens the terminal.

## Test it

```bash
npm test                              # content rules, terminal commands, page setup
npx playwright install chromium       # once
npm run build && npm run test:e2e     # browser tests on desktop and phone sizes
npm run og                            # redraw the sharing image, public/og.png
```

The browser tests check both themes with axe, keyboard use, sideways overflow, console errors and that every diagram label fits its box. CI runs all of it on each pull request, saves screenshots, and runs Lighthouse against the build and the live site.

## The other site

[john-c7.github.io](https://john-c7.github.io/) is a separate, research-first page with its own design and repository. When it builds, it reads the two data files above, so papers, numbers and projects are written once, here.
