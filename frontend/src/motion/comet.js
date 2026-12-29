import { run } from "./ticker.js";

export const FINE = "(hover: hover) and (pointer: fine)"; // a mouse or a trackpad; also in overlays.css

const PRESSABLE = "a, button, summary, label, .piece, .chance, .d-node";
const WRITABLE = "input, textarea";
const TAIL_MS = 420; // how long a point of the tail lives
const MAX_POINTS = 80;
const MAX_SPARKS = 70;

/** "#8b6cff" as [139, 108, 255]. */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16));

/** The tail as strokes, oldest first: thinner, fainter and further into the second colour towards its tip. */
export function tail(points, now) {
  return points.slice(1).map((to, i) => {
    const life = Math.min(1, Math.max(0, 1 - (now - to.t) / TAIL_MS)); // 1 at the head, 0 at the tip
    const along = (i + 1) / points.length;
    return { from: points[i], to, life, along, width: 1 + 7 * life * along };
  });
}

/** Starts the comet and returns what ends it. */
export function comet() {
  const root = document.documentElement;
  const layer = document.createElement("div");
  layer.className = "comet-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("popover", "manual"); // the top layer, where dialogs are
  layer.innerHTML = '<canvas></canvas><i class="comet-ring"></i><i class="comet-dot"></i>';
  const [canvas, ring, dot] = layer.children;
  const ctx = canvas.getContext("2d");
  let points = []; // {x, y, t}
  let sparks = []; // {x, y, vx, vy, t, life, r, k}
  const at = { x: 0, y: 0 };
  const ringAt = { x: 0, y: 0 };
  let last = null; // the last move, for its speed
  let dpr = 1;
  let colours;
  let light;
  let theme; // the one the colours are from
  let under = null; // the dialog the layer was last put on top of
  let sleep = null; // stops the frames, while there are any

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };

  const mix = (k, alpha) => {
    const [a, b] = colours;
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")} / ${alpha})`;
  };
  const disc = (x, y, r, fill) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  function draw(now, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    // Every stroke twice: a wide soft glow, then its bright core. Flat ends, because round ones would overlap into beads.
    for (const s of tail(points, now)) {
      ctx.beginPath();
      ctx.moveTo(s.from.x, s.from.y);
      ctx.lineTo(s.to.x, s.to.y);
      ctx.strokeStyle = mix(1 - s.life, 0.16 * s.life);
      ctx.lineWidth = s.width * 3;
      ctx.stroke();
      ctx.strokeStyle = mix(1 - s.life, (light ? 0.75 : 0.9) * s.life * s.along);
      ctx.lineWidth = s.width;
      ctx.stroke();
    }
    const step = dt / 16.7; // speeds below are for sixty frames a second
    const drag = 0.94 ** step;
    for (const s of sparks) {
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.vx *= drag;
      s.vy = s.vy * drag + 0.02 * step;
      const left = Math.min(1, 1 - (now - s.t) / s.life);
      disc(s.x, s.y, s.r * left, mix(s.k, left * 0.9));
    }
    const head = points[points.length - 1];
    if (head) {
      const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 18);
      glow.addColorStop(0, mix(0, light ? 0.35 : 0.5));
      glow.addColorStop(1, mix(0, 0));
      disc(head.x, head.y, 18, glow);
    }
  }

  const frame = (now, dt) => {
    points = points.filter((p) => now - p.t < TAIL_MS);
    sparks = sparks.filter((s) => now - s.t < s.life);
    const pull = 1 - 0.82 ** (dt / 16.7); // the ring trails a little behind the dot
    ringAt.x += (at.x - ringAt.x) * pull;
    ringAt.y += (at.y - ringAt.y) * pull;
    ring.style.transform = `translate(${ringAt.x}px, ${ringAt.y}px)`;
    dot.style.transform = `translate(${at.x}px, ${at.y}px)`;
    draw(now, dt);
    const busy = points.length + sparks.length > 0 || Math.hypot(at.x - ringAt.x, at.y - ringAt.y) > 0.3;
    if (!busy) sleep = null;
    return busy;
  };
  const wake = () => {
    if (!colours || theme !== root.dataset.theme) dress();
    sleep ??= run(frame);
  };
  const dress = () => {
    theme = root.dataset.theme;
    const css = getComputedStyle(root);
    colours = [rgb(css.getPropertyValue("--accent")), rgb(css.getPropertyValue("--accent-2"))];
    light = theme !== "dark";
  };

  /** Keeps the layer over an open dialog: whatever was put in the top layer last is on top. */
  const surface = () => {
    const open = [...document.querySelectorAll("dialog[open]")].pop() || null;
    if (layer.isConnected && open === under) return;
    under = open;
    if (!layer.isConnected) {
      document.body.append(layer);
      resize();
    } else layer.hidePopover?.();
    layer.showPopover?.();
  };

  const spark = (angle, speed, life, r) => {
    if (sparks.length < MAX_SPARKS) sparks.push({ x: at.x, y: at.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, t: performance.now(), life, r, k: Math.random() });
  };
  const drawn = (e) => e.pointerType === "mouse" || e.pointerType === "pen";

  const onMove = (e) => {
    if (!drawn(e)) return;
    const now = performance.now();
    at.x = e.clientX;
    at.y = e.clientY;
    if (!last) Object.assign(ringAt, at);
    surface();
    // Several moves can arrive as one, and a fast flick needs them all for a smooth tail.
    const all = e.getCoalescedEvents?.() || [];
    for (const p of all.length ? all : [e]) points.push({ x: p.clientX, y: p.clientY, t: now });
    points = points.slice(-MAX_POINTS);
    if (last) {
      const [dx, dy] = [at.x - last.x, at.y - last.y];
      const speed = Math.hypot(dx, dy) / Math.max(1, now - last.t); // pixels a millisecond
      for (let i = speed > 0.6 ? Math.min(3, Math.floor(speed)) : 0; i > 0; i--)
        spark(Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.6, 380 + Math.random() * 420, 0.8 + Math.random() * 1.8);
    }
    last = { ...at, t: now };
    root.classList.add("comet-in");
    const el = e.target instanceof Element ? e.target : null;
    const writing = el?.closest(WRITABLE);
    ring.classList.toggle("write", Boolean(writing));
    ring.classList.toggle("press", !writing && Boolean(el?.closest(PRESSABLE)));
    // The light on a window's edge and on the hero's grid.
    for (const lit of [el?.closest(".win"), el?.closest(".hero")?.querySelector(".lit")]) {
      if (!lit) continue;
      const box = lit.getBoundingClientRect();
      lit.style.setProperty("--mx", `${at.x - box.left}px`);
      lit.style.setProperty("--my", `${at.y - box.top}px`);
    }
    wake();
  };
  const onDown = (e) => {
    if (!drawn(e) || !last) return;
    ring.classList.add("down");
    for (let i = 0; i < 14; i++) spark((i / 14) * Math.PI * 2 + Math.random() * 0.4, 1.4 + Math.random() * 1.8, 450 + Math.random() * 300, 1 + Math.random() * 1.6);
    wake();
  };
  const onUp = () => ring.classList.remove("down");
  const leave = () => {
    root.classList.remove("comet-in");
    last = null;
  };
  const onOut = (e) => e.relatedTarget || leave();

  const quiet = new AbortController();
  const listen = { passive: true, signal: quiet.signal };
  root.classList.add("comet");
  document.addEventListener("pointermove", onMove, listen);
  document.addEventListener("pointerdown", onDown, listen);
  document.addEventListener("pointerup", onUp, listen);
  document.addEventListener("pointercancel", onUp, listen);
  document.addEventListener("pointerout", onOut, listen);
  window.addEventListener("blur", leave, listen);
  window.addEventListener("resize", resize, listen);
  return () => {
    quiet.abort();
    sleep?.();
    root.classList.remove("comet", "comet-in");
    layer.remove();
  };
}
