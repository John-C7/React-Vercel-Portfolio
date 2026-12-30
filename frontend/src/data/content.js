// Single source of truth for everything the site says.
// Edit this file to update the portfolio — components only render it.

export const profile = {
  name: "John Charles JT",
  shortName: "John Charles",
  roles: ["Associate Engineer", "Handwriting OCR Researcher", "Systems Builder"],
  summary:
    "Associate Engineer at IG Group. Outside work I build systems end to end and research handwriting recognition: two published papers, a home inventory with git as its database, and a finance tracker that never leaves localhost.",
  location: "Bangalore, India",
  email: "johncharlesjt2003@gmail.com",
  status: "Associate Engineer @ IG Group",
  // Set to a path in /public (e.g. "/resume/John-Charles-JT-Platform-Enablement-Engineer.pdf") once the PDFs are added.
  resumeUrl: null,
};

export const links = {
  github: "https://github.com/John-C7",
  linkedin: "https://linkedin.com/in/john-charles-jt",
  leetcode: "https://leetcode.com/johnc8",
  kaggle: "https://www.kaggle.com/johnc710",
  codepen: "https://codepen.io/John-Charles-the-scripter",
  notebook: "https://john-c7.github.io/",
};

// Kept short on purpose: the résumé has the detail, and this site is about projects and research.
export const experience = [
  {
    company: "IG Group",
    role: "Associate Engineer",
    period: "Joined Sep 2025",
    lines: [
      "Hands-on experience with AWS, Java and Node.js microservices, Spring Boot and Kafka, handling high-volume requests.",
      "Agentic AI systems experience with Snyk and Wiz auto triage.",
    ],
  },
  {
    company: "Abhiyanta Arka LLP",
    role: "Software Intern",
    period: "Mar 2024 — Sep 2024",
    lines: ["SolidWorks macros, backend automation APIs and website modernization."],
  },
];

export const education = {
  school: "Dayananda Sagar Academy of Technology and Management",
  degree: "B.E. Computer Science and Engineering",
  period: "2021 — 2025",
  score: "CGPA 9.0",
};

// Shown in the Education section under the degree.
export const schooling = [
  { level: "Class 12", school: "Christ Junior College", board: "Karnataka Pre-University Board", period: "2019 — 2021", score: "94.16%" },
  { level: "Class 10", school: "Christ ICSE School", board: "ICSE Board", score: "93.83%" },
];

// Résumé PDFs in public/resume. The first one is the default (hero button, `download` command).
// Restore these entries once the PDFs are placed in public/resume/.
export const resumes = [
  // { key: "platform", label: "Platform Enablement Engineer", file: "John-Charles-JT-Platform-Enablement-Engineer.pdf", href: "/resume/John-Charles-JT-Platform-Enablement-Engineer.pdf" },
  // { key: "java", label: "Java Developer", file: "John-Charles-JT-Java-Developer.pdf", href: "/resume/John-Charles-JT-Java-Developer.pdf" },
];

// Three figures under the hero. Each says what it was measured on.
export const proof = [
  { value: "4.32%", label: "character error for my handwriting model on 2,915 IAM test lines", caseId: "ocr-llm" },
  { value: "2 papers", label: "published in 2025 on handwriting recognition with OCR and LLMs" },
  { value: "376 tests", label: "behind lastseen, run against real git and real SQLite", caseId: "lastseen" },
];

