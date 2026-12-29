import { statSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { caseStudies } from "../../src/data/caseStudies.js";
import { featured } from "../../src/data/content.js";

const SHOTS = "screenshots";
const THEMES = ["dark", "light"];
const isMobile = (info) => info.project.name === "mobile";
const drawer = (page) => page.getByRole("dialog", { name: /.+/ }).and(page.locator("dialog.case"));

// Every test also fails on a console error, an uncaught exception or a failed request of our own.
test.beforeEach(async ({ page, baseURL }, info) => {
  const problems = [];
  info.problems = problems;
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(baseURL) && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(async ({}, info) => {
  expect(info.problems, "console errors and failed requests").toEqual([]);
});

/** Loads the page in one theme with motion reduced, so nothing is half-way through an animation. */
async function visit(page, { theme = "dark", path = "/" } = {}) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

/** Loads the page with motion on, whatever the machine running the tests prefers. */
async function visitMoving(page, { theme = "light", path = "/" } = {}) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "no-preference" });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#term-input-hero")).toBeAttached(); // it has typed its first command
}

/** Waits until the page has stopped scrolling and nothing in `selector` is half-way through an animation. */
async function settled(page, selector) {
  await page.locator(selector).evaluate(
    (root) =>
      new Promise((done) => {
        let was = "";
        let same = 0;
        const check = () => {
          const now = [window.scrollY, root.textContent, ...[...root.querySelectorAll("[style]")].map((e) => e.getAttribute("style"))].join();
          // A window that settles with the scroll is running for as long as the page stands still, so only timed ones count.
          const busy = root.getAnimations({ subtree: true }).some((a) => a.playState === "running" && a.timeline instanceof DocumentTimeline);
          same = now === was && !busy ? same + 1 : 0;
          was = now;
          if (same >= 10) done();
          else requestAnimationFrame(check);
        };
        check();
      }),
  );
}

/** A demo's window has landed with its whole title bar in view, right under the header. */
async function landed(page, id) {
  await settled(page, ".bar");
  const gap = await page.locator(`#win-${id}`).evaluate((el) => el.getBoundingClientRect().top - document.querySelector(".bar").getBoundingClientRect().bottom);
  expect(gap, "below the header").toBeGreaterThanOrEqual(0);
  expect(gap, "near the header").toBeLessThan(40);
}

/** On a phone the theme and terminal buttons are inside the menu. */
async function press(page, info, name) {
  if (isMobile(info)) await page.getByRole("button", { name: "Open menu" }).click();
  await (isMobile(info) ? page.locator("#mobile-menu") : page.locator(".bar")).getByRole("button", { name }).click();
}
const opener = (page, title) => page.getByRole("button", { name: new RegExp(`Open the case study.*${title}`) });

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return violations.map(
    (v) =>
      `${v.id}: ${v.help}\n  ${v.nodes
        .map((n) => `${n.target} ${n.any[0]?.message || ""}`)
        .slice(0, 6)
        .join("\n  ")}`,
  );
}

