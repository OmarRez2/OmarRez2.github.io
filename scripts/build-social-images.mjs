/**
 * Renders the 1200x630 share images for the home page and each case study.
 *
 * Usage:  npm run build (with GITHUB_PAGES=true), serve "out", then
 *         node scripts/build-social-images.mjs http://127.0.0.1:4173
 *
 * Each card is drawn inside the exported page itself, so it uses the same font,
 * colours and finding text as the site. Re-run it after changing a finding.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:4173";
const outDir = "public/images/social";
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light" });

// Keep React from restoring the page after the card replaces it.
await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());

await page.goto(`${base}/projects/`);
const slugs = await page.locator("[data-project]").evaluateAll((nodes) => nodes.map((node) => node.dataset.project));

const cards = process.argv.includes("--home") ? [null] : [null, ...slugs];
for (const slug of cards) {
  await page.goto(slug ? `${base}/projects/${slug}/` : `${base}/`);
  await page.evaluate(async (isProject) => {
    const text = (selector) => document.querySelector(selector)?.textContent ?? "";
    const el = (tag, style, content = "") => Object.assign(document.createElement(tag), { style, textContent: content });
    const card = el("div", "position:relative;width:1200px;height:630px;overflow:hidden;background:var(--studio);color:var(--studio-text);font-family:var(--font-sans)");
    const left = el("div", `position:absolute;z-index:1;left:64px;top:56px;bottom:56px;display:flex;flex-direction:column;width:${isProject ? 560 : 600}px`);
    const image = el("img", isProject
      ? "position:absolute;left:676px;top:96px;height:438px;max-width:none;border-radius:10px 0 0 10px"
      : "position:absolute;right:0;top:0;width:630px;height:630px;mask-image:linear-gradient(to right,transparent,#000 30%)");
    if (isProject) {
      image.src = document.querySelector("main header [aria-haspopup]").parentElement.querySelector("img").currentSrc.replace("-720.webp", ".webp");
      left.append(
        el("p", "font-size:25px;font-weight:600;color:var(--studio-muted);line-height:1.25", text("main h1")),
        el("p", "margin-top:22px;font-size:45px;font-weight:700;font-stretch:104%;line-height:1.13;letter-spacing:-.025em;text-wrap:balance", text("main h1 + p")),
        el("p", "margin-top:auto;font-size:27px;font-weight:800;font-stretch:116%", "Omar Rezk"),
      );
    } else {
      image.src = "/images/omar-portrait-suit-v2.webp";
      left.append(
        el("p", "margin-top:20px;font-size:142px;font-weight:800;font-stretch:118%;line-height:.9;letter-spacing:-.045em", "Omar Rezk"),
        el("p", "margin-top:40px;font-size:43px;font-weight:700;line-height:1.2", "Data Engineering"),
        el("p", "margin-top:10px;font-size:30px;line-height:1.3;color:var(--studio-muted)", "Data Analytics & Business Intelligence"),
      );
    }
    left.append(el("span", "display:block;margin-top:16px;width:72px;height:7px;background:var(--accent)"));
    card.append(left, image);
    document.body.replaceChildren(card);
    await image.decode();
    await document.fonts.ready;
  }, Boolean(slug));
  await page.screenshot({ path: `${outDir}/${slug ?? "home"}.jpg`, type: "jpeg", quality: 88 });
}
await browser.close();
console.log(`Wrote ${cards.length} images to ${outDir}`);
