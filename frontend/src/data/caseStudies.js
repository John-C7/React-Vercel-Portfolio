// Architecture case studies, opened from the flagship cards, the command menu and the terminal.
//
// Rules for this file:
//  - Every number names what it was measured on (`on`) and where it comes from (`source`).
//  - A private project has `visibility: "private"` and no link to its repository.
//  - Personal projects and research only. Employer work is a line in content.js, never a case study.
//  - `tests/unit/content.test.mjs` enforces the first two, and CI runs it.
//
// diagram.nodes sit on a grid of rows. `x` is the centre and `w` the width, both as a fraction of the
// drawing, so one description renders wide on a desktop and narrow on a phone.

export const caseStudies = [
  {
    id: "ocr-llm",
    aliases: ["ocr", "handwriting", "digitization"],
    title: "Handwritten Document Digitization",
    visibility: "public",
    status: "Published, still evolving",
    tagline: "Two papers, then a 17 MB model that out-reads a 334M one on characters.",
    problem:
      "The published system put four OCR engines to a vote and let an LLM repair the result. The rebuild asks a harder question: how much of that can one small model do on a laptop CPU? A custom PyTorch Conformer-CTC now does most of the reading, and the vote is there to catch what it misses.",
    diagram: {
      label: "Handwriting recognition architecture",
      rows: 5,
      nodes: [
        { id: "page", row: 0, x: 0.5, w: 0.96, title: "Page to lines", sub: "clean-up, deskew, line detection", detail: "Pages are cleaned and split into lines once. Every engine reads the same crops, so their answers line up." },
        { id: "conf", row: 1, x: 0.26, w: 0.46, title: "Conformer-CTC v4.1", sub: "PyTorch to ONNX, 17 MB", detail: "A custom Conformer with rotary positions, pretrained on IAM, Bentham, RIMES and synthetic lines, then fine-tuned on real English handwriting.", tone: "accent" },
        { id: "paddle", row: 1, x: 0.76, w: 0.44, title: "PP-OCRv6", sub: "second opinion", detail: "The strongest off-the-shelf engine in these tests. Tesseract and EasyOCR still run, but carry no weight in the default vote." },
        { id: "rover", row: 2, x: 0.5, w: 0.96, title: "ROVER v3 vote", sub: "align, null votes, lexicon bonus", detail: "Aligns the hypotheses word by word, lets \"no word here\" win, and gives each word a calibrated confidence." },
        { id: "cache", row: 3, x: 0.26, w: 0.46, title: "Writer cache", sub: "SQLite WAL, per writer", detail: "Learns one writer's vocabulary and confusions across a notebook. It can rescue a doubtful word but never overwrites a confident one." },
        { id: "llm", row: 3, x: 0.76, w: 0.44, title: "LLM correction", sub: "optional, flagged words only", detail: "May only touch flagged words, and may not change numbers, dates or proper nouns. Every edit is logged." },
        { id: "review", row: 4, x: 0.5, w: 0.96, title: "Human review and export", sub: "searchable PDF, ALTO, PAGE XML", detail: "A reviewer's decision beats every model. Exports include searchable PDF, ALTO and PAGE XML." },
      ],
      edges: [
        ["page", "conf"], ["page", "paddle"], ["conf", "rover"], ["paddle", "rover"],
        ["rover", "cache"], ["rover", "llm"], ["cache", "review"], ["llm", "review"],
      ],
    },
    decisions: [
      { choice: "A small CTC model instead of a large decoder", why: "It runs on a laptop CPU at about 85 ms a line, and CTC output stays tied to what is on the page.", cost: "The larger TrOCR still gets more whole words right on IAM." },
      { choice: "More data before more architecture", why: "Trained on IAM alone, the same model stayed at 12.6% character error. Pretraining on four datasets took it to 4.84%, and only then did a better v4.1 design reach 4.32%.", cost: "A longer, two-stage training run on a GPU." },
      { choice: "Constrain the LLM", why: "Correction is limited to flagged words, with numbers and names protected and an audit trail.", cost: "It fixes less than free rewriting would. Its gain on the new pipeline hasn't been measured yet." },
      { choice: "Keep the negative results", why: "The first v4 design failed to learn until one normalisation layer was replaced, and an n-gram rescorer made things worse. Both are written up in the repository.", cost: "" },
    ],
    metrics: [
      { value: "4.32%", label: "character error rate, Conformer-CTC v4.1", on: "IAM test, 2,915 lines", source: "docs/findings.md" },
      { value: "4.16%", label: "character error rate, v4.1 and PP-OCRv6 voting", on: "100-line IAM test subset", source: "docs/findings.md" },
      { value: "2.37×", label: "faster with the writer cache, same accuracy", on: "one 6-page, single-writer test", source: "docs/findings.md" },
    ],
    table: {
      caption: "Conformer-CTC v4.1 against a fine-tuned 334M-parameter TrOCR. Lower is better.",
      head: ["Test set", "Conformer-CTC v4.1", "TrOCR"],
      rows: [
        ["IAM, 2,915 lines, characters", "4.32%", "5.24%"],
        ["IAM, 2,915 lines, words", "14.95%", "13.00%"],
        ["Hard-ASCII, 200 synthetic lines, characters", "0.34%", "28.27%"],
      ],
      best: [1, 2, 1],
      note: "One training run of the 17 MB INT8 model, December 2026 (docs/findings.md). TrOCR wins on whole words on IAM. Hard-ASCII is a synthetic stress set for dates, codes and symbols, in a style the Conformer also trained on; its score here joins punctuation to words. Bentham has only been measured with v3: 2.95% against 3.88% for TrOCR.",
    },
    more: "The papers report the first system on its own test set: character error fell from 15% to 7% with the ensemble and to 5% with LLM correction, and word error from 25% to 8%. Those numbers and the ones above come from different systems and data, so they can't be compared directly.",
    stack: ["Python", "PyTorch", "ONNX", "FastAPI", "SQLite", "PaddleOCR", "React"],
    links: [
      { label: "Code", href: "https://github.com/John-C7/Document-Digitization-OCR-LLM", kind: "github" },
      { label: "JOITS paper", href: "https://matjournals.net/engineering/index.php/JOITS/article/view/1367", kind: "paper" },
      { label: "ACN paper", href: "https://digitalxplore.org/proceeding.php?pid=3076", kind: "paper" },
    ],
  },
  {
    id: "lastseen",
    aliases: ["home-inventory-agent", "inventory", "home-inventory"],
    title: "lastseen",
    visibility: "public",
    status: "Working, used locally",
    tagline: "A home inventory where git is the database.",
    problem:
      "\"Where did I last see it?\" is a question about history, and most inventory apps only keep the present. lastseen records every sighting, trip and correction as a commit in a private git repository, then answers from a fast projection. The history is the product: any answer can point at the commit it came from.",
    diagram: {
      label: "lastseen architecture",
      rows: 4,
      nodes: [
        { id: "web", row: 0, x: 0.17, w: 0.3, title: "Web app", sub: "React, 2D floor plan", detail: "A React and TypeScript dashboard with its own design system. The floor plan is plain SVG and glows where an item probably is." },
        { id: "http", row: 0, x: 0.5, w: 0.3, title: "Agent HTTP API", sub: "briefing, tools, call", detail: "The same tools over localhost HTTP, for agents that don't speak MCP." },
        { id: "mcp", row: 0, x: 0.83, w: 0.3, title: "MCP server", sub: "stdio, JSON-RPC 2.0", detail: "Read-only tools answer directly. Writes take two steps: preview returns a single-use token, apply makes one commit." },
        { id: "guard", row: 1, x: 0.335, w: 0.63, title: "Local-only guard", sub: "host check and write header", detail: "Only local host names get an answer, and every write needs a custom header, so another web page can't change your home." },
        { id: "world", row: 2, x: 0.5, w: 0.96, title: "World service", sub: "validation, locator, search, undo", detail: "Every read and write goes through one service. The locator is a pure function: recency, habits and \"checked, not there\" become a probability for each place.", tone: "accent" },
        { id: "git", row: 3, x: 0.25, w: 0.46, title: "Git repository", sub: "source of truth", detail: "YAML and append-only JSONL, one commit per change. Undo appends a retraction, so nothing is ever deleted." },
        { id: "sqlite", row: 3, x: 0.77, w: 0.42, title: "SQLite projection", sub: "disposable, fast reads", detail: "Lists, counts and search read from here. Delete it and it rebuilds from git." },
      ],
      edges: [
        ["web", "guard"], ["http", "guard"], ["mcp", "world"], ["guard", "world"],
        ["world", "git", { label: "1. commit" }], ["world", "sqlite", { label: "2. project" }], ["git", "sqlite", { label: "", dashed: true }],
      ],
    },
    decisions: [
      { choice: "Git first, SQLite second", why: "Diff, blame, backup and a version id for every item come free, and the projection can always be rebuilt.", cost: "Two stores to keep consistent, and each write pays for a git subprocess." },
      { choice: "Undo appends a retraction", why: "A mistaken entry stays visible in history and the log stays append-only.", cost: "Every read has to skip retracted records." },
      { choice: "A probabilistic locator, not a last-known field", why: "A \"not there\" lowers that place and raises the others, so the next guess is better than the last sighting.", cost: "Answers are probabilities, and the interface has to say so." },
      { choice: "Agents preview, then apply", why: "An assistant can't write without a human-readable summary and a token that works once. Delete tools aren't exposed at all.", cost: "Every agent write is two calls." },
      { choice: "No 3D", why: "A 3D view and a photo map were the most code and the slowest tests, while the 2D plan is what gets used. Both were removed.", cost: "Older photo-map history is kept but no longer drawn." },
    ],
    metrics: [
      { value: "376", label: "backend tests, against real git and real SQLite", on: "the repository's own count", source: "README.md" },
      { value: "1 commit", label: "per trip, however many things it moves", on: "one new blob per object", source: "specs/021-events" },
      { value: "~20 ms", label: "per git call, the price of git as the source of truth", on: "the estimate the design was based on", source: "docs/adr/0002" },
    ],
    more: "It also writes LASTSEEN.md, one file that teaches the AI chat on your phone where things are, and imports the journal that comes back as ordinary commits.",
    stack: ["Python", "FastAPI", "Git", "SQLite", "React", "TypeScript", "SVG", "MCP"],
    links: [{ label: "Code", href: "https://github.com/John-C7/home-inventory-agent", kind: "github" }],
  },
  {
    id: "financial-tracker",
    aliases: ["finance", "fintracker", "financial-tracker-management"],
    title: "Financial Tracker",
    visibility: "private",
    status: "Working, local only",
    tagline: "A personal finance command center that never leaves localhost.",
    problem:
      "Money data is the last thing to hand to a third-party dashboard. This one imports bank and broker statements, tracks deposits, funds, loans and goals, compares Indian tax regimes and lets an AI agent help, with every byte staying on 127.0.0.1.",
    diagram: {
      label: "Financial Tracker architecture",
      rows: 4,
      nodes: [
        { id: "ui", row: 0, x: 0.26, w: 0.46, title: "Command Center", sub: "ES modules, SVG charts", detail: "Plain ES modules and hand-drawn SVG charts. No framework, CDN, web font or analytics." },
        { id: "agent", row: 0, x: 0.76, w: 0.44, title: "AI agent", sub: "MCP over HTTP", detail: "Gemini CLI, Claude Desktop and other MCP clients connect to a local endpoint that is read-only by default." },
        { id: "filter", row: 1, x: 0.5, w: 0.96, title: "Security filter", sub: "host check, strict CSP, token, scopes", detail: "Blocks foreign Host headers (DNS rebinding), serves script-src 'self', and checks the agent's token and scopes.", tone: "accent" },
        { id: "import", row: 2, x: 0.17, w: 0.3, title: "Statement import", sub: "CSV, Excel, PDF", detail: "Bank and broker templates, a preview before anything is saved, SHA-256 row deduplication and one-step rollback of a batch." },
        { id: "tax", row: 2, x: 0.5, w: 0.3, title: "Tax engine", sub: "old and new regimes", detail: "Compares the old and new Indian regimes with age slabs, surcharge and marginal relief, and builds an export pack for a CA." },
        { id: "tools", row: 2, x: 0.83, w: 0.3, title: "Agent tools", sub: "redact, confirm, undo", detail: "Identifiers are redacted by default. Bulk and destructive writes start as a dry run and need a confirmation token that works once." },
        { id: "db", row: 3, x: 0.5, w: 0.96, title: "SQLite in WAL mode", sub: "one local file, audit log, snapshots", detail: "Versioned migrations, an audit log for every agent action, and an automatic snapshot before any restore." },
      ],
      edges: [
        ["ui", "filter"], ["agent", "filter"], ["filter", "import"], ["filter", "tax"], ["filter", "tools"],
        ["import", "db"], ["tax", "db"], ["tools", "db"],
      ],
    },
    decisions: [
      { choice: "Local only, by construction", why: "The server binds to 127.0.0.1 and the page's security policy only allows its own origin.", cost: "No sync and no phone access away from the machine." },
      { choice: "No front-end dependencies", why: "With nothing to download there is nothing to audit, and a strict script policy costs nothing.", cost: "Charts, the command menu and state handling are written by hand." },
      { choice: "SQLite over a database server", why: "A backup is one file, and write-ahead logging lets reads carry on during an import.", cost: "One writer at a time, which suits one person." },
      { choice: "Agents are untrusted by default", why: "Read-only mode, scopes, redaction, dry runs, single-use tokens and undo all sit between a model and the ledger.", cost: "Letting an agent write takes deliberate setup." },
    ],
    metrics: [
      { value: "0", label: "CDNs, web fonts, analytics or trackers", on: "the whole front end", source: "the project's README and its security policy" },
      { value: "9", label: "bank, broker and depository statement templates", on: "HDFC to CDSL/NSDL CAS", source: "the project's README" },
      { value: "5 min", label: "life of a single-use token for destructive agent writes", on: "default setting", source: "the project's README" },
    ],
    stack: ["Java 17", "Spring Boot 4", "SQLite", "ES modules", "SVG", "MCP"],
    links: [],
  },
];

export const caseById = Object.fromEntries(caseStudies.map((c) => [c.id, c]));

/** Finds a case study from what a visitor typed: an id, an alias, or the start of either. */
export function findCase(name) {
  const q = name.trim().toLowerCase().replace(/\s+/g, "-");
  if (!q) return null;
  const names = (c) => [c.id, ...c.aliases, c.title.toLowerCase().replace(/\s+/g, "-")];
  return caseStudies.find((c) => names(c).includes(q)) || caseStudies.find((c) => names(c).some((n) => n.startsWith(q))) || null;
}
