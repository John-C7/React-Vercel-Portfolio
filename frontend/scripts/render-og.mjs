// Draws og.html at exactly 1200×630 and saves it as the sharing image: `npm run og`.
// The three machines on it come from the same geometry as the ones on the page.
import { chromium } from "@playwright/test";
import { trio } from "./machine-svg.mjs";

const out = process.argv[2] || "public/og.png";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(new URL("og.html", import.meta.url).href);
  await page.locator("#trio").evaluate((el, svg) => (el.innerHTML = svg), trio());
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  console.log(`wrote ${out}`);
} finally {
  await browser.close();
}
