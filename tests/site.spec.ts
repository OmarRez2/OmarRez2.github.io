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
        await expect(page.locator("a.talk-link")).toHaveCount(1);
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
  const originals = page.getByRole("link", { name: /^View .* certificate$/ });
  await expect(originals).toHaveCount(9);
  const scans = originals.and(page.locator('a:not([href$=".pdf"])'));
  await expect(scans).toHaveCount(8);
  for (const scan of await scans.all()) await expect(scan).toHaveAttribute("href", /^\/images\/certificates\/.+\.jpe?g$/);
  await expect(page.locator("#eyouth-deci-2026 a")).toHaveAttribute("href", "/images/certificates/eyouth-deci-2026.pdf");
  await page.goto(`${baseURL}/projects/`);
  await expect(page.locator("main article")).toHaveCount(6);
  await expect(page.getByRole("navigation", { name: "Navigation without JavaScript" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
  await page.goto(`${baseURL}/about/#skills`);
  await page.locator("label").filter({ hasText: "SQL & data" }).click();
  await expect(page.getByText(/worked with Supabase/)).toBeVisible();
  await context.close();
});

test("skills use native keyboard navigation and link each skill to its evidence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/#skills");
  const areas = page.getByRole("radio");
  await expect(areas).toHaveCount(4);
  await areas.first().focus();
  for (const [i, example] of [0, 1, 2, 4].entries()) {
    if (i) await page.keyboard.press("ArrowRight");
    await expect(areas.nth(i)).toBeChecked();
    const panel = page.locator(".skill-panel:visible");
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveCSS("animation-name", "none");
    await expect(panel.locator(".skill-example")).toHaveAttribute("href", `/projects/${slugs[example]}/`);
    await panel.locator("summary").first().focus();
    await page.keyboard.press("Enter");
    await expect(panel.locator("details[open] a").first()).toBeVisible();
    await areas.nth(i).focus();
  }
  const skills = await page.locator(".skill-panel details").evaluateAll(nodes =>
    nodes.map(node => Array.from(node.querySelectorAll("a"), a => a.pathname)));
  expect(skills).toHaveLength(24);
  for (const links of skills) {
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(slugs.map(slug => `/projects/${slug}/`)).toContain(link);
  }
});

test("floating contact reuses the prefilled destination and yields to video controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const link = page.locator(".talk-link");
  await expect(link).toBeVisible();
  await expect(link).toHaveAccessibleName(/talk on WhatsApp/);
  await expect(link).toHaveCSS("animation-name", "none");
  await expect(link).toHaveAttribute("target", "_blank");
  const href = await page.locator("footer a[href^='https://wa.me/']").getAttribute("href");
  expect(new URL(href!).searchParams.get("text")).toContain("Omar");
  await expect(link).toHaveAttribute("href", href!);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(link).toBeVisible();
  await expect(link).toBeInViewport({ ratio: 1 });
  await page.goto(`/projects/${slugs[0]}/`);
  await page.locator("video").evaluate(video => video.scrollIntoView({ block: "end" }));
  await expect(link).toBeHidden();
  await page.goto("/");
  await expect(link).toBeVisible();
});

