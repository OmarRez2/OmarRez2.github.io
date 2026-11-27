import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = ["/", "/about/", "/projects/", "/certificates/", "/contact/", "/privacy/",
  ...["finsight-finance-analysis", "meridian-supply-chain-intelligence", "sales-intelligence-hub", "uber-trips-analytics", "bank-loan-analysis", "pizza-sales-performance"].map(slug => `/projects/${slug}/`)];

test.beforeEach(async ({ page }) => {
  // Do not contaminate the owner's real analytics during tests.
  await page.route(/google-analytics\.com|googletagmanager\.com/, route => route.abort());
});

for (const width of [390, 768, 1440]) {
  test(`routes, assets and accessibility at ${width}px`, async ({ page, request }, testInfo) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    // Audit with reduced motion; interaction motion is covered by its own tests below.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    for (const route of routes) {
      expect((await page.goto(route))?.status(), route).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("main h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), route).toEqual([]);
      for (const src of await page.locator("main img").evaluateAll(images => [...new Set(images.map(i => (i as HTMLImageElement).src))])) {
        expect((await request.get(src)).status(), src).toBe(200);
      }
      if (["/", "/projects/", "/contact/"].includes(route)) {
        // Trigger native lazy-loading before taking full-page evidence.
        for (const image of await page.locator("main img").all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate((img: HTMLImageElement) => img.decode().catch(() => undefined));
        }
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: testInfo.outputPath(`${route.replaceAll("/", "") || "home"}-${width}.png`), fullPage: true });
      }
    }
    expect(errors).toEqual([]);
  });
}

test("static content remains readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const route of routes) {
    expect((await page.goto(`${baseURL}${route}`))?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    // toBeVisible alone does not detect opacity-zero ancestors.
    expect(await page.locator("main h1").evaluate(el => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        if (getComputedStyle(node).opacity === "0") return false;
      }
      return true;
    }), route).toBe(true);
  }
  await page.goto(`${baseURL}/projects/`);
  await expect(page.locator("main article")).toHaveCount(6);
  await page.goto(`${baseURL}/`);
  await expect(page.getByRole("heading", { level: 1, name: "Omar Rezk" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore my work" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigation without JavaScript" })).toBeVisible();
  await page.goto(`${baseURL}/contact/`);
  await expect(page.getByRole("button", { name: "Open email app" })).toBeDisabled();
  await context.close();
});

test("mobile navigation, filters, image inspection, theme and keyboard", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await page.getByRole("button", { name: /^Python/ }).click();
  await expect(page.getByRole("button", { name: /^Python/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main article")).toHaveCount(4);
  await expect(page.getByRole("status").filter({ hasText: "Showing" })).toHaveText("Showing 4 of 6 case studies: Python.");
  await page.goto("/projects/sales-intelligence-hub/");
  await page.getByRole("button", { name: /^Expand / }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const image = await dialog.getByRole("link", { name: /full-resolution/ }).getAttribute("href");
  expect((await request.get(image!)).status()).toBe(200);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: /^Expand / }).first()).toBeFocused();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Customize appearance" }).click();
  await expect(page.getByRole("dialog", { name: "Make it yours" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/certificates/");
  await page.getByRole("button", { name: /^View .* certificate$/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("button", { name: /^View .* certificate$/ }).first()).toBeFocused();
});

test("CV download and light-mode contrast", async ({ page, request }) => {
  // Contrast is audited in the settled state, not mid-way through the hero entrance.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const href = await page.getByRole("link", { name: "Download CV" }).getAttribute("href");
  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(result.violations).toEqual([]);
});

test("contact draft survives clipboard failure without submitting a real message", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } }));
  await page.goto("/contact/");
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Test visitor");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("test@example.invalid");
  await page.getByRole("textbox", { name: "Subject", exact: true }).fill("Local test only");
  await page.getByRole("textbox", { name: "Message", exact: true }).fill("Do not send this draft.");
  await page.getByRole("button", { name: "Copy message" }).click();
  await expect(page.getByRole("status")).toContainText("Select and copy");
  await expect(page.getByRole("textbox", { name: /Prepared email/ })).toHaveValue(/Do not send this draft/);
  await expect(page.getByRole("textbox", { name: "Message", exact: true })).toHaveValue("Do not send this draft.");
});

