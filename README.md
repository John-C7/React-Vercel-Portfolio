# Portfolio

The source of [john-charles.vercel.app](https://john-charles.vercel.app/): a single page where three systems are drawn as machines that come apart as you scroll. Each has a small working part to try and a full case study. Built with Preact and Vite. Preact is its only runtime dependency.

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
            └─► site/plugin.js      meta tags, JSON-LD, sitemap, no-JS page, first words
caseStudies.js ─┬─► CaseStudy.jsx ─► Diagram.jsx          the flat diagram
                └─► machine/project.js ─► Machine.jsx     the machine
```

- **The machines** come from the same diagrams as the case studies. `machine/project.js` turns rows of nodes into slabs and flattens them to points, with no DOM. `machine/parts.js` holds each part's colour, shape and details. `Machine.jsx` draws it once and then only updates attributes. A new node needs an entry in `parts.js`, and a test says so.
- **The working parts** are toy models. Their logic is in `src/toys`, apart from the page and tested there.
- **Motion** has one switch, in the header. It starts off for visitors who ask for reduced motion. With it off, the machines stand apart and still and nothing is pinned. Switching it, or resizing the window, keeps the reader where they were (`motion/place.js`). All frame work shares one loop, `motion/ticker.js`, which stops when nothing moves.
- **Type** is Archivo, served from `public/fonts` under its [open licence](frontend/public/fonts/OFL.txt). The page asks no other server for anything.

- A case study has its own address, such as `/#/case/lastseen`, so it can be shared and the Back button closes it.
- Diagrams are data. One description gives a wide drawing on a desktop and a narrow one on a phone.
- Keys: `Ctrl`/`⌘` + `K` or `/` opens the command menu, and `` ` `` opens the terminal.

## Test it

```bash
npm test                              # content rules, commands, machine geometry, toys
npx playwright install chromium       # once
npm run build && npm run test:e2e     # browser tests on desktop and phone sizes
npm run og                            # redraw the sharing image, public/og.png
```

The browser tests check both themes with axe, keyboard use, sideways overflow, console errors and that every diagram label fits its box, and they try each machine and working part. CI runs all of it on each pull request, saves screenshots and a video, and runs Lighthouse against the build and the live site.

## The other site

[john-c7.github.io](https://john-c7.github.io/) is a separate, research-first page with its own design and repository. When it builds, it reads the two data files above, so papers, numbers and projects are written once, here.
