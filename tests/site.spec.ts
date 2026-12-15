import { test, expect, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["meridian-supply-chain-intelligence", "finsight-finance-analysis", "uber-trips-analytics", "bank-loan-analysis", "sales-intelligence-hub", "pizza-sales-performance"];
const routes = ["/", "/about/", "/projects/", "/certificates/", "/contact/", "/privacy/", ...slugs.map((slug) => `/projects/${slug}/`)];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Clicks once React controls the element. Earlier clicks on the static HTML do nothing, or load a full page. */
async function tap(target: Locator) {
  await expect.poll(() => target.evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps")))).toBe(true);
  await target.click();
}

test.beforeEach(async ({ page }) => {
  // Do not contaminate the owner's real analytics during tests.
  await page.route(/google-analytics\.com|googletagmanager\.com/, (route) => route.abort());
});

for (const scheme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`every page loads, fits and passes axe at ${width}px in ${scheme} mode`, async ({ page, request }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: scheme });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const route of routes) {
        expect((await page.goto(route))?.status(), route).toBe(200);
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://omarrez2.github.io${route}`);
        const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
        expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), route).toEqual([]);
        for (const src of await page.locator("main img").evaluateAll((images) => [...new Set(images.map((i) => (i as HTMLImageElement).src))])) {
          expect((await request.get(src)).status(), src).toBe(200);
        }
      }
      expect(errors).toEqual([]);
    });
  }
}

test("no page scrolls sideways or cuts content off at any supported width", async ({ page }) => {
  test.setTimeout(300_000);
  for (const width of [320, 360, 390, 430, 600, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `${route} at ${width}px`).toBeLessThanOrEqual(0);
      // <main> clips its overflow, so a block that is too wide is cut off without any scrolling.
      const cut = await page.evaluate(() => {
        const edge = document.documentElement.clientWidth + 1;
        const scrolls = (el: Element) => /auto|scroll/.test(getComputedStyle(el).overflowX);
        return [...document.querySelectorAll("body *")].filter((el) => {
          const box = el.getBoundingClientRect();
          if (box.width < 2 || (box.right <= edge && box.left >= -1)) return false;
          let parent = el.parentElement;
          while (parent && !scrolls(parent)) parent = parent.parentElement;
          return !parent || parent.getBoundingClientRect().right > edge;
        }).map((el) => `${el.tagName} ${el.textContent?.slice(0, 40)}`);
      });
      expect(cut, `${route} at ${width}px`).toEqual([]);
    }
  }
});

test("share cards and structured data exist for every page", async ({ page, request }) => {
  for (const route of routes) {
    await page.goto(route);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect((await request.get(new URL(image!).pathname)).status(), image!).toBe(200);
  }
  await page.goto("/");
  const profile = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(profile["@type"]).toBe("ProfilePage");
  expect(profile.mainEntity.name).toBe("Omar Rezk");
});

test("static content and navigation work without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const route of routes) {
    expect((await page.goto(`${baseURL}${route}`))?.status()).toBe(200);
    // toBeVisible alone does not detect opacity-zero ancestors.
    expect(await page.locator("main h1").evaluate((el) => {
      for (let node: Element | null = el; node; node = node.parentElement) if (getComputedStyle(node).opacity === "0") return false;
      return true;
    }), route).toBe(true);
    // A control that needs JavaScript must not be offered without it.
    await expect(page.locator("button:visible"), route).toHaveCount(0);
  }
  await page.goto(`${baseURL}/certificates/`);
  for (const scan of await page.getByRole("link", { name: /^View .* certificate$/ }).all()) await expect(scan).toHaveAttribute("href", /^\/images\/certificates\/.+\.jpe?g$/);
  await page.goto(`${baseURL}/projects/`);
  await expect(page.locator("main article")).toHaveCount(6);
  await expect(page.getByRole("navigation", { name: "Navigation without JavaScript" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
  await context.close();
});

test("home first screen introduces Omar: name, face, role and the main actions", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const portrait = page.getByRole("img", { name: "Portrait of Omar Rezk" });
    const inFirstScreen = [
      page.getByRole("heading", { level: 1, name: "Omar Rezk" }),
      portrait,
      page.getByText("Data Analyst, BI Analyst and Power BI Developer", { exact: true }),
      page.getByRole("link", { name: "Explore my work" }),
      page.getByRole("link", { name: "Download CV" }),
    ];
    for (const locator of inFirstScreen) await expect(locator, `${viewport.width}px`).toBeInViewport({ ratio: 1 });
    // The portrait is a lead element, not a thumbnail.
    expect((await portrait.boundingBox())!.width, `${viewport.width}px`).toBeGreaterThanOrEqual(340);
  }
  await expect(page.getByRole("link", { name: "Explore my work" })).toHaveAttribute("href", /\/projects\/?$/);
});

