import assert from "node:assert/strict";
import test from "node:test";
import { access, readFile } from "node:fs/promises";
import { resourcePages, directoryResources } from "../../src/content/resourcePages.js";
import { clientResourceNav, communityResourceNav } from "../../src/content/resourceNavigation.js";
import { siteMetadata } from "../../src/seo/siteMetadata.js";
import { audienceFAQPages, audienceHubLinks } from "../../src/content/sectionHubs.js";

test("all twelve new resource routes have five unique FAQs, static HTML, valid images and navigation", async () => {
  assert.equal(Object.keys(resourcePages).length, 12);
  const questions = new Set();
  const images = new Set();
  for (const [path, page] of Object.entries(resourcePages)) {
    assert.equal(page.faqs.length, 5);
    assert.equal(siteMetadata[page.hub ? path + "/faqs" : path].faq, page.faqs);
    for (const { question, answer } of page.faqs) {
      assert.ok(question.endsWith("?") && answer.length > 90, question);
      assert.ok(!questions.has(question), question);
      questions.add(question);
    }
    for (const image of [page.hero, ...page.sections.map(s => s.image).filter(Boolean)]) {
      await access("public" + image.src);
      assert.ok(image.src.startsWith("/resource-stories/"), path);
      assert.ok(!images.has(image.src), "Repeated resource image: " + image.src);
      images.add(image.src);
    }
    const html = await readFile("dist" + path + ".html", "utf8");
    const faqHtml = page.hub ? await readFile("dist" + path + "/faqs.html", "utf8") : html;
    assert.ok(faqHtml.includes('class="mls-static-faq"'));
    assert.equal((faqHtml.match(/<details>/g) || []).length, 5);
    if (page.hub) {
      assert.ok(!html.includes('class="mls-static-faq"'));
      assert.ok(html.includes('mls-section-hero-media'));
      for (const item of audienceHubLinks(path)) assert.ok(html.includes(item.href), item.href);
      for (const section of page.sections) assert.ok(!html.includes(section.title), section.title);
    }
    assert.ok(html.includes(page.hero.src));
    for (const {href} of [...(page.navigation || []), ...(page.related || []), ...(page.sources || [])]) {
      if (href.startsWith("/")) assert.ok(siteMetadata[href], href);
      assert.ok(html.includes(href), href);
    }
  }
  assert.equal(questions.size, 60);
  assert.equal(images.size, 12);
  assert.deepEqual([...clientResourceNav, ...communityResourceNav].filter(x => !["/policies/clients", "/policies/consumers"].includes(x.path) && !audienceFAQPages[x.path]).map(x => x.path).sort(), Object.keys(resourcePages).sort());
  assert.equal(directoryResources.length, 17);
  for (const domain of ["ada.gov", "nad.org", "rid.org", "naiedu.org"]) assert.ok(directoryResources.some(r => new URL(r.href).hostname.endsWith(domain)),domain);
});