test("analytics stays off until allowed and can be revoked", async ({ page }) => {
  await page.goto("/privacy/");
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Allow analytics", exact: true }).first().click();
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Turn analytics off" }).click();
  await expect(page.getByRole("status")).toHaveText("Analytics: off.");
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
});

test("not-found response and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await page.goto("/missing-audit-page/"))?.status()).toBe(404);
  await expect(page.locator("main h1")).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
});

test("home first screen introduces Omar: name, face, role and the main actions", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const portrait = page.getByRole("img", { name: "Portrait of Omar Rezk" });
    const inFirstScreen = [
      page.getByRole("heading", { level: 1, name: "Omar Rezk" }),
      portrait,
      page.getByText("Data Analyst · BI Analyst · Power BI Developer"),
      page.getByRole("link", { name: "Explore my work" }),
      page.getByRole("link", { name: "Download CV" }),
    ];
    for (const locator of inFirstScreen) await expect(locator, `${viewport.width}px`).toBeInViewport({ ratio: 1 });
    // The portrait is a lead element, not a thumbnail.
    expect((await portrait.boundingBox())!.width, `${viewport.width}px`).toBeGreaterThanOrEqual(340);
    // Explore my work is the one filled (primary) button; Download CV is the outlined secondary.
    await expect(page.getByRole("link", { name: "Explore my work" })).toHaveAttribute("href", /\/projects\/?$/);
    await expect(page.getByRole("link", { name: "Download CV" })).toHaveAttribute("download", "");
  }
});

test("selected work leads to a readable dashboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work.getByRole("heading", { level: 3 })).toHaveCount(4);
  // Each featured project gives a reason to open it: a question and a finding.
  for (const card of await work.locator("article").all()) {
    await expect(card.getByText("Question:")).toBeVisible();
    await expect(card.getByText("Finding", { exact: true })).toBeVisible();
  }
  await work.getByRole("link", { name: "Read the case study" }).click();
  await expect(page).toHaveURL(/\/projects\/finsight-finance-analysis\/?$/);
  await page.getByRole("button", { name: /^Expand / }).click();
  const viewer = page.getByRole("dialog", { name: /dashboard viewer/ });
  await expect(viewer.getByRole("button", { name: "Actual size" })).toHaveAttribute("aria-pressed", "true");
  const image = viewer.getByTestId("viewer-pane").getByRole("img");
  await image.evaluate((img: HTMLImageElement) => img.decode());
  expect(await image.evaluate((img: HTMLImageElement) => img.offsetWidth === img.naturalWidth)).toBe(true);
});

test("case studies lead with the dashboard, contribution, finding and evidence", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of routes.filter(route => route.startsWith("/projects/") && route !== "/projects/")) {
    await page.goto(route);
    // The dashboard image and its Inspect control both start on the first screen.
    await expect(page.getByRole("button", { name: /^Expand / })).toBeInViewport();
    const dashboard = page.locator("header").getByRole("img", { name: /dashboard, .* page$/ });
    expect((await dashboard.boundingBox())!.y, route).toBeLessThan(900);
    const summary = page.locator("#summary");
    for (const term of ["Business question", "My contribution", "Supported finding", "Inspect the work"]) {
      await expect(summary.getByText(term, { exact: false }).first(), `${route}: ${term}`).toBeVisible();
    }
    for (const href of await page.locator("#evidence a").evaluateAll(links => links.map(link => (link as HTMLAnchorElement).href))) {
      expect(href, route).toMatch(/^https:\/\/(github\.com\/OmarRez2\/|omarrez2\.github\.io\/meridian-intelligence\/)/);
    }
    await expect(page.getByText("These are findings from the data, not results a business has reported.")).toBeAttached();
  }
});

