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

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return violations.map((v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message || ""}`).slice(0, 6).join("\n  ")}`);
}

for (const theme of THEMES) {
  test(`page is accessible and fits, ${theme}`, async ({ page }, info) => {
    await visit(page, { theme });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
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
        })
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
  const opener = page.getByRole("button", { name: "lastseen", exact: true });
  await opener.focus();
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
  await expect(opener).toBeFocused();
  await expect(page).not.toHaveURL(/case/);
});

test("Back closes a case study, even after moving to the next one", async ({ page }) => {
  await visit(page);
  await page.getByRole("button", { name: "Handwritten Document Digitization", exact: true }).click();
  await drawer(page).getByRole("button", { name: /next case study/i }).click();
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

test("theme toggles and is remembered", async ({ page }) => {
  await visit(page, { theme: "dark" });
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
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
  await page.getByRole("button", { name: "Open terminal" }).click();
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
  await page.locator("#mobile-menu").getByRole("link", { name: /Projects/ }).click();
  await expect(page.locator("#work-title")).toBeInViewport();
});

test("with motion allowed, content still arrives", async ({ page }) => {
  await page.goto("/");
  await page.locator("#work-lastseen").scrollIntoViewIfNeeded();
  await expect(page.locator("#work-lastseen")).toHaveClass(/\bin\b/);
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