test("resource hubs work in the browser, all FAQs open, and interactive tools work on mobile", async () => {
  const { chromium } = await import("playwright");
  const { preview } = await import("vite");
  const server = await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const url = "http://127.0.0.1:" + server.httpServer.address().port;
  let browser;
  try {
    browser = await chromium.launch({headless:true, ...(process.env.MLS_TEST_CHROMIUM_PATH ? {executablePath:process.env.MLS_TEST_CHROMIUM_PATH} : {})});
    const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce",serviceWorkers:"block",permissions:["clipboard-read","clipboard-write"]});
    const page = await context.newPage();
    const errors = [];
    const designs = new Set();
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route=>route.request().url().startsWith(url)?route.continue():route.abort());
    const root = page.locator(".mls-resource-page");
    for (const [path, data] of Object.entries(resourcePages)) {
      await page.goto(url + path,{waitUntil:"domcontentloaded"});
      await root.getByRole("heading",{name:data.headline,exact:true}).waitFor({timeout:12000});
      assert.equal(await root.locator(".rh-faq details").count(),data.hub ? 0 : 5,path);
      const design = await root.getAttribute("data-resource-design");
      assert.ok(design && !designs.has(design), path);
      designs.add(design);
      const graphic = { "client-hub":".rh-mosaic-grid", booking:".rh-progress-ring", "client-work":".rh-sightline", pricing:".rh-pricing-dashboard", partnership:".rh-loop-track", "community-hub":".rh-community-mosaic", rights:".rh-rights-grid", access:".rh-builder-grid", options:".rh-modes", "consumer-work":".rh-consumer-timeline", directory:".rh-directory-categories", feedback:".rh-feedback-channels" }[design];
      assert.equal(await root.locator(graphic).count(),1,path);
      if (!data.hub) {
      const last = root.locator(".rh-faq details").last();
      await last.locator("summary").click();
      assert.equal(await last.locator("p").isVisible(),true,path);
      await last.locator("summary").click();
      assert.equal(await last.locator("p").isVisible(),false,path);
      }
      assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1),path);
      const hero = root.locator(data.hub ? ".mls-section-hero-media img" : ".rh-hero-image img");
      await hero.evaluate(img=>img.decode());
      assert.ok(await hero.evaluate(img=>img.naturalWidth>0));
      if (data.tool === "booking") {
        const checks = root.getByRole("checkbox");
        await checks.first().check();
        assert.equal(await root.locator("progress").getAttribute("value"),"1");
        await root.getByRole("button",{name:"Reset"}).click();
        assert.equal(await root.locator("progress").getAttribute("value"),"0");
      }
      if (data.tool === "access") {
        await root.getByLabel("Situation").selectOption("Job interview");
        await root.getByLabel("Preferred communication support").selectOption("Live captioning (CART)");
        const draft = await root.getByLabel("Your message").inputValue();
        assert.match(draft,/job interview/); assert.match(draft,/Live captioning/);
        await root.getByRole("button",{name:"Copy draft"}).click();
        await root.getByText("Copied to clipboard.").waitFor();
        assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),draft);
      }
      if (data.tool === "directory") {
        await root.getByLabel("Search resources").fill("NAIE");
        assert.equal(await root.locator(".rh-tool .rh-directory-link").count(),2);
        await root.getByLabel("Category").selectOption("Florida resources");
        await root.getByText("No matching resources.",{exact:false}).waitFor();
        await root.getByRole("button",{name:"Clear filters"}).click();
        assert.equal(await root.locator(".rh-tool .rh-directory-link").count(),17);
        await root.getByRole("button",{name:/Florida resources/}).click();
        assert.equal(await root.locator(".rh-tool .rh-directory-link").count(),3);
        await root.getByRole("button",{name:/Florida resources/}).click();
        assert.equal(await root.locator(".rh-tool .rh-directory-link").count(),17);
      }
      if (data.tool === "feedback") {
        await root.getByLabel("ASL video",{exact:true}).check();
        await root.getByLabel("What would you like to share?").selectOption("Communication access concern");
        const href = await root.getByRole("link",{name:"Open email draft"}).getAttribute("href");
        assert.match(decodeURIComponent(href),/secure way to share my feedback.*ASL video/);
      }
    }
    for (const [path, data] of Object.entries(audienceFAQPages)) {
      await page.goto(url+path,{waitUntil:"domcontentloaded"});
      await root.getByRole("heading",{name:data.headline,exact:true}).waitFor();
      assert.equal(await root.locator(".rh-faq details").count(),5);
      await root.locator(".rh-faq details summary").first().click();
      assert.equal(await root.locator(".rh-faq details p").first().isVisible(),true);
      assert.ok(await root.getByRole("link",{name:resourcePages[data.parent].title}).first().getAttribute("href")===data.parent);
    }
    assert.deepEqual(errors,[]);
    assert.equal(designs.size,12);
    await page.setViewportSize({width:1440,height:900});
    await page.goto(url+"/clients",{waitUntil:"domcontentloaded"});
    await root.getByRole("heading",{name:"Make access part of the plan."}).waitFor();
    await page.screenshot({path:"/tmp/mls-resource-desktop.png"});
    await page.getByRole("navigation",{name:"Main navigation"}).getByText("Resources",{exact:true}).click();
    await page.getByRole("navigation",{name:"Main navigation"}).getByText("Deaf, DeafBlind & Hard of Hearing",{exact:true}).click();
    await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Community Resource Directory"}).click();
    await root.getByRole("heading",{name:"Find support beyond the next appointment."}).waitFor();
    await page.setViewportSize({width:390,height:844});
    await page.goto(url+"/deaf-and-hard-of-hearing",{waitUntil:"domcontentloaded"});
    await root.getByRole("heading",{name:"Your communication. Your choices."}).waitFor();
    await page.screenshot({path:"/tmp/mls-resource-mobile.png"});
    await context.close();
  } finally {
    await browser?.close();
    await new Promise(resolve=>server.httpServer.close(resolve));
  }
});