for (const theme of THEMES) {
  test(`page is accessible and fits, ${theme}`, async ({ page }, info) => {
    await visit(page, { theme });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await expect(page.locator(".flag .win")).toHaveCount(4);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-${theme}-top.png` });
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-${theme}-full.png`, fullPage: true });
  });

  for (const c of caseStudies) {
    test(`case study ${c.id} is accessible and fits, ${theme}`, async ({ page }, info) => {
      await visit(page, { theme, path: `/#/case/${c.id}` });
      const d = drawer(page);
      await expect(d.getByRole("heading", { level: 2, name: c.title })).toBeVisible();
      await expect(d.locator(".d-node")).toHaveCount(c.diagram.nodes.length);

      const fit = await d.locator(".case-scroll").evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(fit, "sideways scroll in the drawer").toBeLessThanOrEqual(0);

      // No label may spill out of its box.
      const spill = await d.locator(".d-node").evaluateAll((nodes) =>
        nodes.flatMap((n) => {
          const box = n.querySelector("rect").getBoundingClientRect();
          return [...n.querySelectorAll("text")]
            .filter((t) => {
              const r = t.getBoundingClientRect();
              return r.left < box.left + 2 || r.right > box.right - 2 || r.top < box.top || r.bottom > box.bottom;
            })
            .map((t) => t.textContent);
        }),
      );
      expect(spill, "diagram labels outside their box").toEqual([]);

      expect(await axe(page)).toEqual([]);
      const links = await d.getByRole("link").evaluateAll((as) => as.map((a) => a.href));
      expect(links.length > 0).toBe(c.visibility === "public");
      await page.screenshot({ path: `${SHOTS}/${info.project.name}-${theme}-case-${c.id}.png` });
      await d.locator("#case-numbers").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${SHOTS}/${info.project.name}-${theme}-case-${c.id}-numbers.png` });
    });
  }
}

test("fits a 320 pixel phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await visit(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("a flagship opens from the keyboard, traps focus, and gives it back", async ({ page }) => {
  await visit(page);
  const button = opener(page, "lastseen");
  await button.focus();
  await page.keyboard.press("Enter");
  const d = drawer(page);
  await expect(d.getByRole("heading", { level: 2, name: "lastseen" })).toBeFocused();
  await expect(page).toHaveURL(/#\/case\/lastseen$/);

  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const outside = await page.evaluate(() => {
      const a = document.activeElement;
      return a !== document.body && !a.closest("dialog");
    });
    expect(outside, "focus left the drawer").toBe(false);
  }

  const node = d.locator(".d-node").first();
  await node.focus();
  await page.keyboard.press("Enter");
  await expect(node).toHaveAttribute("aria-pressed", "true");
  await expect(d.locator("figcaption")).toContainText("Web app");

  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(page).not.toHaveURL(/case/);
});

test("Back closes a case study, even after moving to the next one", async ({ page }) => {
  await visit(page);
  await opener(page, "Handwritten Document Digitization").click();
  await drawer(page)
    .getByRole("button", { name: /next case study/i })
    .click();
  await expect(drawer(page).getByRole("heading", { level: 2, name: "lastseen" })).toBeVisible();
  await page.goBack();
  await expect(drawer(page)).toHaveCount(0);
});

test("a shared case-study link closes to a clean address", async ({ page }) => {
  await visit(page, { path: "/#/case/ocr-llm" });
  await page.getByRole("button", { name: "Close case study" }).click();
  await expect(drawer(page)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("");
});

test("Escape closes a shared case-study link, again and again", async ({ page }) => {
  await visit(page, { path: "/#/case/lastseen" });
  await expect(drawer(page).getByRole("heading", { level: 2, name: "lastseen" })).toBeVisible();
  // Nobody has clicked yet, so the browser may close the dialog without asking the page first.
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("");
  await opener(page, "lastseen").click();
  await expect(drawer(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(page).not.toHaveURL(/case/);
});

test("theme toggles and is remembered", async ({ page }, info) => {
  const bar = () => page.locator('meta[name="theme-color"]').evaluateAll((all) => [...new Set(all.map((m) => m.content))]);
  await visit(page, { theme: "dark" });
  expect(await bar()).toEqual(["#0b0d12"]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await press(page, info, "Switch to light theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(bar).toEqual(["#f6f7fb"]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await bar()).toEqual(["#f6f7fb"]);
});

test("skip link and command menu work from the keyboard", async ({ page }, info) => {
  test.skip(isMobile(info), "keyboard journey");
  await visit(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search" });
  await expect(search).toBeFocused();
  expect(await axe(page)).toEqual([]);
  await search.fill("finan");
  await page.screenshot({ path: `${SHOTS}/desktop-dark-command-menu.png` });
  await page.keyboard.press("Enter");
  await expect(drawer(page).getByRole("heading", { level: 2, name: "Financial Tracker" })).toBeVisible();
});

test("terminal completes, filters, prints an architecture and opens a case study", async ({ page }, info) => {
  await visit(page);
  if (isMobile(info)) await press(page, info, "Open terminal");
  else await page.keyboard.press("`");
  const input = page.locator("#term-input-panel");
  await expect(input).toBeFocused();

  await input.fill("case");
  await input.press("Tab");
  await expect(input).toHaveValue("case-study");
  await input.fill("case-study l");
  await input.press("Tab");
  await expect(input).toHaveValue("case-study lastseen");
  // Nothing left to complete, so Tab moves on instead of trapping the visitor.
  await input.press("Tab");
  await expect(input).not.toBeFocused();

  await input.fill("architecture ocr");
  await input.press("Enter");
  await expect(page.locator("#term-dock")).toContainText("ROVER v3 vote");
  expect(await axe(page)).toEqual([]);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-dark-terminal.png` });

  await input.fill("case-study lastseen");
  await input.press("Enter");
  await expect(drawer(page).getByRole("heading", { level: 2, name: "lastseen" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  if (!isMobile(info)) {
    // One Escape closed the case study only; the terminal under it is still there.
    await expect(page.locator("#term-dock")).toHaveClass(/open/);
    await input.fill("projects --filter backend");
    await input.press("Enter");
    await expect(page.getByRole("button", { name: "Backend", exact: true })).toHaveAttribute("aria-pressed", "true");
  }
});

test("mobile menu opens and navigates", async ({ page }, info) => {
  test.skip(!isMobile(info), "small screens only");
  await visit(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .locator("#mobile-menu")
    .getByRole("link", { name: /^Projects/ })
    .click();
  await expect(page.locator("#work-title")).toBeInViewport();
});

test("with motion allowed, content is there without waiting", async ({ page }) => {
  await visitMoving(page);
  await page.locator("#work-lastseen h3").scrollIntoViewIfNeeded();
  await expect(page.locator("#work-lastseen h3")).toBeInViewport();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("the first screen is in place before the script runs, and the script takes it over", async ({ page }) => {
  await page.addInitScript(() => {
    window.shift = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => (window.shift += e.hadRecentInput ? 0 : e.value))).observe({
      type: "layout-shift",
      buffered: true,
    });
  });
  let release;
  const held = new Promise((r) => (release = r));
  await page.route(/\/assets\/.*\.js$/, async (route) => (await held, await route.continue()));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator(".hero .meta")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const places = () =>
    page.evaluate(() =>
      [".hero h1", ".lead", ".hero .btns", ".hero .btns a:last-child", ".meta", ".meta li:last-child", ".hero .terminal", ".hero .term-chip:last-child", ".proof li:last-child"].map((q) => {
        const { left, top, width, height } = document.querySelector(q).getBoundingClientRect();
        return [left, top, width, height].map(Math.round);
      }),
    );
  await page.evaluate(() => (window.before = document.querySelector(".hero h1")));
  const before = await places();
  release();
  await expect(page.locator("#term-input-hero")).toBeAttached();
  await settled(page, ".hero");
  expect(await places()).toEqual(before);
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await page.evaluate(() => window.before === document.querySelector(".hero h1"))).toBe(true);
  expect(await page.evaluate(() => window.shift), "layout shift").toBeLessThan(0.02);
});

const ANCHORS = "about experience education awards research skills contact work more-projects work-ocr-llm work-lastseen work-financial-tracker work-forensiclens work-asl hackathons work-proofgate work-gatehouse";
test("addresses from the old page still lead somewhere, clear of the header", async ({ page }) => {
  test.slow();
  for (const id of ANCHORS.split(" ")) {
    await visitMoving(page, { path: `/#${id}` });
    // The scroll there may be smooth, so ask until it has arrived.
    await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { message: id }).toBeLessThan(400);
    await settled(page, ".bar");
    expect(await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top), id).toBeGreaterThanOrEqual(62);
    await page.goto("about:blank");
  }
});

