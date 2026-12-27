import { statSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { caseStudies } from "../../src/data/caseStudies.js";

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
  await expect(page.locator(".hero .machine")).toHaveCount(3);
}

/** A machine is drawn when it comes near the window. This goes past all of them and back to the top. */
async function drawAll(page) {
  const boxes = page.locator(".flag .machine-box, .contact-trio");
  for (const box of await boxes.all()) {
    await box.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await expect(box.locator(".machine").first()).toBeAttached();
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

/** Waits until nothing in `selector` has changed its drawing for ten frames and no transition is running in it. */
async function settled(page, selector) {
  await page.locator(selector).evaluate(
    (root) =>
      new Promise((done) => {
        const look = () =>
          [window.scrollY, ...[...root.querySelectorAll(".machine .layer, .machine .outline")].map((e) => e.getAttribute("transform") + e.getAttribute("d"))].join();
        let was = "";
        let same = 0;
        const check = () => {
          const now = look();
          const busy = root.getAnimations({ subtree: true }).some((a) => a.playState === "running");
          same = now === was && !busy ? same + 1 : 0;
          was = now;
          if (same >= 10) done();
          else requestAnimationFrame(check);
        };
        check();
      }),
  );
}

/** On a phone the theme, motion and terminal buttons are inside the menu. */
async function press(page, info, name) {
  if (isMobile(info)) await page.getByRole("button", { name: "Open menu" }).click();
  await (isMobile(info) ? page.locator("#mobile-menu") : page.locator(".bar")).getByRole("button", { name }).click();
}
const opener = (page, title) => page.getByRole("button", { name: new RegExp(`Open the case study.*${title}`) });
const labels = (page) => page.locator("#work-ocr-llm .layers li");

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
    await drawAll(page);
    await expect(page.locator(".flag .machine")).toHaveCount(3);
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
  expect(await bar()).toEqual(["#121212"]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await press(page, info, "Switch to light theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(bar).toEqual(["#ffffff"]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await bar()).toEqual(["#ffffff"]);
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
  await press(page, info, "Open terminal");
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
    .getByRole("link", { name: /Projects/ })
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
      [".hero h1", ".lead", ".hero .btns", ".hero .btns a:last-child", ".meta", ".meta li:last-child"].map((q) => {
        const { left, top, width, height } = document.querySelector(q).getBoundingClientRect();
        return [left, top, width, height].map(Math.round);
      }),
    );
  await page.evaluate(() => (window.before = document.querySelector(".hero h1")));
  const before = await places();
  release();
  await expect(page.locator(".hero .machine")).toHaveCount(3);
  await settled(page, ".hero");
  expect(await places()).toEqual(before);
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await page.evaluate(() => window.before === document.querySelector(".hero h1"))).toBe(true);
  expect(await page.evaluate(() => window.shift), "layout shift").toBeLessThan(0.02);
});

