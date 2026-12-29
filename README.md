# Portfolio

The source of [john-charles.vercel.app](https://john-charles.vercel.app/): a single page laid out as a workspace. Each main project is a quiet window with a small model of its idea running inside, and the terminal at the top drives them all. Built with Preact and Vite. Preact is its only runtime dependency.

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
caseStudies.js ───► CaseStudy.jsx ─► Diagram.jsx
places.js ─────────► header prompt, window titles, commands
```

- **Paths.** `places.js` lists every part of the page as a folder path, in page order. The header's prompt, the window titles and the section labels all read from it, and it names the command that starts each window.
- **The windows** hold toy models: a vote on a line of handwriting, a search for lost keys, a gate in front of a ledger and a merge gate. Their logic is in `src/toys`, apart from the page and tested there. `components/Window.jsx` is the frame.
- **The terminal** in the hero and the panel behind the `` ` `` key share one session. A command that runs a demo scrolls to its window and starts it there.
- **Case studies** open out of their window with a view transition where the browser has it, and fade in elsewhere (`motion/morph.js`).
- **Motion** follows the system's reduced motion setting, and has a switch at the foot of the page. With it off, everything stands in its final state. All frame work shares one loop, `motion/ticker.js`, which stops when nothing moves.
- **The comet** behind the pointer is drawn on one canvas over the page (`motion/comet.js`). It is there for a mouse or trackpad with motion on, sleeps when the pointer rests, and has its own switch in the header.
- **Type** is Space Grotesk, Inter and JetBrains Mono, cut down to the letters the page needs and served from `public/fonts` under their [open licence](frontend/public/fonts/OFL.txt). The page asks no other server for anything.
- A case study has its own address, such as `/#/case/lastseen`, so it can be shared and the Back button closes it.
- Diagrams are data. One description gives a wide drawing on a desktop and a narrow one on a phone.
- Keys: `Ctrl`/`⌘` + `K` or `/` opens the command menu, and `` ` `` opens the terminal.

## Test it

```bash
npm test                              # content rules, commands, colour contrast, toys, the comet
npx playwright install chromium       # once
npm run build && npm run test:e2e     # browser tests on desktop and phone sizes
npm run og                            # redraw the sharing image, public/og.png
```

The browser tests check both themes with axe, keyboard use, sideways overflow, console errors and that every diagram label fits its box, and they try each window. CI runs all of it on each pull request, saves screenshots and a video, and runs Lighthouse against the build and the live site.

## The other site

[john-c7.github.io](https://john-c7.github.io/) is a separate, research-first page with its own design and repository. When it builds, it reads the two data files above, so papers, numbers and projects are written once, here.
