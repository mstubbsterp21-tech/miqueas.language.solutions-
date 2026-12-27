import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { serviceFaqs } from "../../src/content/serviceFaqs.js";
import { serviceStories, settingStories, locationStories, nationwideStory } from "../../src/content/serviceMarketing.js";
import { siteMetadata } from "../../src/seo/siteMetadata.js";

const stories = {
  ...Object.fromEntries(Object.entries(serviceStories).map(([id, story]) => ["/services/" + id, story])),
  ...Object.fromEntries(Object.entries(settingStories).map(([id, story]) => ["/settings/" + id, story])),
  ...Object.fromEntries(Object.entries(locationStories).map(([id, story]) => ["/locations/" + id, story])),
  "/services/video-remote-interpreting-nationwide": nationwideStory,
};

test("all 12 Good to know sections contain exactly five distinct, substantial FAQs", () => {
  assert.deepEqual(Object.keys(serviceFaqs).sort(), Object.keys(stories).sort());
  assert.equal(Object.keys(stories).length, 12);
  const questions = new Set();
  const answers = new Set();
  for (const [path, story] of Object.entries(stories)) {
    assert.ok(siteMetadata[path], "No public metadata for " + path);
    assert.equal(story.faqs, serviceFaqs[path], "Visible page must use the shared FAQ content");
    assert.equal(story.faqs.length, 5, path);
    for (const { question, answer } of story.faqs) {
      assert.ok(question.endsWith("?") && question.length > 20, question);
      assert.ok(answer.length >= 100, "Provide a practical answer: " + question);
      assert.ok(!questions.has(question.toLowerCase()), "Repeated question: " + question);
      assert.ok(!answers.has(answer), "Repeated answer: " + question);
      questions.add(question.toLowerCase());
      answers.add(answer);
    }
  }
  assert.equal(questions.size, 60);
});

test("all 12 pre-rendered public pages retain the five FAQs in accessible disclosure elements", async () => {
  for (const [path, story] of Object.entries(stories)) {
    const html = await readFile("dist" + path + ".html", "utf8");
    const section = html.match(/<section class="mls-static-faq"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(section, "Missing no-JavaScript Good to know section: " + path);
    assert.match(section[1], /<h2 id="mls-story-faq">Good to know\.<\/h2>/);
    assert.equal((section[1].match(/<details>/g) || []).length, story.faqs.length, path);
    assert.equal((section[1].match(/<summary>/g) || []).length, 5, path);
    const text = section[1].replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    for (const { question, answer } of story.faqs) {
      assert.ok(text.includes(question), path + ": " + question);
      assert.ok(text.includes(answer), path + ": " + answer);
    }
  }
});

test("all 12 interactive Good to know sections render and expand on mobile", async () => {
  const { chromium } = await import("playwright");
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0, strictPort: true } });
  const url = "http://127.0.0.1:" + server.httpServer.address().port;
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(process.env.MLS_TEST_CHROMIUM_PATH ? { executablePath: process.env.MLS_TEST_CHROMIUM_PATH } : {}),
    });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" });
    const page = await context.newPage();
    await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
    for (const [path, story] of Object.entries(stories)) {
      await page.goto(url + path, { waitUntil: "domcontentloaded" });
      const section = page.locator(".mls-client-service .mls-story-faq");
      await section.getByRole("heading", { name: "Good to know." }).waitFor();
      assert.equal(await section.locator("details").count(), 5, path);
      assert.deepEqual(await section.locator("summary").allTextContents(), story.faqs.map(faq => faq.question), path);
      const last = section.locator("details").last();
      assert.equal(await last.locator("p").isVisible(), false, path);
      await last.locator("summary").click();
      assert.equal(await last.locator("p").isVisible(), true, path);
      assert.equal(await last.locator("p").textContent(), story.faqs[4].answer, path);
      await last.locator("summary").click();
      assert.equal(await last.locator("p").isVisible(), false, path);
      assert.ok(await section.evaluate(element => element.scrollWidth <= element.clientWidth + 1), "FAQ horizontal overflow: " + path);
    }
    await context.close();
  } finally {
    await browser?.close();
    await new Promise(resolve => server.httpServer.close(resolve));
  }
});