test("the CV downloads as a PDF under a clear file name", async ({ page }) => {
  await page.goto("/");
  const download = page.waitForEvent("download");
  await tap(page.getByRole("link", { name: "Download CV" }));
  const file = await download;
  expect(file.suggestedFilename()).toBe("Omar-Rezk-CV.pdf");
  const { readFile } = await import("node:fs/promises");
  expect((await readFile(await file.path())).subarray(0, 5).toString()).toBe("%PDF-");
});

test("selected work leads with findings, charts and their sources", async ({ page }) => {
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work.getByRole("heading", { level: 3 })).toHaveCount(4);
  for (const article of await work.locator("article").all()) {
    await expect(article.locator("figure")).toBeVisible();
    await expect(article.getByRole("link", { name: /^Source: / })).toHaveAttribute("href", /^https:\/\/github\.com\/OmarRez2\//);
    await tap(article.getByText("View as table"));
    await expect(article.getByRole("table")).toBeVisible();
  }
  await tap(work.getByRole("link", { name: /^Read the case study ?: Wide World Importers Supply Chain Analytics$/ }));
  await expect(page).toHaveURL(/\/projects\/meridian-supply-chain-intelligence\/?$/);
});

test("the weekday chart explains its finding when the measure changes", async ({ page }) => {
  await page.goto("/projects/uber-trips-analytics/");
  const figure = page.locator("#finding figure");
  await expect(figure.getByRole("status")).toContainText("Wednesday leads");
  await tap(figure.getByRole("button", { name: "Monthly total" }));
  await expect(figure.getByRole("status")).toContainText("Sunday leads");
  await expect(figure.getByRole("listitem").filter({ hasText: "Sunday" })).toContainText("19,165");
});

test("project filters update the list and announce the result", async ({ page }) => {
  await page.goto("/projects/");
  const filters = page.getByRole("group", { name: "Filter projects" });
  for (const [name, count] of [["Python", 4], ["SQL Server", 5], ["Team project", 1], ["All", 6]] as const) {
    await tap(filters.getByRole("button", { name: new RegExp(`^${name}`) }));
    await expect(page.locator("main article")).toHaveCount(count);
    await expect(page.getByRole("status").filter({ hasText: "Showing" })).toHaveText(`Showing ${count} of 6 case studies: ${name}.`);
  }
});