test("focusing the header doesn't scroll the page, and the Tab key never lands under it", async ({ page }, info) => {
  await visit(page);
  await page.locator("#research").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const y = await page.evaluate(() => window.scrollY);
  for (const control of await page.locator(".bar :is(a, button):visible").all()) {
    await control.focus();
    expect(await page.evaluate(() => window.scrollY)).toBe(y);
  }
  if (isMobile(info)) return;
  await page.getByRole("link", { name: /Read paper/ }).focus();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Shift+Tab");
    const top = await page.evaluate(() => (document.activeElement.closest("main") ? document.activeElement.getBoundingClientRect().top : 60));
    expect(top).toBeGreaterThanOrEqual(60);
  }
});

test("the first screen fits, with the first action on it", async ({ page }, info) => {
  await visit(page, { theme: "light" });
  const bottom = (q) => page.locator(q).evaluate((el) => el.getBoundingClientRect().bottom);
  const height = page.viewportSize().height;
  expect(await bottom(".hero .btns")).toBeLessThan(height);
  if (!isMobile(info)) expect(await bottom(".hero")).toBeLessThanOrEqual(height + 1);
});

test("the header hides what is under it", async ({ page }) => {
  for (const theme of THEMES) {
    await visit(page, { theme });
    const [bar, body] = await page.evaluate(() => [".bar", "body"].map((q) => getComputedStyle(document.querySelector(q)).backgroundColor));
    expect(bar).toBe(body);
    expect(bar).toMatch(/^rgb\(/);
  }
});

test("the prompt in the header follows the reader, and opens the command menu", async ({ page }) => {
  await visit(page);
  const crumb = page.locator(".crumb");
  await expect(crumb).toContainText("You are at ~.");
  for (const [id, path] of [["work-lastseen", "~/work/lastseen"], ["work-proofgate", "~/work/proofgate"], ["research", "~/research"], ["awards", "~/awards"]]) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(crumb).toContainText(path);
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(crumb).toContainText("~/contact");
  await crumb.click();
  await expect(page.getByRole("combobox", { name: "Search" })).toBeFocused();
});

for (const [cmd, id, says] of [["lastseen keys", "lastseen", "checked the desk, not there"], ["read", "ocr-llm", "meet Tom at 4 by the library"], ["gate", "financial-tracker", "would delete 12 rows"]])
  test(`pressing "${cmd}" in the hero runs it in its own window`, async ({ page }) => {
    await visitMoving(page);
    await page.locator(".hero").getByRole("button", { name: cmd, exact: true }).click();
    const win = page.locator(`#win-${id}`);
    await expect(win).toBeFocused();
    await expect(win).toContainText(says, { timeout: 8000 });
    await expect(win).toBeInViewport({ ratio: 0.3 });
    await landed(page, id);
  });

test("typing a command runs its window, with motion off too", async ({ page }) => {
  await visit(page);
  const input = page.locator("#term-input-hero");
  await input.fill("merge");
  await input.press("Enter");
  await expect(page.locator("#win-proofgate")).toBeFocused();
  await expect(page.locator("#win-proofgate")).toContainText("The proof no longer holds");
  await landed(page, "proofgate");
});

test("the terminal types one command by itself, and is done in under two and a half seconds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("#term-input-hero")).toBeAttached({ timeout: 2500 });
  await expect(page.locator(".hero .term-body")).toContainText("cat now.yaml");
  await expect(page.locator(".hero .term-line .c")).toHaveCount(1);
});