const ANCHORS = "about experience education awards research skills contact work more-projects work-ocr-llm work-lastseen work-financial-tracker work-forensiclens work-asl";
test("addresses from the old page still lead somewhere, clear of the header", async ({ page }) => {
  test.slow();
  for (const id of ANCHORS.split(" ")) {
    await visitMoving(page, { path: `/#${id}` });
    // The scroll there may be smooth, so ask until it has arrived.
    await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { message: id }).toBeLessThan(400);
    await settled(page, ".bar");
    expect(await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top), id).toBeGreaterThanOrEqual(59);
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

/** Scrolls to a point in a flagship's pinned stretch, and waits for the machine to settle. */
async function scrollTo(page, id, progress) {
  await page.evaluate(
    ([id, p]) => {
      const t = document.querySelector(`#${id} .track`).getBoundingClientRect();
      const y = window.scrollY + t.top - 60 + p * (t.height - (window.innerHeight - 60));
      window.scrollTo({ top: y, behavior: "instant" });
    },
    [id, progress],
  );
  await expect(page.locator(`#${id} .machine`)).toBeAttached();
  await settled(page, `#${id}`);
}
const topSlab = (page) => page.locator("#work-ocr-llm [data-part=page] .outline").evaluate((el) => el.getBBox().y);

test("scrolling takes a machine apart, names its layers, and puts it back", async ({ page }, info) => {
  test.skip(isMobile(info), "pinned on wide screens only");
  await visitMoving(page);
  await scrollTo(page, "work-ocr-llm", 0);
  const shut = await topSlab(page);
  await expect(labels(page).first()).toHaveCSS("opacity", "0");
  await expect(page.locator("#work-ocr-llm .summary")).toHaveCSS("opacity", "1");

  await scrollTo(page, "work-ocr-llm", 0.95);
  expect(await topSlab(page)).toBeLessThan(shut - 60);
  for (const li of await labels(page).all()) await expect(li).toHaveCSS("opacity", "1");
  await expect(page.locator("#work-ocr-llm .points")).toHaveCSS("opacity", "1");
  await expect(page.locator(".bar")).toBeInViewport();

  await scrollTo(page, "work-ocr-llm", 0);
  expect(Math.abs((await topSlab(page)) - shut)).toBeLessThan(1);
});

test("the page is accessible with motion on, shut, apart and in between", async ({ page }, info) => {
  test.slow();
  await visitMoving(page);
  await settled(page, ".hero");
  expect(await axe(page)).toEqual([]);
  if (!isMobile(info))
    for (const at of [0, 0.44, 0.95]) {
      await scrollTo(page, "work-lastseen", at);
      expect(await axe(page), `at ${at}`).toEqual([]);
    }
  await drawAll(page);
  await settled(page, "main");
  expect(await axe(page)).toEqual([]);
});

test("the packets can only be sent once there is somewhere to run", async ({ page }, info) => {
  test.skip(isMobile(info), "pinned on wide screens only");
  await visitMoving(page);
  const run = page.locator("#work-ocr-llm").getByRole("button", { name: "Run it" });
  await scrollTo(page, "work-ocr-llm", 0.1);
  await expect(run).toHaveAttribute("aria-disabled", "true");
  await expect(run).toHaveAccessibleDescription(/Scroll until the machine is apart/);
  await scrollTo(page, "work-ocr-llm", 0.7);
  await expect(run).toHaveAttribute("aria-disabled", "false");
  await run.click();
  const moving = page.locator('#work-ocr-llm .packet[opacity="1"]');
  await expect(moving.first()).toBeAttached();
  await scrollTo(page, "work-ocr-llm", 0.2);
  await expect(moving).toHaveCount(0);
});

const trackTop = (page, id) => page.locator(`#${id} .track`).evaluate((el) => el.getBoundingClientRect().top);
test("switching motion or resizing half way through a machine stays at that machine", async ({ page }, info) => {
  test.skip(isMobile(info), "pinned on wide screens only");
  await visitMoving(page);
  await scrollTo(page, "work-lastseen", 0.6);
  await press(page, info, "Motion");
  await expect(page.locator("#work-lastseen .pin")).toHaveCSS("position", "static");
  await expect.poll(async () => Math.abs((await trackTop(page, "work-lastseen")) - 60)).toBeLessThan(4);

  await press(page, info, "Motion");
  await expect(page.locator("#work-lastseen .pin")).toHaveCSS("position", "sticky");
  await expect(page.locator("#work-lastseen .machine")).toBeInViewport();

  await scrollTo(page, "work-financial-tracker", 0.5);
  const far = () =>
    page.locator("#work-financial-tracker .track").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (60 - r.top) / (r.height - (window.innerHeight - 60));
    });
  await page.setViewportSize({ width: 1200, height: 760 });
  await expect.poll(async () => Math.abs((await far()) - 0.5)).toBeLessThan(0.02);
});

