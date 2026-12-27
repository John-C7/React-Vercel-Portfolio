// Draws og.html at exactly 1200×630 and saves it as the sharing image: `npm run og`.
import { chromium } from "@playwright/test";

const out = process.argv[2] || "public/og.png";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(new URL("og.html", import.meta.url).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  console.log(`wrote ${out}`);
} finally {
  await browser.close();
}