test("the terminal's opening text fits without scrolling", async ({ page }) => {
  await visit(page);
  for (const width of [1440, 768, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.locator(".hero .term-body").evaluate((el) => el.scrollHeight - el.clientHeight), `${width}`).toBeLessThanOrEqual(0);
  }
});

test("a window is in its place, whole and solid, once its top is well up the screen", async ({ page }) => {
  await visitMoving(page);
  for (const win of await page.locator(".flag .win").all()) {
    await win.evaluate((el) => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - window.innerHeight * 0.55, behavior: "instant" }));
    await settled(page, ".bar");
    const look = await win.evaluate((el) => [new DOMMatrix(getComputedStyle(el).transform).isIdentity, getComputedStyle(el).opacity]);
    expect(look).toEqual([true, "1"]);
  }
});

test("a case study opens out of its window and goes back into it", async ({ page }) => {
  await visitMoving(page);
  await opener(page, "lastseen").click();
  await expect(drawer(page).getByRole("heading", { level: 2, name: "lastseen" })).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.timeline instanceof DocumentTimeline).length)).toBe(0);
  expect(await axe(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(opener(page, "lastseen")).toBeFocused();
  await expect(page.locator("#win-lastseen")).toHaveJSProperty("style.viewTransitionName", "");
});

test("the page is accessible with motion on", async ({ page }) => {
  await visitMoving(page);
  await settled(page, ".hero");
  expect(await axe(page)).toEqual([]);
});