// Flagship systems. Each id has a full case study in caseStudies.js.
// cover: hue drives the generated SVG cover art for each card.
export const featured = [
  {
    id: "ocr-llm",
    title: "Handwritten Document Digitization",
    kicker: "Final-year project · 2 papers · still evolving",
    visibility: "public",
    hue: 190,
    glyph: "ocr",
    summary:
      "It began as two published papers on ensemble OCR with LLM correction. The rebuild centres on a custom PyTorch Conformer-CTC, now 17 MB in INT8 and quick enough for a laptop CPU, checked by a word-level ROVER vote.",
    points: [
      "4.32% character error on 2,915 IAM test lines, against 5.24% for a fine-tuned 334M-parameter TrOCR, which is still better on whole words",
      "A writer cache that learns one person's vocabulary across a notebook",
      "The published system took character error from 15% to 5% on its own test set",
    ],
    stack: ["Python", "PyTorch", "ONNX", "FastAPI", "PaddleOCR", "React"],
    links: [
      { label: "Code", href: "https://github.com/John-C7/Document-Digitization-OCR-LLM", kind: "github" },
      { label: "JOITS paper", href: "https://matjournals.net/engineering/index.php/JOITS/article/view/1367", kind: "paper" },
      { label: "ACN paper", href: "https://digitalxplore.org/proceeding.php?pid=3076", kind: "paper" },
    ],
  },
  {
    id: "lastseen",
    title: "lastseen",
    kicker: "Home inventory · git as the database",
    visibility: "public",
    hue: 160,
    glyph: "plan",
    summary:
      "\"Where did I last see it?\", answered from history. Every sighting and trip is a commit in a private git repository, SQLite is a projection that can be rebuilt from it, and a probabilistic locator ranks where a lost thing is likely to be.",
    points: [
      "A 2D floor plan that glows where the item probably is, and a guided search when it isn't there",
      "A local MCP server and HTTP API, so an assistant can look things up and preview a change before it commits one",
      "LASTSEEN.md: one file that teaches the AI chat on your phone where everything is",
    ],
    stack: ["Python", "FastAPI", "Git", "SQLite", "React", "TypeScript", "MCP"],
    links: [{ label: "Code", href: "https://github.com/John-C7/home-inventory-agent", kind: "github" }],
  },
  {
    id: "financial-tracker",
    title: "Financial Tracker",
    kicker: "Local-first finance · Indian tax engine",
    visibility: "private",
    hue: 210,
    glyph: "ledger",
    summary:
      "A finance command center that runs entirely on 127.0.0.1: statement import with rollback, net worth and cashflow, an old-versus-new Indian tax comparison, and an MCP server that treats every AI agent as untrusted until told otherwise.",
    points: [
      "Spring Boot 4 on SQLite in WAL mode, with a front end that has no dependencies at all",
      "Strict content security policy: no CDN, web font, analytics or outbound call",
      "Agent writes need a scope, a dry run and a single-use token, and can be undone",
    ],
    stack: ["Java 17", "Spring Boot 4", "SQLite", "ES modules", "SVG", "MCP"],
    links: [],
  },
];

// Hackathon podiums, shown side by side under the flagships.
export const hackathonWins = [
  {
    id: "forensiclens",
    title: "ForensicLens",
    kicker: "🥈 2nd Place · TechTonic 2024",
    hue: 32,
    glyph: "forensics",
    summary:
      "A friendly web UI for the Volatility 3 memory-forensics framework. A Django REST backend runs Volatility plugins against memory dumps, stores analysis history, and serves results to a TypeScript front end — no CLI wrangling required.",
    points: [
      "Won 2nd Place in Web Development at TechTonic, a national-level hackathon at DSATM (Jul 2024)",
      "Custom plugins for process listing, deep malfind and VirusTotal reputation lookups",
      "REST API split keeps the analysis engine and UI independently scalable",
    ],
    stack: ["Python", "Django REST", "Volatility 3", "TypeScript"],
    links: [{ label: "Code", href: "https://github.com/John-C7/TechTonic-2B", kind: "github" }],
  },
  {
    id: "asl",
    title: "ASL Recognition",
    kicker: "🥇 1st Place · Hack-A-League 2024",
    hue: 145,
    glyph: "hand",
    summary:
      "Real-time American Sign Language recognition in the browser: MediaPipe hand-landmark tracking feeds a TensorFlow gesture classifier behind a FastAPI inference backend, with a React front end.",
    points: [
      "Won 1st Place at Hack-A-League, a 24-hour hackathon at Global Academy of Technology",
      "Landmark coordinates instead of raw frames keep inference fast and light",
    ],
    stack: ["Python", "MediaPipe", "TensorFlow", "FastAPI", "React"],
    links: [{ label: "Code", href: "https://github.com/H4cktivists/asl-web", kind: "github" }],
  },
];

