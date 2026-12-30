import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { siteMetadata } from "../../src/seo/siteMetadata.js";
import { publicMotionProfile, editorialScrollState, heroScrollProgress } from "../../src/lib/publicMotion.js";
import { interpreterHub } from "../../src/content/interpreterResources.js";

const paths = Object.keys(siteMetadata).filter(path => existsSync("dist" + (path === "/" ? "/index.html" : path + ".html")));

test("public pages have varied motion profiles and a complete interpreter resources fallback", async () => {
  assert.ok(paths.length >= 41);
  assert.ok(new Set(paths.map(publicMotionProfile)).size >= 7);
  assert.notEqual(publicMotionProfile("/clients/booking-guide"), publicMotionProfile("/clients/pricing-billing"));
  assert.notEqual(publicMotionProfile("/settings/medical"), publicMotionProfile("/settings/educational"));
  assert.equal(interpreterHub.faqs.length, 5);
  const hubHTML = await readFile("dist/interpreters.html", "utf8");
  assert.ok(hubHTML.includes("/interpreters/practice-guide"));
  assert.ok(hubHTML.includes("mls-section-hero-media"));
  assert.ok(!hubHTML.includes("Before you say yes."));
  const html = await readFile("dist/interpreters/practice-guide.html", "utf8");
  for (const term of ["Before you say yes.","Good to know.","Set up for effective VRI"]) assert.ok(html.includes(term),term);
  for (const faq of interpreterHub.faqs) assert.ok(html.includes(faq.question), faq.question);
  assert.ok((await stat("dist/interpreter-resources-hero.webp")).size < 160000);
});

test("every public route renders with motion enabled without hiding content", { timeout: 120000 }, async () => {
  const { chromium } = await import("playwright");
  const { preview } = await import("vite");
  const server=await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const origin="http://127.0.0.1:"+server.httpServer.address().port;
  let browser;
  const failures=[];
  try {
    browser=await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const workers=Array.from({length:4},(_,index)=>paths.filter((_,i)=>i%4===index));
    await Promise.all(workers.map(async group=>{
      const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"no-preference"});
      await page.route("**/*",r=>r.request().url().startsWith(origin)?r.continue():r.abort());
      for(const path of group) {
        try {
          await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:20000});
          const main=page.locator("main[data-mls-page]");
          await main.locator("h1:visible").first().waitFor({timeout:8000});
          assert.equal(await main.getAttribute("data-mls-motion-profile"),publicMotionProfile(path));
          // Exercise a below-hero target on the two main conversion pages.
          const target=path==="/"||path==="/contact"?main.locator("h2:visible").first():main.locator("h1:visible").first();
          await target.scrollIntoViewIfNeeded();
          await page.waitForFunction(()=>document.querySelector("main[data-mls-page] [data-mls-scroll]"),{},{timeout:5000});
          assert.equal(await main.locator("h1:visible").first().evaluate(e=>Number(getComputedStyle(e).opacity)>0),true);
          // No animation attached to the actual form controls or interactive hit targets.
          assert.equal(await main.locator("input[data-mls-scroll],select[data-mls-scroll],textarea[data-mls-scroll],button[data-mls-scroll]").count(),0);
          await page.setViewportSize({width:390,height:844});
          await page.waitForTimeout(60);
          assert.equal(await main.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
          await page.setViewportSize({width:1440,height:900});
        } catch(error){failures.push(path+": "+error.message.slice(0,180));}
      }
      await page.close();
    }));
    assert.deepEqual(failures,[]);
  } finally {await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
});