test("resizing half way down the page stays at the same project", async ({ page }, info) => {
  test.skip(isMobile(info), "a desktop window made narrow");
  await visitMoving(page);
  await page.locator("#work-lastseen").evaluate((el) => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + 60, behavior: "instant" }));
  await settled(page, ".bar");
  await page.setViewportSize({ width: 700, height: 900 });
  await expect
    .poll(() => page.locator("#work-lastseen").evaluate((el) => ((r) => r.top < 64 && r.bottom > 64)(el.getBoundingClientRect())))
    .toBe(true);
});

test("after a resize at the top, a link still leads down the page", async ({ page }, info) => {
  test.skip(isMobile(info), "the links in the header are for wide screens");
  await visitMoving(page);
  await page.setViewportSize({ width: 1200, height: 900 });
  await settled(page, ".bar");
  await page.locator(".bar-nav").getByRole("link", { name: "Projects" }).click();
  await expect.poll(() => page.locator("#work").evaluate((el) => Math.abs(el.getBoundingClientRect().top - 63))).toBeLessThanOrEqual(2);
});

test("the page stands still under the command menu, a case study and the phone menu", async ({ page }, info) => {
  await visitMoving(page);
  await page.locator("#work-lastseen").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await settled(page, ".bar");
  const look = () => page.evaluate(() => [window.scrollY, document.body.clientWidth, getComputedStyle(document.documentElement).overflowY]);
  const [y, width, free] = await look();
  expect(free).toBe("scroll");
  // Pressed from the page: a pointer that finds the last case study still shrinking would scroll by itself to reach the button.
  const steps = [
    [() => page.locator(".crumb").click(), page.locator(".palette")],
    [() => opener(page, "lastseen").evaluate((el) => el.click()), drawer(page)],
    ...(isMobile(info) ? [[() => page.getByRole("button", { name: "Open menu" }).evaluate((el) => el.click()), page.locator("#mobile-menu")]] : []),
  ];
  for (const [open, layer] of steps) {
    await open();
    await expect(layer).toBeVisible();
    await expect.poll(() => layer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    expect(await look(), String(open)).toEqual([y, width, "hidden"]);
    await page.keyboard.press("Escape");
    await expect(layer).toBeHidden();
    await settled(page, ".bar");
    expect(await look(), `after ${open}`).toEqual([y, width, "scroll"]);
  }
});

test("the motion switch at the foot of the page works and is remembered", async ({ page }) => {
  await visitMoving(page);
  await page.locator(".foot").getByRole("button", { name: "Motion" }).click();
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator("#term-input-hero")).toBeAttached();
});

test("nothing is clipped or squeezed at five widths", async ({ page }, info) => {
  test.skip(isMobile(info), "one browser is enough");
  await visit(page);
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await overflow(page), `${width}`).toBeLessThanOrEqual(0);
    // Nothing inside a window or a row may stick out of it, and no button's words may stick out of the button.
    const out = await page.evaluate(() => {
      const bad = [];
      for (const box of document.querySelectorAll(".flag .win, .hero .win, .contact-in .win, .entry, .list li, .part li, .filters, .bar-in"))
        for (const el of box.querySelectorAll("*:not(.sr-only, svg *, .ring)")) {
          const [a, b] = [box.getBoundingClientRect(), el.getBoundingClientRect()];
          if (b.width && b.height && !el.closest(".sr-only") && (b.left < a.left - 1 || b.right > a.right + 1)) bad.push(`${box.className} > ${el.className || el.tagName}`);
        }
      for (const el of document.querySelectorAll("main button, main .btn")) if (el.scrollWidth > el.clientWidth + 1) bad.push(`button ${el.textContent}`);
      return bad;
    });
    expect(out, `${width}`).toEqual([]);
  }
});

test("projects filter, and the row under the pointer is the one in the preview", async ({ page }, info) => {
  await visit(page);
  await page.getByRole("button", { name: "Backend", exact: true }).click();
  await expect(page.locator(".list li")).toHaveCount(3);
  if (isMobile(info)) return;
  await page.locator(".list li").nth(1).hover();
  await expect(page.locator(".preview")).toContainText("github.com/John-C7/Automated-Attendance");
});

