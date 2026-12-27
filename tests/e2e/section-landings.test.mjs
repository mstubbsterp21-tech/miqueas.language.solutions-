import { test } from "node:test";
import assert from "node:assert/strict";
import { audienceHubLinks, interpreterLanding } from "../../src/content/sectionHubs.js";

test("section landings are photo-backed destination hubs on desktop and mobile", {timeout:45000}, async () => {
  const { chromium } = await import("playwright");
  const { preview } = await import("vite");
  const server=await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const origin="http://127.0.0.1:"+server.httpServer.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
    await page.route("**/*",r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    const routes=[
      ["/clients", ".mls-section-hero", ".mls-section-hero-media", audienceHubLinks("/clients").map(x=>x.href)],
      ["/deaf-and-hard-of-hearing", ".mls-section-hero", ".mls-section-hero-media", audienceHubLinks("/deaf-and-hard-of-hearing").map(x=>x.href)],
      ["/interpreters", ".mls-section-hero", ".mls-section-hero-media", interpreterLanding.links.map(x=>x.to)],
      ["/services", ".mls-services-hero", ".mls-services-hero-media", ["/services/in-person-interpreting","/services/video-remote-interpreting","/services/english-asl-translation","/services/asl-english-translation","/settings/medical","/clients/ongoing-partnerships"]],
      ["/blog", ".mls-insights-hero", ".mls-insights-hero-media", []],
    ];
    for(const [path,heroSel,mediaSel,links] of routes) {
      await page.goto(origin+path,{waitUntil:"domcontentloaded"});
      const main=page.locator("main[data-mls-page]");
      const hero=main.locator(heroSel);await hero.waitFor();
      const media=hero.locator(mediaSel);await media.locator("img").evaluate(img=>img.decode());
      assert.equal(await media.evaluate(e=>getComputedStyle(e).position),"absolute",path);
      for(const href of links) assert.ok(await main.locator(`a[href="${href}"]`).count(),path+" missing "+href);
      if (heroSel === ".mls-section-hero") assert.equal(await main.locator("details, .rh-takeaways, .ir-tool, .ir-network").count(),0,path);
      for(const width of [1440,390]) {
        await page.setViewportSize({width,height:900});
        const bounds=await hero.boundingBox(), photo=await media.boundingBox();
        assert.ok(bounds && photo && photo.width>=bounds.width-2,path+" background width");
        if (path!=="/services") assert.ok(photo.height>=bounds.height-2,path+" background height");
        assert.ok(await main.evaluate(e=>e.scrollWidth<=e.clientWidth+1),path);
      }
      await page.setViewportSize({width:1440,height:900});
    }
    await page.goto(origin+"/interpreters",{waitUntil:"domcontentloaded"});
    const root=page.getByTestId("interpreter-resources");await root.waitFor();
    await root.getByRole("link",{name:/Interpreter Practice Guide/}).click();
    await page.getByTestId("interpreter-practice-guide").waitFor();
    await page.getByRole("link",{name:"← Interpreter Resources"}).click();
    await root.waitFor();
    await page.evaluate(()=>document.documentElement.dataset.a11ySolidBackgrounds="true");
    assert.equal(await root.locator(".mls-section-hero-media").isVisible(),false);
  } finally {await browser?.close(); await new Promise(r=>server.httpServer.close(r));}
});