// Systems that aren't finished. The status line must stay honest: change it when code lands.
export const drawingBoard = [
  {
    title: "proofgate",
    visibility: "private",
    status: "All ten rules of a made-up exchange and four contract invariants are proved, and CI refuses all 35 deliberately bad changes. The merge queue runs in a simulator and is not joined to a live one yet.",
    blurb:
      "Verifiable merge requests: business rules written once in Lean 4, and a merge queue that asks each change for evidence it keeps them, by proof, bounded check or property test.",
    stack: ["Lean 4", "Java", "Python", "Pact contracts"],
  },
  {
    title: "gatehouse",
    visibility: "private",
    status: "Skeleton, local stack and CI in place. Ten milestones specified, none built yet.",
    blurb:
      "An OAuth2 and OpenID Connect identity provider with a gateway and a Kafka event backbone, built in small steps to learn each layer properly.",
    stack: ["Java 25", "Spring Security 7", "Kafka", "Postgres"],
  },
];

export const projects = [
  {
    title: "Verbacity",
    blurb: "Smart-city compass: EV charger finder, bill OCR, Gemini chatbot, parking booking, local news and issue reporting.",
    tags: ["web", "ai"],
    stack: ["React", "Flask", "Gemini"],
    hue: 210,
    code: "https://github.com/John-C7/ECE-Hackathon",
    live: "https://verbacity.vercel.app/",
  },
  {
    title: "No-Rage-Quit Dashboard",
    blurb: "Live tournament dashboard for the 24-hour Game-A-Thon I co-organised at DSATM.",
    tags: ["web"],
    stack: ["React", "CSS"],
    hue: 330,
    code: "https://github.com/John-C7/Hackathon-Dashboard",
    live: "https://noragequit.vercel.app/",
  },
  {
    title: "Web-Tutor",
    blurb: "One-on-one tutoring platform — won Best Report Generation at the Enigma hackathon, JIT.",
    tags: ["web", "backend"],
    stack: ["React", "Node.js", "Docker"],
    hue: 48,
    code: "https://github.com/John-C7/Web-Tutor",
    live: "https://webtutorapp.onrender.com/",
  },
  {
    title: "Automated Attendance",
    blurb: "Face-recognition attendance with face-api.js, a Node.js API and MySQL on AWS RDS.",
    tags: ["backend", "ai"],
    stack: ["React", "Node.js", "MySQL", "AWS RDS"],
    hue: 170,
    code: "https://github.com/John-C7/Automated-Attendance",
  },
  {
    title: "Multiplayer Tic-Tac-Toe",
    blurb: "Real-time two-player game over Socket.IO rooms with a TypeScript React client.",
    tags: ["web", "backend"],
    stack: ["TypeScript", "React", "Socket.IO"],
    hue: 280,
    code: "https://github.com/John-C7/Multiplayer-React-Game-1",
  },
  {
    title: "EV Charging Stations",
    blurb: "R Shiny app mapping EV chargers across India from a Kaggle dataset of station coordinates.",
    tags: ["ai"],
    stack: ["R", "Shiny", "Leaflet"],
    hue: 100,
    code: "https://github.com/John-C7/EV-Charging-Stations",
  },
  {
    title: "Grama Yojane Suchana",
    blurb: "Contributed to a portal keeping farmers updated on Gram Panchayat schemes and news.",
    tags: ["web"],
    stack: ["JavaScript"],
    hue: 20,
    code: "https://github.com/John-C7/grama-yojane-suchana",
  },
];

export const projectFilters = [
  { key: "all", label: "All" },
  { key: "web", label: "Web" },
  { key: "backend", label: "Backend" },
  { key: "ai", label: "AI & Data" },
];