test("rows glide from where they stood right before the filter changed", async ({ page }, info) => {
  test.skip(isMobile(info), "a desktop window made narrow");
  await visitMoving(page);
  await page.setViewportSize({ width: 700, height: 900 });
  await page.locator("#more-projects").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await settled(page, ".bar");
  const rows = await page.evaluate(async () => {
    const top = (el) => el.getBoundingClientRect().top - el.parentElement.getBoundingClientRect().top;
    const all = () => [...document.querySelectorAll(".list li")];
    const before = new Map(all().map((el) => [el.dataset.key, top(el)]));
    [...document.querySelectorAll(".filters button")].find((b) => b.textContent === "Backend").click();
    await new Promise((done) => setTimeout(done));
    return all().map((el) => {
      const [glide] = el.getAnimations();
      const from = glide ? new DOMMatrix(glide.effect.getKeyframes()[0].transform).m42 : 0;
      glide?.cancel();
      return [before.get(el.dataset.key), top(el) + from];
    });
  });
  expect(rows).toHaveLength(3);
  for (const [stood, from] of rows) expect(Math.abs(stood - from)).toBeLessThan(1);
});

test("working part: the vote", async ({ page }, info) => {
  await visit(page);
  const toy = page.locator("#win-ocr-llm");
  const say = toy.locator(".say");
  await expect(say).toContainText("meet Tom at 4 by the library");
  const first = toy.locator(".vote-cols li").first();
  await first.getByRole("button").nth(0).click();
  await expect(say).toContainText("The LLM may fix meet");
  // Two readers that saw nothing outvote the word.
  await first.getByRole("button").nth(0).click();
  await first.getByRole("button").nth(1).click();
  await first.getByRole("button").nth(1).click();
  await expect(first).toContainText("no word");
  await expect(say).toContainText("Tom at 4 by the library");
  await expect(say).toContainText("It never gets 4");
  // On a wide screen the seven words stand in seven columns, each row level.
  const chips = await toy.locator(".vote-cols li").evaluateAll((all) =>
    all.map((li) => [...li.querySelectorAll(".read")].map((el) => el.getBoundingClientRect()).map((r) => [Math.round(r.top), Math.round(r.height)])),
  );
  if (!isMobile(info)) for (const pair of chips) expect(pair).toEqual(chips[0]);
  await toy.getByRole("button", { name: "Run" }).click();
  await expect(say).toContainText("meet Tom at 4 by the library");
});

test("working part: the search", async ({ page }) => {
  await visit(page);
  const toy = page.locator("#win-lastseen");
  await expect(toy.locator(".ask")).toContainText("32%");
  await toy.getByRole("button", { name: "Not there" }).click();
  await expect(toy.locator(".ask")).not.toContainText("32%");
  await expect(toy.locator(".log li")).toHaveCount(1);
  await toy.getByRole("button", { name: "Undo" }).click();
  await expect(toy.locator(".log li")).toHaveCount(2);
  await expect(toy.locator(".ask")).toContainText("32%");
  // From the keyboard, no button disappears from under it.
  const undo = toy.getByRole("button", { name: "Undo" });
  await expect(undo).toBeFocused();
  await expect(undo).toHaveAttribute("aria-disabled", "true");
  const found = toy.getByRole("button", { name: "Found them" });
  await found.focus();
  await page.keyboard.press("Enter");
  await expect(toy.locator(".ask")).toContainText("Found");
  await expect(found).toBeFocused();
  await expect(toy.getByRole("button", { name: "Lose them again" })).toBeVisible();
});