test("larger resource images, interpreter checklist, FAQ links and reduced motion work on mobile and desktop", {timeout:45000}, async()=>{
  const {chromium}=await import("playwright");
  const {preview}=await import("vite");
  const server=await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const origin="http://127.0.0.1:"+server.httpServer.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:"no-preference"});
    await page.route("**/*",r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    for(const path of ["/clients/pricing-billing","/deaf-and-hard-of-hearing/request-access","/deaf-and-hard-of-hearing/resources","/deaf-and-hard-of-hearing/feedback"]) {
      await page.goto(origin+path,{waitUntil:"domcontentloaded"});
      const hero=page.locator(".rh-hero-image img");await hero.waitFor();
      assert.ok((await hero.boundingBox()).width>=320,path);
      assert.ok((await hero.boundingBox()).height>=200,path);
      await page.setViewportSize({width:1440,height:900});
      assert.ok((await hero.boundingBox()).width>=430,path);
      await page.setViewportSize({width:390,height:844});
    }
    await page.goto(origin+"/interpreters",{waitUntil:"domcontentloaded"});
    const landing=page.getByTestId("interpreter-resources");await landing.waitFor();
    await page.waitForFunction(()=>document.querySelector(".mls-section-hero-media img")?.naturalWidth>0);
    assert.equal(await landing.locator(".ir-faq details").count(),0);
    assert.equal(await landing.getByRole("link",{name:"Interpreter Login"}).first().getAttribute("href"),"/login");
    await landing.getByRole("link",{name:/Interpreter Practice Guide/}).click();
    const root=page.getByTestId("interpreter-practice-guide");await root.waitFor();
    assert.equal(await root.locator(".ir-faq details").count(),5);
    assert.equal(await root.locator(".ir-source-list a").count(),6);
    assert.equal(await root.getByRole("link",{name:"Interpreter Login"}).first().getAttribute("href"),"/login");
    await root.getByRole("checkbox").first().check();
    assert.equal(await root.locator("progress").getAttribute("value"),"1");
    await root.getByRole("button",{name:"Reset checklist"}).click();
    assert.equal(await root.locator("progress").getAttribute("value"),"0");
    await root.locator(".ir-faq details summary").first().click();
    assert.equal(await root.locator(".ir-faq details").first().getAttribute("open"),"");
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForTimeout(700);
    await page.screenshot({path:"/tmp/mls-interpreters-motion-mobile.png",fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(origin+"/interpreters/practice-guide",{waitUntil:"domcontentloaded"});await root.waitFor();
    await page.waitForTimeout(750);
    await page.screenshot({path:"/tmp/mls-interpreters-motion-desktop.png",fullPage:true});
    // Site accessibility toggle cleans up motion even after animation was armed.
    await page.evaluate(()=>document.documentElement.dataset.a11yReduceMotion="true");
    await page.waitForFunction(()=>!document.querySelector("main [data-mls-scroll]"));
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto(origin+"/clients/booking-guide",{waitUntil:"domcontentloaded"});
    const reduced=page.locator(".rh-hero-copy h1");await reduced.waitFor();
    assert.equal(await reduced.evaluate(e=>getComputedStyle(e).animationName),"none");
    assert.equal(await page.locator("main [data-mls-scroll]").count(),0);
  }finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
});

test("motion curves settle in the reading zone and reverse exactly", () => {
  assert.deepEqual(editorialScrollState(500,1000),{edge:0,direction:0});
  assert.ok(editorialScrollState(950,1000).direction > 0);
  assert.ok(editorialScrollState(50,1000).direction < 0);
  assert.equal(heroScrollProgress(250,600,1000),0);
  assert.equal(heroScrollProgress(-600,600,1000),1);
  assert.ok(heroScrollProgress(-300,600,1000)>heroScrollProgress(0,600,1000));
});

test("hero and editorial motion scrub both directions; motion preferences apply immediately", {timeout:60000}, async()=>{
  const {chromium}=await import("playwright");
  const {preview}=await import("vite");
  const server=await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const origin="http://127.0.0.1:"+server.httpServer.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"no-preference"});
    await page.route("**/*",r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    const scale=locator=>locator.evaluate(e=>Number(getComputedStyle(e).scale.split(" ")[0]));
    const scroll=async y=>{await page.evaluate(y=>window.scrollTo({top:y,behavior:"instant"}),y);await page.waitForTimeout(100);};
    for (const path of ["/","/services","/clients","/interpreters","/about","/contact","/blog","/mentorship"]) {
      await page.goto(origin+path,{waitUntil:"domcontentloaded"});
      const hero=page.locator("main [data-mls-scroll='hero']").first();
      await hero.waitFor({timeout:8000});
      await scroll(0);
      const start=await scale(hero);
      await scroll(190);
      const down=await scale(hero);
      assert.ok(down>start+.005,path+" scroll down should zoom");
      await scroll(0);
      assert.ok(Math.abs((await scale(hero))-start)<.003,path+" scroll up should restore scale");
    }
    await page.goto(origin+"/services",{waitUntil:"domcontentloaded"});
    const title=page.locator("main h2[data-mls-scroll]").first();
    await title.waitFor({timeout:8000});
    const titleTop=await title.evaluate(e=>e.getBoundingClientRect().top+window.scrollY);
    const edge=Math.max(0,titleTop-790), center=Math.max(0,titleTop-410);
    await scroll(edge);
    const first=await title.evaluate(e=>getComputedStyle(e).translate);
    await scroll(center);
    const middle=await title.evaluate(e=>getComputedStyle(e).translate);
    assert.notEqual(first,middle);
    await scroll(edge);
    assert.equal(await title.evaluate(e=>getComputedStyle(e).translate),first);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForFunction(()=>!document.querySelector("main [data-mls-scroll]"));
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.waitForFunction(()=>document.querySelector("main [data-mls-scroll]"));
    await page.evaluate(()=>document.documentElement.dataset.a11yReduceMotion="true");
    await page.waitForFunction(()=>!document.querySelector("main [data-mls-scroll]"));
  } finally {await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
});