test("a wide but short window shows the machine apart, its names level with its layers", async ({ page }, info) => {
  test.skip(isMobile(info), "wide screens only");
  await page.setViewportSize({ width: 1280, height: 600 });
  await visitMoving(page);
  const flag = page.locator("#work-lastseen");
  await expect(flag.locator(".pin")).toHaveCSS("position", "static");
  await flag.locator(".machine-box").scrollIntoViewIfNeeded();
  await expect(flag.locator(".machine")).toBeAttached();
  await settled(page, "#work-lastseen");
  const names = await flag.locator(".layers li").evaluateAll((all) => all.map((li) => li.getBoundingClientRect()).map((r) => [r.top, r.bottom]));
  const slabs = await flag.locator(".machine .layer").evaluateAll((all) =>
    all.map((g) => [...g.querySelectorAll(".outline")].map((o) => o.getBoundingClientRect())).map((rs) => [Math.min(...rs.map((r) => r.top)), Math.max(...rs.map((r) => r.bottom))]),
  );
  slabs.reverse(); // drawn from the bottom up, named from the top down
  names.forEach(([top, bottom], i) => {
    const middle = (top + bottom) / 2;
    expect(middle).toBeGreaterThan(slabs[i][0]);
    expect(middle).toBeLessThan(slabs[i][1]);
    if (i) expect(top, `names of layer ${i} overlap the ones above`).toBeGreaterThanOrEqual(names[i - 1][1] - 1);
  });
});

test("a phone is never pinned", async ({ page }, info) => {
  test.skip(!isMobile(info), "small screens only");
  await visitMoving(page);
  await expect(page.locator("#work-ocr-llm .pin")).toHaveCSS("position", "static");
  await expect(labels(page).first()).toHaveCSS("opacity", "1");
});

test("turning motion off shows the machines apart and still, and is remembered", async ({ page }, info) => {
  await visitMoving(page);
  await press(page, info, "Motion");
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator("#work-lastseen .pin")).toHaveCSS("position", "static");
  await expect(labels(page).last()).toHaveCSS("opacity", "1");
});

test("a part explains itself from the keyboard", async ({ page }) => {
  await visit(page);
  const flag = page.locator("#work-lastseen");
  const guard = flag.locator(".layers").getByRole("button", { name: /Local-only guard/ });
  await guard.focus();
  await page.keyboard.press("Enter");
  await expect(guard).toHaveAttribute("aria-pressed", "true");
  await expect(flag.locator(".readout")).toContainText("every write needs a custom header");
  await expect(flag.locator("[data-part=guard]")).toHaveClass(/\bon\b/);
});

test("working part: the vote", async ({ page }, info) => {
  await visit(page);
  const toy = page.locator(".vote");
  await expect(toy.locator(".vote-line")).toContainText("meet Tom at 4 by the library");
  const first = toy.locator(".vote-cols li").first();
  await first.getByRole("button").nth(0).click();
  await expect(first).toContainText("LLM may fix this");
  // Two readers that saw nothing outvote the word.
  await first.getByRole("button").nth(0).click();
  await first.getByRole("button").nth(1).click();
  await first.getByRole("button").nth(1).click();
  await expect(first).toContainText("no word here");
  await expect(toy.locator(".vote-line")).toContainText("Tom at 4 by the library");
  await expect(toy.locator(".vote-cols li").nth(3)).toContainText("Off limits to the LLM");
  // Both readings of a word are the same size, whatever they say, and on a wide screen each row is level.
  const chips = await toy.locator(".vote-cols li").evaluateAll((all) =>
    all.map((li) => [...li.querySelectorAll(".read")].map((el) => el.getBoundingClientRect()).map((r) => [Math.round(r.top), Math.round(r.height)])),
  );
  for (const [a, b] of chips) expect(a[1]).toBe(b[1]);
  if (!isMobile(info)) for (const [a] of chips) expect(a).toEqual(chips[0][0]);
});