test("working part: the gate", async ({ page }) => {
  await visitMoving(page);
  const toy = page.locator("#win-financial-tracker");
  const say = toy.locator(".gate-say");
  await toy.getByRole("button", { name: "Call in from another website" }).click();
  await expect(say).toContainText("Stopped at the host check");
  await toy.getByRole("button", { name: "Read my net worth" }).click();
  await expect(say).toContainText("blacked out");
  await toy.getByRole("button", { name: "Delete 12 rows" }).click();
  await expect(say).toContainText("Nothing has changed yet");
  await toy.getByRole("button", { name: "Confirm" }).click();
  // Nothing on the right changes until the request has been through the last stop.
  await expect(say).toContainText("On its way");
  await expect(toy).toContainText("Ledger: 12 rows");
  await expect(toy.locator(".lines li")).toHaveCount(1);
  await expect(say).toContainText("12 rows deleted");
  await expect(toy).toContainText("Ledger: 0 rows");
  await toy.getByRole("button", { name: "Confirm" }).click();
  await expect(say).toContainText("already been used");
  await toy.getByRole("button", { name: "Read my net worth" }).click();
  await expect(say).toContainText("blacked out");
  await toy.getByRole("button", { name: "Undo" }).focus();
  await page.keyboard.press("Enter");
  await expect(toy).toContainText("Ledger: 12 rows");
  await expect(toy.getByRole("button", { name: "Undo" })).toBeFocused();
});

test("working part: the merge gate", async ({ page }) => {
  await visitMoving(page);
  const toy = page.locator("#win-proofgate");
  const say = toy.locator(".gate-say");
  const fix = toy.getByRole("button", { name: "Fix it and send again" });
  await expect(fix).toHaveAttribute("aria-disabled", "true");
  await toy.getByRole("button", { name: "Rename a field" }).click();
  await expect(say).toContainText("Merged");
  await toy.getByRole("button", { name: "Cancel orders in batches" }).click();
  await expect(say).toContainText("refunded twice");
  await expect(toy.locator(".commits li")).toHaveCount(3);
  await fix.click();
  await expect(say).toContainText("Merged");
  await expect(toy.locator(".commits li")).toHaveCount(4);
  await expect(fix).toBeFocused();
});

test("every point about a flagship is on the page", async ({ page }) => {
  await visit(page);
  for (const f of featured) for (const p of f.points) await expect(page.locator(`#work-${f.id} .points`)).toContainText(p);
  await expect(page.locator("#work-ocr-llm")).toContainText("still better on whole words");
});

test("nothing is asked of another server", async ({ page, baseURL }) => {
  const away = [];
  page.on("request", (r) => !r.url().startsWith(baseURL) && !r.url().startsWith("data:") && away.push(r.url()));
  await visit(page);
  await page.waitForLoadState("networkidle");
  expect(away).toEqual([]);
});

/** Draws a quick stroke with the mouse, and says how many of the comet's pixels are painted. */
async function flick(page, from = [300, 300], to = [700, 420]) {
  await page.mouse.move(...from);
  await page.mouse.move(...to, { steps: 12 });
  return painted(page);
}
const painted = (page) =>
  page.evaluate(() => {
    const c = document.querySelector(".comet-layer canvas");
    return c ? c.getContext("2d").getImageData(0, 0, c.width, c.height).data.filter((v, i) => i % 4 === 3 && v).length : null;
  });

test("a comet follows the pointer, and is gone once it rests", async ({ page }, info) => {
  test.skip(isMobile(info), "for a mouse");
  for (const theme of THEMES) {
    await visitMoving(page, { theme });
    await expect.poll(() => flick(page)).toBeGreaterThan(200);
    await page.screenshot({ path: `${SHOTS}/desktop-${theme}-comet.png` });
    await expect.poll(() => painted(page)).toBe(0);
  }
  // It never takes a press meant for the page.
  await page.locator(".hero").getByRole("link", { name: "See my projects" }).click();
  await expect(page).toHaveURL(/#work$/);
});

test("the comet is over an open case study too", async ({ page }, info) => {
  test.skip(isMobile(info), "for a mouse");
  await visitMoving(page);
  await flick(page);
  await opener(page, "lastseen").click();
  await expect(drawer(page).getByRole("heading", { level: 2, name: "lastseen" })).toBeFocused();
  await expect.poll(() => flick(page)).toBeGreaterThan(200);
  // Nothing says what is painted on top, so let the layer take presses for a moment and ask what is there.
  const top = await page.evaluate(() => {
    const layer = document.querySelector(".comet-layer");
    layer.style.pointerEvents = "auto";
    const hit = layer.contains(document.elementFromPoint(700, 420));
    layer.style.pointerEvents = "";
    return hit;
  });
  expect(top).toBe(true);
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
});

test("the comet can be turned off, and stays off", async ({ page }, info) => {
  test.skip(isMobile(info), "for a mouse");
  await visitMoving(page);
  await flick(page);
  const button = page.getByRole("button", { name: "Comet cursor" });
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".comet-layer")).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#term-input-hero")).toBeAttached();
  expect(await flick(page)).toBe(null);
  await page.getByRole("button", { name: "Comet cursor" }).click();
  await expect.poll(() => flick(page)).toBeGreaterThan(200);
});