test("a phone visitor can read dashboard labels at actual size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/finsight-finance-analysis/");
  await page.getByRole("button", { name: "Transactions" }).first().click();
  await expect(page.getByRole("button", { name: "Transactions" }).first()).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^Expand / }).click();
  const viewer = page.getByRole("dialog", { name: /dashboard viewer/ });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Actual size" })).toHaveAttribute("aria-pressed", "true");
  const pane = viewer.getByTestId("viewer-pane");
  const image = pane.getByRole("img");
  await expect(image).toHaveAttribute("src", /finsight-transactions/);
  await image.evaluate((img: HTMLImageElement) => img.decode());
  // Rendered at the screenshot's native width (1:1 pixels), inside a pannable pane.
  // offsetWidth is the layout width, unaffected by the viewer's scale-in transition.
  const sizes = await image.evaluate((img: HTMLImageElement) => ({ rendered: img.offsetWidth, natural: img.naturalWidth }));
  expect(Math.round(sizes.rendered)).toBe(sizes.natural);
  expect(await pane.evaluate(el => el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === "auto")).toBe(true);
  await viewer.getByRole("button", { name: "Fit" }).click();
  expect((await viewer.getByTestId("viewer-pane").getByRole("img").boundingBox())!.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(viewer).not.toBeVisible();
});

test("motion explains interactions and settles; reduced motion removes it", async ({ page }) => {
  // Record the elements that carry a view-transition name when a route transition starts.
  await page.addInitScript(() => {
    const w = window as unknown as { __vt: string[][] };
    w.__vt = [];
    const original = Document.prototype.startViewTransition;
    if (!original) return;
    Document.prototype.startViewTransition = function (this: Document, ...args: Parameters<Document["startViewTransition"]>) {
      w.__vt.push([...document.querySelectorAll("*")].map(el => getComputedStyle(el).viewTransitionName).filter(name => name && name !== "none"));
      return original.apply(this, args);
    } as Document["startViewTransition"];
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/");
  // Filtering: cards leave and re-flow, then everything visible is fully opaque.
  const filters = page.getByRole("group", { name: "Filter projects" });
  await filters.getByRole("button", { name: /^Team project/ }).click();
  await expect(page.locator("main article")).toHaveCount(1);
  await filters.getByRole("button", { name: /^All/ }).click();
  await expect(page.locator("main article")).toHaveCount(6);
  await expect.poll(() => page.locator("[data-project]").evaluateAll(nodes => nodes.every(node => getComputedStyle(node).opacity === "1"))).toBe(true);
  // Opening a project morphs its preview into the case-study dashboard; the header stays anchored.
  await page.locator("[data-project='uber-trips-analytics'] a").click();
  await expect(page).toHaveURL(/\/projects\/uber-trips-analytics\/?$/);
  await expect(page.locator("main h1")).toHaveText("Uber Trips Analytics");
  const names = await page.evaluate(() => (window as unknown as { __vt: string[][] }).__vt.flat());
  expect(names).toContain("shot-uber-trips-analytics");
  expect(names).toContain("site-header");
  expect(await page.locator("main h1").evaluate(el => getComputedStyle(el).opacity)).toBe("1");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/finsight-finance-analysis/");
  await page.getByRole("button", { name: /^Expand / }).click();
  const viewer = page.getByRole("dialog", { name: /dashboard viewer/ });
  await expect(viewer).toBeVisible();
  const durations = await viewer.evaluate(el => ({
    dialog: parseFloat(getComputedStyle(el).transitionDuration),
    swap: parseFloat(getComputedStyle(el.querySelector(".view-swap")!).animationDuration),
  }));
  expect(durations.dialog).toBeLessThan(0.001);
  expect(durations.swap).toBeLessThan(0.001);
});

test("skills link to their evidence and case studies expose section navigation", async ({ page, request }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See the evidence for each skill" }).click();
  await expect(page).toHaveURL(/\/about\/?#skills$/);
  const skills = page.locator("#skills");
  await expect(skills.getByText("Field parameters", { exact: true })).toBeVisible();
  for (const href of await skills.locator("a").evaluateAll(links => [...new Set(links.map(link => (link as HTMLAnchorElement).href))])) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
  await page.goto("/projects/finsight-finance-analysis/");
  const sections = page.getByRole("navigation", { name: "Case study sections" });
  for (const href of await sections.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href")!))) {
    await expect(page.locator(href)).toHaveCount(1);
  }
  await sections.getByRole("link", { name: "Evidence & definitions" }).click();
  await expect(page.getByRole("heading", { name: "Check the work yourself." })).toBeInViewport();
});

test("sitemap lists final trailing-slash URLs", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>https:\/\/omarrez2\.github\.io([^<]*)<\/loc>/g)].map(match => match[1]);
  expect(locs.length).toBe(routes.length);
  for (const path of locs) {
    expect(path, path).toMatch(/\/$/);
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