test("working part: the search", async ({ page }) => {
  await visit(page);
  const toy = page.locator(".home");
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
  const toy = page.locator(".gate");
  const say = toy.locator(".gate-say");
  await toy.getByRole("button", { name: "Call in from another website" }).click();
  await expect(say).toContainText("Stopped at the host check");
  await toy.getByRole("button", { name: "Read my net worth" }).click();
  await expect(say).toContainText("blacked out");
  await toy.getByRole("button", { name: "Delete 12 rows" }).click();
  await expect(say).toContainText("Nothing has changed yet");
  await toy.getByRole("button", { name: "Confirm" }).click();
  await expect(say).toContainText("12 rows deleted");
  await toy.getByRole("button", { name: "Confirm" }).click();
  await expect(say).toContainText("already been used");
  await toy.getByRole("button", { name: "Undo" }).focus();
  await page.keyboard.press("Enter");
  await expect(toy).toContainText("The ledger: 12 rows");
  await expect(toy.getByRole("button", { name: "Undo" })).toBeFocused();
});

test("nothing is asked of another server", async ({ page, baseURL }) => {
  const away = [];
  page.on("request", (r) => !r.url().startsWith(baseURL) && !r.url().startsWith("data:") && away.push(r.url()));
  await visit(page);
  await page.waitForLoadState("networkidle");
  expect(away).toEqual([]);
});

/* Pictures for a person to look at. */
for (const theme of THEMES)
  test(`captures, ${theme}`, async ({ page }, info) => {
    test.slow();
    const shot = (name) => page.screenshot({ path: `${SHOTS}/captures/${info.project.name}-${theme}-${name}.png` });
    await visitMoving(page, { theme });
    for (const ms of [0, 250, 500, 1500]) {
      await page.waitForTimeout(ms ? 250 : 0);
      if (ms === 1500) await page.waitForTimeout(1000);
      await shot(`hero-${ms}`);
    }
    for (const id of ["work-ocr-llm", "work-lastseen", "work-financial-tracker"]) {
      if (isMobile(info)) {
        for (const at of [0, 0.25, 0.5, 0.75, 1]) {
          await page.locator(`#${id} .machine-box`).scrollIntoViewIfNeeded();
          await expect(page.locator(`#${id} .machine`)).toBeAttached();
          await page.locator(`#${id} .machine-box`).evaluate((el, k) => {
            const r = el.getBoundingClientRect();
            window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - window.innerHeight * (0.92 - 0.4 * k), behavior: "instant" });
          }, at);
          await settled(page, `#${id}`);
          await shot(`${id}-${at * 100}`);
        }
      } else
        for (const at of [0, 0.25, 0.5, 0.75, 1]) {
          await scrollTo(page, id, at);
          await shot(`${id}-${at * 100}`);
        }
      await page.locator(`#${id} .working`).scrollIntoViewIfNeeded();
      await page.locator(`#${id} .toy`).screenshot({ path: `${SHOTS}/captures/${info.project.name}-${theme}-${id}-toy.png` });
    }
    for (const id of ["research", "more", "record", "skills", "contact"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      if (id === "contact") await drawAll(page);
      await settled(page, `#${id}`);
      await page.locator(`#${id}`).screenshot({ path: `${SHOTS}/captures/${info.project.name}-${theme}-${id}.png` });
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
  await expect(page.locator(".hero .machine")).toHaveCount(3);
  await settled(page, ".hero");
  // What the camera should see on the way: each machine first shut, later apart.
  const seen = await page.evaluate(
    () =>
      new Promise((done) => {
        const flags = [...document.querySelectorAll(".flag")];
        const seen = Object.fromEntries(flags.map((f) => [f.id, { shut: false, apart: false }]));
        const step = () => {
          for (const f of flags) {
            const run = [...f.querySelectorAll(".readout button")].at(-1);
            if (f.querySelector(".machine")) seen[f.id][run.getAttribute("aria-disabled") === "true" ? "shut" : "apart"] = true;
          }
          window.scrollBy({ top: 12, behavior: "instant" });
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) done(seen);
          else requestAnimationFrame(step);
        };
        step();
      }),
  );
  expect(Object.values(seen)).toEqual(Array(3).fill({ shut: true, apart: true }));
  await expect(page.locator(".foot")).toBeInViewport();
  await settled(page, ".contact");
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