test("home first screen introduces Omar: name, face, role and the main actions", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const portrait = page.getByRole("img", { name: "Portrait of Omar Rezk" });
    const inFirstScreen = [
      page.getByRole("heading", { level: 1, name: "Omar Rezk" }),
      portrait,
      page.getByText("Data Engineering", { exact: true }),
      page.getByText("Data Analytics · Business Intelligence", { exact: true }),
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

test("career branding stands on its own and experience documents the pipeline", async ({ page }) => {
  await page.goto("/");
  const hero = await page.locator("main section").first().innerText();
  const title = await page.title();
  const alt = await page.locator('meta[property="og:image:alt"]').getAttribute("content");
  for (const copy of [hero, title, alt]) {
    for (const field of ["Data Engineering", "Data Analytics", "Business Intelligence"]) {
      expect(copy).toContain(field);
    }
    expect(copy).not.toMatch(/WWI|Wide World Importers|Meridian|FinSight|Al Farouk|revenue|%|\$/i);
  }
  await page.goto("/about/");
  const job = page.locator(".career-step").filter({ hasText: "Al Farouk" });
  await expect(job).toContainText("Supabase (PostgreSQL)");
  await expect(job).toContainText("Python ETL");
  await expect(job).toContainText("weekly and monthly management reports");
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

test.describe("contact page", () => {
  const draftPage = async (page: import("@playwright/test").Page) => {
    await page.goto("/contact/");
    await page.setViewportSize({ width: 1440, height: 900 });
    return page.locator("form");
  };

  test("the form validates, focuses the first problem and clears errors as they are fixed", async ({ page }) => {
    const form = await draftPage(page);
    await tap(form.getByRole("button", { name: "Open in my email app" }));
    for (const message of ["Enter your name.", "Enter an email address like name@company.com.", "Add a subject.", "Write a short message."]) await expect(form.getByText(message)).toBeVisible();
    await expect(form.getByLabel("Name")).toBeFocused();
    for (const label of ["Name", "Email", "Subject", "Message"]) await expect(form.getByLabel(label, { exact: true })).toHaveAttribute("aria-invalid", "true");
    await form.getByLabel("Name").fill("Sam Lee");
    await expect(form.getByText("Enter your name.")).toHaveCount(0);
    await expect(form.getByLabel("Name")).not.toHaveAttribute("aria-invalid", "true");
    await form.getByLabel("Email", { exact: true }).fill("not-an-address");
    await expect(form.getByText("Enter an email address like name@company.com.")).toBeVisible();
    await form.getByLabel("Email", { exact: true }).fill("sam@company.com");
    await expect(form.getByText("Enter an email address like name@company.com.")).toHaveCount(0);
  });

  test("text typed before the scripts load is kept", async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/*.js", async (route) => { await gate; await route.continue(); });
    await page.goto("/contact/", { waitUntil: "commit" });
    const name = page.locator("#contact-name");
    await name.fill("Sam Lee");
    release();
    await tap(page.getByRole("button", { name: "Open in my email app" }));
    await expect(page.getByText("Add a subject.")).toBeVisible();
    await expect(name).toHaveValue("Sam Lee");
    await expect(page.getByText("Enter your name.")).toHaveCount(0);
  });

  test("choosing a topic fills the subject but never overwrites the visitor's own", async ({ page }) => {
    const form = await draftPage(page);
    const subject = form.getByLabel("Subject");
    await tap(form.getByText("Freelance project", { exact: true }));
    await expect(form.getByRole("radio", { name: "Freelance project" })).toBeChecked();
    await expect(subject).toHaveValue("Freelance analytics project");
    await tap(form.getByText("Full-time role", { exact: true }));
    await expect(subject).toHaveValue("Role for Omar Rezk");
    await subject.fill("My own subject");
    await tap(form.getByText("Collaboration", { exact: true }));
    await expect(subject).toHaveValue("My own subject");
  });

  test("Open in my email app builds a mailto link and tells the visitor to press send", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __mailto: string[] };
      w.__mailto = [];
      document.addEventListener("click", (event) => {
        const link = (event.target as Element).closest?.('a[href^="mailto:"]');
        // The page's own mailto links sit inside <main>; the form appends a temporary link to <body>.
        if (link && !link.closest("main")) { w.__mailto.push(link.getAttribute("href")!); event.preventDefault(); }
      }, true);
    });
    const form = await draftPage(page);
    await form.getByLabel("Name").fill("Sam Lee");
    await form.getByLabel("Email", { exact: true }).fill("sam@company.com");
    await form.getByLabel("Subject").fill("Role & more");
    await form.getByLabel("Message").fill("Hello there");
    await tap(form.getByRole("button", { name: "Open in my email app" }));
    const [href] = await page.evaluate(() => (window as unknown as { __mailto: string[] }).__mailto);
    const body = "Hi Omar,\n\nHello there\n\nFrom: Sam Lee\nEmail: sam@company.com";
    expect(href).toBe(`mailto:orezk337@gmail.com?subject=${encodeURIComponent("Role & more")}&body=${encodeURIComponent(body)}`);
    await expect(form.getByRole("status")).toContainText("press send there");
  });

  test("Copy message writes the draft and falls back to selectable text when blocked", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __copied: string[]; __block: boolean };
      w.__copied = [];
      w.__block = false;
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (text: string) => (w.__block ? Promise.reject(new Error("blocked")) : (w.__copied.push(text), Promise.resolve())) } });
    });
    const form = await draftPage(page);
    await form.getByLabel("Name").fill("Sam Lee");
    await form.getByLabel("Email", { exact: true }).fill("sam@company.com");
    await form.getByLabel("Subject").fill("Hello");
    await form.getByLabel("Message").fill("A short note");
    await tap(form.getByRole("button", { name: "Copy message" }));
    await expect(form.getByRole("status")).toContainText("Copied. Paste it into Gmail, Outlook or any other app and send it to orezk337@gmail.com.");
    expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied[0])).toBe("To: orezk337@gmail.com\nSubject: Hello\n\nHi Omar,\n\nA short note\n\nFrom: Sam Lee\nEmail: sam@company.com");
    await page.evaluate(() => { (window as unknown as { __block: boolean }).__block = true; });
    await tap(form.getByRole("button", { name: /^(Copy message|Copied)$/ }));
    await expect(form.getByRole("status")).toContainText("Copying is blocked here. Select the text below instead.");
    await expect(form.getByRole("textbox", { name: "Draft email" })).toHaveValue(/^To: orezk337@gmail\.com/);
  });

  test("every contact destination is present with its exact value", async ({ page }) => {
    await page.goto("/contact/");
    const main = page.locator("main");
    const hrefs = await main.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    for (const expected of [
      "mailto:orezk337@gmail.com",
      "tel:+201002127404",
      "https://www.linkedin.com/in/omar-rezk-70868b211/",
      "https://github.com/OmarRez2",
      "https://www.kaggle.com/omarrezk",
      "https://www.facebook.com/profile.php?id=100007444755586",
      "https://www.instagram.com/3omar_rez2/",
      "/documents/Omar-Mahmoud-Sophy-Rezk-CV.pdf",
    ]) expect(hrefs, expected).toContain(expected);
    expect(hrefs.some((href) => href.startsWith("https://wa.me/201002127404"))).toBe(true);
    await expect(main.getByRole("link", { name: /^My CV/ })).toHaveAttribute("download", "Omar-Rezk-CV.pdf");
    await expect(main.getByText("+20 100 212 7404")).toHaveCount(2);
    await expect(main.getByRole("heading", { level: 1 })).toHaveText("Let’s make your data make sense.");
  });
});

test("Home is the current page only at the root on desktop and mobile", async ({ page }) => {
  await page.goto("/");
  const desktop = page.getByRole("navigation", { name: "Main navigation" });
  await expect(desktop.locator("[aria-current]")).toHaveText("Home");
  await tap(desktop.getByText("Contact"));
  await expect(desktop.locator("[aria-current]")).toHaveText("Contact");
  await expect(page.locator(".c-panel img")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await tap(page.getByRole("button", { name: "Open navigation" }));
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await tap(mobile.getByText("Home"));
  await expect(page).toHaveURL("/");
  await tap(page.getByRole("button", { name: "Open navigation" }));
  await expect(mobile.locator("[aria-current]")).toHaveText("Home");
});

test("credential filters separate training from original scans", async ({ page }) => {
  await page.goto("/certificates/");
  const scans = page.getByRole("link", { name: /^View .* certificate$/ });
  await expect(scans).toHaveCount(9);
  const training = page.getByRole("link", { name: "Graduation project" });
  await expect(training).toBeVisible();
  await tap(page.getByRole("button", { name: "Development" }));
  await expect(scans).toHaveCount(2);
  await expect(training).toHaveCount(0);
  await tap(scans.first());
  await expect(page.getByRole("link", { name: "Open the original scan" })).toHaveAttribute("href", /iti-python-web-development.jpg$/);
  await page.keyboard.press("Escape");
  await expect(scans.first()).toBeFocused();
});

test("eYouth impact links teaching to DECI recognition and the original PDF", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const report = "https://eyouth-impact-2026.pages.dev/r/Qvo5bHHDEc7wt_v1";
  await page.goto("/");
  await tap(page.getByRole("link", { name: "Teaching at eYouth" }));
  const experience = page.locator("#eyouth");
  await expect(experience).toBeInViewport();
  const dates = experience.getByText("Apr 2026 to present", { exact: false });
  await expect(dates).toBeInViewport();
  await expect.poll(async () => (await dates.boundingBox())!.y)
    .toBeGreaterThanOrEqual((await page.locator(".site-header").boundingBox())!.height);
  await expect(experience.getByRole("heading", { name: "Data Analysis Instructor" })).toBeVisible();
  await expect(experience.locator("dd")).toHaveText(["168", "26", "4.73/5"], { useInnerText: true });
  await expect(experience.locator(".kpi-roll").first()).toBeHidden();
  await expect(experience.getByRole("link", { name: /impact report/ })).toHaveAttribute("href", report);
  await tap(experience.getByRole("link", { name: "Certificate of Appreciation" }));
  const card = page.locator("#eyouth-deci-2026");
  await expect(card).toBeInViewport();
  await tap(page.getByRole("button", { name: "Recognition" }));
  await expect(page.locator(".credential")).toHaveCount(3);
  await expect(card).toContainText("19 December 2026");
  await tap(card.getByRole("link"));
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("EY-DECI26-0022");
  await expect(dialog.getByRole("link", { name: /impact report/ })).toHaveAttribute("href", report);
  const pdf = "/images/certificates/eyouth-deci-2026.pdf";
  await expect(dialog.getByRole("link", { name: "Open the original PDF" })).toHaveAttribute("href", pdf);
  const file = await request.get(pdf);
  expect(file.status()).toBe(200);
  expect(file.headers()["content-type"]).toContain("application/pdf");
  expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.keyboard.press("Escape");
  await expect(card.getByRole("link")).toBeFocused();
});

test("experience preserves year-only dates and expands each role", async ({ page }) => {
  await page.goto("/about/#experience");
  const roles = page.locator("#experience article");
  await expect(roles).toHaveCount(5);
  await expect(page.locator("#experience li.career-step").filter({ hasText: "2023 to 2026" })).toHaveCount(2);
  for (const role of await roles.all()) {
    await tap(role.locator("summary"));
    await expect(role.getByRole("list")).toBeVisible();
  }
});

test("Power BI tour has a poster and controls without an initial video download", async ({ page }) => {
  const downloads: string[] = [];
  page.on("request", (request) => { if (request.url().endsWith(".mp4")) downloads.push(request.url()); });
  await page.goto(`/projects/${slugs[0]}/`);
  const video = page.locator("video");
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).toHaveAttribute("poster", "/images/projects/wwi-tour.webp");
  await expect(video).toHaveJSProperty("controls", true);
  await expect(video).toHaveJSProperty("autoplay", false);
  await tap(page.getByText("Watch Power BI tour"));
  await expect(video).toBeInViewport();
  expect(downloads).toEqual([]);
});

test("the Power BI recording supports seeking without downloading the entire file", async ({ request }) => {
  const response = await request.get("/video/wwi-power-bi.mp4", { headers: { Range: "bytes=4-7" } });
  expect(response.status()).toBe(206);
  expect(response.headers()["content-type"]).toContain("video/mp4");
  expect(response.headers()["content-range"]).toMatch(/^bytes 4-7\/\d+$/);
  expect((await response.body()).toString()).toBe("ftyp");
});

test("motion enhances the static figures and stops on a reduced motion change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const kpi = page.locator(".kpi").first();
  await kpi.scrollIntoViewIfNeeded();
  await expect(kpi).toHaveClass(/entered/);
  await expect(kpi.locator(".kpi-value")).toHaveText("100+");
  await expect(kpi.locator(".kpi-roll")).toBeHidden();
  const bar = page.locator("#work .bar").first();
  await bar.scrollIntoViewIfNeeded();
  await expect(bar).toHaveCSS("animation-name", "bar-in");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(bar).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-type")).toHaveCSS("animation-name", "none");
  await expect(kpi).not.toHaveClass(/entered/);
});

async function expectGalleryStill(rail: Locator) {
  // Observe several animation frames. A single scrollLeft sample can miss slow movement.
  await expect.poll(() => rail.evaluate(async (el) => {
    const start = el.scrollLeft;
    for (let frame = 0; frame < 12; frame++) await new Promise<number>(requestAnimationFrame);
    return el.scrollLeft - start;
  })).toBe(0);
}

test("the certificate gallery stops under the pointer and opens the chosen scan", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/certificates/");
  const rail = page.locator(".certificate-rail");
  await rail.scrollIntoViewIfNeeded();
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(5);
  await rail.hover();
  await expectGalleryStill(rail);
  const sql = rail.getByRole("link", { name: /^View SQL Masterclass/ });
  await tap(sql);
  await expect(page.getByRole("dialog").getByRole("link", { name: "Open the original scan" }))
    .toHaveAttribute("href", "/images/certificates/almentor-sql-masterclass.jpg");
  await page.keyboard.press("Escape");
  await expect(sql).toBeFocused();
  await tap(page.getByRole("button", { name: "Play gallery" }));
  const resumed = await rail.evaluate((el) => el.scrollLeft);
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(resumed + 5);
  const ai = rail.getByRole("link", { name: /^View Artificial Intelligence/ });
  await ai.focus();
  await expect(ai).toBeFocused();
  await expectGalleryStill(rail);
});

test("the certificate gallery can be paused and restarted", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/certificates/");
  const rail = page.locator(".certificate-rail");
  await rail.scrollIntoViewIfNeeded();
  const position = () => rail.evaluate((el) => el.scrollLeft);
  await expect.poll(position).toBeGreaterThan(5);
  await tap(page.getByRole("button", { name: "Pause gallery" }));
  await expectGalleryStill(rail);
  const stopped = await position();
  await tap(page.getByRole("button", { name: "Play gallery" }));
  await expect.poll(position).toBeGreaterThan(stopped + 5);
});

test("reduced motion starts the mobile certificate gallery paused with manual browsing and a grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/certificates/");
  const rail = page.locator(".certificate-rail");
  await expect(page.getByRole("button", { name: "Play gallery" })).toBeVisible();
  await rail.scrollIntoViewIfNeeded();
  await expectGalleryStill(rail);
  const sql = page.getByRole("link", { name: /^View SQL Masterclass/ });
  await tap(page.getByRole("button", { name: "Next certificate" }));
  await expect(sql).toBeInViewport({ ratio: 0.9 });
  await tap(page.getByRole("button", { name: "Previous certificate" }));
  await expect(page.locator("#eyouth-deci-2026 a")).toBeInViewport({ ratio: 0.9 });
  await tap(page.getByRole("button", { name: "Grid view" }));
  const scans = page.getByRole("link", { name: /^View .* certificate$/ });
  await expect(scans).toHaveCount(9);
  expect(await scans.evaluateAll((links) => links.every((link) => {
    const box = link.getBoundingClientRect();
    return box.left >= 0 && box.right <= window.innerWidth;
  }))).toBe(true);
  await tap(page.getByRole("button", { name: "Gallery view" }));
  await expect(rail).toBeVisible();
  await expectGalleryStill(rail);
});
