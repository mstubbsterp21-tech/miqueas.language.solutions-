import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const dist = join(process.cwd(), "dist");

test("built entry pages deliver real content and a separate private-safe portal shell", async () => {
  const home = await readFile(join(dist, "index.html"), "utf8");
  const portal = await readFile(join(dist, "portal-entry.html"), "utf8");
  assert.match(home, /<h1>Communication <em>that connects us\.<\/em><\/h1>/);
  assert.match(home, /rel="preload" as="image" href="\/home-hero.webp"/);
  assert.match(portal, /name="robots" content="noindex, nofollow, noarchive"/);
  assert.match(portal, /data-mls-entry="true"/);
  assert.match(portal, /<script[^>]*src="\/assets\//);
  assert.doesNotMatch(portal, /data-mls-seo-fallback="true"|Communication <em>|animate-spin/);
  const original = (await stat(join(dist, "home-hero.png"))).size;
  assert.ok((await stat(join(dist, "home-hero.webp"))).size < original * .1);
  assert.ok((await stat(join(dist, "home-hero-mobile.webp"))).size < original * .05);
});

test("slow JavaScript keeps the website readable and private routes show no marketing page", async () => {
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname;
    const file = path === "/" ? "index.html" : /^\/(login|portal)(\/|$)/.test(path) ? "portal-entry.html" : extname(path) ? path.slice(1) : path.slice(1) + ".html";
    try {
      const body = await readFile(join(dist, file));
      res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ headless: true, ...(process.env.MLS_TEST_CHROMIUM_PATH ? { executablePath: process.env.MLS_TEST_CHROMIUM_PATH } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const page = await context.newPage();
    const requests = [];
    page.on("request", req => requests.push(req.url()));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route("**/assets/*.js", async route => { await gate; await route.continue(); });
    try {
      await page.goto(url, { waitUntil: "commit" });
      const fallback = page.locator("[data-mls-seo-fallback=true]");
      await fallback.getByRole("heading", { name: "Communication that connects us." }).waitFor();
      assert.equal(await page.locator(".animate-spin").count(), 0);
      const hero = fallback.locator(".mls-v2-hero-image");
      await hero.evaluate(img => img.decode());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      release();
      await fallback.waitFor({ state: "detached" });
      await page.getByRole("heading", { name: "Communication that connects us." }).waitFor();
      await page.getByRole("link", { name: "Explore Services", exact: true }).click();
      await page.waitForURL("**/services");
      await page.waitForFunction(() => !document.querySelector(".mls-quiet-skeleton"));
      assert.ok(!requests.some(path => /clerk-vendor|clerk\.com\//i.test(path)), "Public routes must not load Clerk");
    } finally { release(); await context.close(); }
    const privateContext = await browser.newContext({ javaScriptEnabled: false });
    const entry = await privateContext.newPage();
    await entry.goto(url + "/portal");
    await entry.getByRole("heading", { name: "MLS Portal", exact: true }).waitFor();
    assert.equal(await entry.locator("[data-mls-seo-fallback=true]").count(), 0);
    await privateContext.close();
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