test("there is no comet with motion off, nor on a touch screen", async ({ page }, info) => {
  await (isMobile(info) ? visitMoving : visit)(page);
  if (isMobile(info)) await page.locator(".lead").tap();
  else expect(await flick(page)).toBe(null);
  await expect(page.locator(".comet-layer")).toHaveCount(0);
  await expect(page.locator(".comet-switch")).toBeHidden();
});

/* Pictures for a person to look at. */
for (const theme of THEMES)
  test(`captures, ${theme}`, async ({ page }, info) => {
    test.slow();
    const file = (name) => `${SHOTS}/captures/${info.project.name}-${theme}-${name}.png`;
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "no-preference" });
    await page.goto("/");
    for (const ms of [0, 500, 1000, 2500]) {
      if (ms) await page.waitForTimeout(ms === 2500 ? 1500 : 500);
      await page.screenshot({ path: file(`hero-${ms}`) });
    }
    for (const id of ["ocr-llm", "lastseen", "financial-tracker", "proofgate"]) {
      const row = page.locator(`#work-${id}`);
      const win = page.locator(`#win-${id}`);
      // The window coming in: its top at the foot of the screen, then a tenth higher each time.
      for (const at of [0.95, 0.8, 0.6]) {
        await win.evaluate((el, k) => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - window.innerHeight * k, behavior: "instant" }), at);
        await settled(page, ".bar");
        await page.screenshot({ path: file(`${id}-enter-${at * 100}`) });
      }
      await win.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await win.getByRole("button", { name: /^Run/ }).click();
      for (const ms of [300, 1000, 4000]) {
        await page.waitForTimeout(ms === 300 ? 300 : ms === 1000 ? 700 : 3000);
        await win.screenshot({ path: file(`${id}-run-${ms}`) });
      }
      await row.screenshot({ path: file(`${id}-row`) });
    }
    for (const id of ["hackathons", "more-projects", "research", "about", "skills", "contact"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await settled(page, `#${id}`);
      await page.locator(`#${id}`).screenshot({ path: file(id) });
    }
    // The window growing into its case study.
    await opener(page, "lastseen").scrollIntoViewIfNeeded();
    await opener(page, "lastseen").click();
    for (const ms of [60, 180, 600]) {
      await page.waitForTimeout(ms === 60 ? 60 : ms === 180 ? 120 : 420);
      await page.screenshot({ path: file(`case-open-${ms}`) });
    }
  });

test("video of a slow scroll", async ({ browser, baseURL }, info) => {
  test.setTimeout(120_000);
  const { viewport, isMobile: phone, hasTouch } = info.project.use;
  const context = await browser.newContext({
    baseURL,
    viewport,
    isMobile: phone,
    hasTouch,
    reducedMotion: "no-preference",
    recordVideo: { dir: `${SHOTS}/video/${info.project.name}`, size: viewport },
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#term-input-hero")).toBeAttached();
  await page.evaluate(
    () =>
      new Promise((done) => {
        const step = () => {
          window.scrollBy({ top: 12, behavior: "instant" });
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) done();
          else requestAnimationFrame(step);
        };
        step();
      }),
  );
  await expect(page.locator(".foot")).toBeInViewport();
  const video = page.video();
  await context.close();
  expect(statSync(await video.path()).size).toBeGreaterThan(100_000);
});

test("metadata, structured data and the no-JS page", async ({ page, request }) => {
  await visit(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://john-charles.vercel.app/");
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
  expect(graph[0]["@type"]).toBe("Person");
  expect((await request.get("/og.png")).ok()).toBe(true);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  const html = await (await request.get("/")).text();
  expect(html).not.toContain("__");
  expect(html).toContain("<noscript>");
});