export const research = [
  {
    title: "Comprehensive Study on Digitization of Handwritten Documents using OCR and LLM",
    venue: "Journal of Information Technology and Sciences (JOITS), MAT Journals",
    detail: "Vol. 11, Issue 1",
    date: "Jan 2025",
    isoDate: "2025-01",
    authors: "Priya Nandihal, John Charles JT, Alan Albuquerque, Akhil Pendyala, Chathur B R",
    abstract:
      "A framework that combines CNN-based image restoration, OCR and large language models to recover degraded, fragmented historical documents — denoising the scan, extracting text, then using LLMs to rebuild damaged or missing passages.",
    links: [
      { label: "Read paper", href: "https://matjournals.net/engineering/index.php/JOITS/article/view/1367" },
      { label: "PDF", href: "https://matjournals.net/engineering/index.php/JOITS/article/download/1367/2082" },
    ],
  },
  {
    title: "Implementation of a Handwritten Document Digitization System Using Ensemble OCR and LLM Enhancement",
    venue: "ACN International Conference — DigitalXplore Proceedings",
    detail: "Pondicherry, India · pp. 11–19",
    date: "May 2025",
    isoDate: "2025-05",
    authors: "Dr. Priya Nandihal, John Charles JT, Alan Albuquerque, Akhil Pendyala, Chathur B R",
    abstract:
      "The system itself: a custom RCNN-CTC model trained on IAM, ensembled with EasyOCR, PaddleOCR and Tesseract, then refined by Gemini. CER falls from 15% to 5% and WER from 25% to 8%.",
    links: [
      { label: "Proceedings", href: "https://digitalxplore.org/proceeding.php?pid=3076" },
      { label: "Abstract", href: "https://digitalxplore.org/abstract.php?pdf_id=11461" },
    ],
  },
];

// tier: gold | silver | bronze | award | org — drives the badge colour.
export const achievements = [
  { date: "Mar 2026", tier: "award", title: "Individual Performance Award", org: "IG Group" },
  { date: "Jul 2024", tier: "silver", title: "2nd Place — Web Development", org: "TechTonic National Level Hackathon · DSATM", body: "Built ForensicLens, a web UI and plugin suite for the Volatility 3 memory-forensics framework.", highlight: true },
  { date: "Jun 2024", tier: "org", title: "Organiser — 24-hour Game Dev Hackathon", org: "No-Rage-Quit · DSATM", body: "Co-organised the Game-A-Thon and built its live dashboard." },
  { date: "Feb 2024", tier: "gold", title: "1st Place — Hack-A-League", org: "Global Academy of Technology", body: "24-hour hackathon win with the real-time ASL recognition app." },
  { date: "Feb 2024", tier: "bronze", title: "3rd Place — OpenTechHunt", org: "IISc Bangalore", body: "Cybersecurity and encryption challenge." },
  { date: "Feb 2024", tier: "org", title: "Organiser — Capture the Flag", org: "DSATM", body: "Co-organised and hosted a CTF with 50+ participants." },
  { date: "Dec 2023", tier: "award", title: "Best Report Generation", org: "Enigma Web Dev Hackathon · JIT", body: "Prize for Web-Tutor, a one-on-one tutoring platform." },
];

export const certifications = [
  "AWS Certified Cloud Practitioner",
  "Microsoft Certified: Azure AI Fundamentals",
  "AI Fluency: Frameworks & Foundations — Anthropic",
  "Node.js and MongoDB — Udemy",
  "Python for Data Science — IBM SkillsBuild",
];

export const skills = [
  {
    group: "Languages & Frameworks",
    items: ["Java 8 / 11 / 17 / 21", "Spring Boot", "Spring MVC", "Spring Data JPA", "Hibernate", "Node.js", "JavaScript", "TypeScript", "Python", "FastAPI", "Express", "React"],
  },
  {
    group: "Data & Messaging",
    items: ["Oracle SQL", "PL/SQL", "PostgreSQL", "MySQL", "MongoDB", "Apache Kafka", "Amazon SQS", "Amazon SNS", "SQLite", "Query tuning"],
  },
  {
    group: "Cloud & Platform",
    items: ["AWS Lambda", "API Gateway", "S3", "IAM", "RDS", "EventBridge", "CloudWatch", "Docker"],
  },
  {
    group: "IaC & Delivery",
    items: ["Terraform", "GitLab CI/CD", "Maven", "Git"],
  },
  {
    group: "Testing & Quality",
    items: ["JUnit", "Mockito", "Playwright", "Playwright MCP", "Contract tests", "Postman", "Snyk", "Wiz"],
  },
  {
    group: "AI & Research",
    items: ["PyTorch", "ONNX", "TensorFlow", "OpenCV", "Agentic AI systems", "MCP servers", "Claude Code"],
  },
];

export const nav = [
  { id: "about", label: "About" },
  { id: "work", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "education", label: "Education" },
  { id: "awards", label: "Awards" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