test("case studies state the question, role, evidence and limits", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}/`);
    await expect(page.getByRole("button", { name: /^Expand / }), slug).toBeInViewport();
    for (const heading of ["The business question", "My contribution", "Findings", "Recommendations", "How each number is defined", "What this data cannot tell you"]) {
      await expect(page.getByRole("heading", { name: heading, exact: true }), `${slug}: ${heading}`).toBeVisible();
    }
    for (const href of await page.locator("#evidence a").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))) {
      expect(href, slug).toMatch(/^https:\/\/(github\.com\/OmarRez2\/|omarrez2\.github\.io\/meridian-intelligence\/)/);
    }
    for (const href of await page.getByRole("navigation", { name: "Case study sections" }).locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) {
      await expect(page.locator(href), `${slug} ${href}`).toHaveCount(1);
    }
  }
  // Team work is credited person by person.
  await page.goto(`/projects/${slugs[0]}/`);
  await expect(page.getByText("Ahmed Saleh Abdelzaher", { exact: true })).toBeVisible();
});

test("a phone visitor can read dashboard labels at actual size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/finsight-finance-analysis/");
  await tap(page.getByRole("button", { name: "Transactions", exact: true }));
  const expand = page.getByRole("button", { name: /^Expand / });
  await tap(expand);
  const viewer = page.getByRole("dialog", { name: /dashboard viewer/ });
  await expect(viewer.getByRole("button", { name: "Actual size" })).toHaveAttribute("aria-pressed", "true");
  const pane = viewer.getByTestId("viewer-pane");
  const image = pane.getByRole("img");
  await expect(image).toHaveAttribute("src", /finsight-transactions\.webp/);
  await image.evaluate((img: HTMLImageElement) => img.decode());
  expect(await image.evaluate((img: HTMLImageElement) => img.offsetWidth === img.naturalWidth)).toBe(true);
  expect(await pane.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await tap(viewer.getByRole("button", { name: "Fit", exact: true }));
  expect((await image.boundingBox())!.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(expand).toBeFocused();
});

test("keyboard users can skip to content, use the menu and open certificates", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  // macOS-style WebKit only tabs to links when the system setting allows it.
  if (browserName !== "webkit") {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  }
  await tap(page.getByRole("button", { name: "Open navigation" }));
  await tap(page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Certificates" }));
  await expect(page).toHaveURL(/\/certificates\/?$/);
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  const view = page.getByRole("link", { name: /^View .* certificate$/ }).first();
  await tap(view);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close certificate" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(view).toBeFocused();
});

test("theme and highlight colour persist and apply before the first paint", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveClass(/\bdark\b/);
  await tap(page.getByRole("button", { name: "Switch to light mode" }));
  await expect(html).not.toHaveClass(/\bdark\b/);
  await tap(page.getByRole("button", { name: "Customize appearance" }));
  await tap(page.getByRole("dialog", { name: "Appearance" }).getByRole("button", { name: "Jade" }));
  // Read the state as soon as the document is parsed, before hydration.
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(await html.evaluate((el) => [el.classList.contains("dark"), el.dataset.accent])).toEqual([false, "jade"]);
  for (const accent of ["Coral", "Azure", "Marigold"]) {
    await tap(page.getByRole("button", { name: "Customize appearance" }));
    await tap(page.getByRole("dialog", { name: "Appearance" }).getByRole("button", { name: accent }));
    await page.keyboard.press("Escape");
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map((v) => v.id), accent).toEqual([]);
  }
});

test("analytics stays off until allowed and can be revoked", async ({ page }) => {
  await page.goto("/privacy/");
  const tag = page.locator('script[src*="googletagmanager"]');
  await expect(tag).toHaveCount(0);
  await tap(page.getByRole("button", { name: "Allow analytics", exact: true }).first());
  await expect(page.getByRole("status").filter({ hasText: "Analytics" })).toHaveText("Analytics: allowed.");
  // The tag itself exists only in builds that have a measurement ID, as on the live site.
  if (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) await expect(tag).toHaveCount(1);
  await tap(page.getByRole("button", { name: "Turn analytics off" }));
  await expect(page.getByRole("status").filter({ hasText: "Analytics" })).toHaveText("Analytics: off.");
  await expect(tag).toHaveCount(0);
});

test("missing pages return 404 with a way back, and reduced motion is respected", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await page.goto("/missing-page/"))?.status()).toBe(404);
  await expect(page.locator("main").getByRole("link", { name: "See the projects" })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  await page.goto("/projects/uber-trips-analytics/");
  expect(await page.locator("#finding .bar").first().evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(0.001);
});

test("opening a project carries its dashboard image into the case study", async ({ page, browserName }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __vt: string[] };
    w.__vt = [];
    const original = Document.prototype.startViewTransition;
    if (!original) return;
    Document.prototype.startViewTransition = function (this: Document, ...args: Parameters<Document["startViewTransition"]>) {
      w.__vt.push(...[...document.querySelectorAll("*")].map((el) => getComputedStyle(el).viewTransitionName).filter((name) => name && name !== "none"));
      return original.apply(this, args);
    } as Document["startViewTransition"];
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/");
  const card = page.locator("[data-project='uber-trips-analytics'] a");
  await tap(card);
  await expect(page.locator("main h1")).toHaveText("Uber Trips Analytics");
  // Opening the case study is checked everywhere. The morph itself is an extra that is only recorded in Chromium.
  if (browserName !== "chromium") return;
  const names = await page.evaluate(() => (window as unknown as { __vt: string[] }).__vt);
  expect(names).toContain("shot-uber-trips-analytics");
  expect(names).toContain("site-header");
});

test("every internal link and anchor resolves", async ({ page, request }) => {
  test.setTimeout(120_000);
  const targets = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) targets.add(href);
  }
  for (const target of targets) {
    const [path, anchor] = target.split("#");
    const response = await request.get(path);
    expect(response.status(), target).toBe(200);
    if (anchor) expect(await response.text(), target).toContain(`id="${anchor}"`);
  }
});

test("no page depends on a file that git ignores, which would be missing once deployed", async ({ page }) => {
  test.skip(Boolean(process.env.TEST_BASE_URL?.startsWith("https")), "Checks the local working copy only.");
  const { execFileSync } = await import("node:child_process");
  const files = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    for (const path of (await page.content()).matchAll(/\/(?:images|documents)\/[\w./-]+\.\w+/g)) files.add(`public${path[0]}`);
  }
  expect(files.size).toBeGreaterThan(20);
  // check-ignore exits with 1 and prints nothing when no path is ignored.
  let ignored = "";
  try { ignored = execFileSync("git", ["check-ignore", ...files], { encoding: "utf8" }); } catch (error) { if ((error as { status: number }).status !== 1) throw error; }
  expect(ignored).toBe("");
});

test("sitemap lists every page with a trailing slash", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>https:\/\/omarrez2\.github\.io([^<]*)<\/loc>/g)].map((match) => match[1]);
  expect([...paths].sort()).toEqual([...routes].sort());
});
