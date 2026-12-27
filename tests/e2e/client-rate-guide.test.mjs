import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { clientRateGuide, formatRate, estimateInterpreting, timeDifferentials, rushDifferentials } from "../../src/content/clientRateGuide.js";

test("client rate guide preserves the December approved public prices and starting-rate distinction", () => {
  assert.deepEqual(clientRateGuide.map(r=>[r.remote,r.inPerson]), [
    [[65,90],[75,100]],[[65,90],[75,100]],[[90,null],[100,null]],[[100,null],[115,null]],
    [[105,null],[120,null]],[[115,null],[130,null]],[[120,null],[140,null]],[[130,null],[150,null]],
  ]);
  assert.equal(formatRate(clientRateGuide[2].remote),"From $90");
  assert.equal(formatRate(clientRateGuide[0].remote),"$65–$90");
  assert.deepEqual(timeDifferentials.map(x=>[x.flat,x.factor]),[[0,0],[10,0],[10,0],[15,0],[0,.5]]);
  assert.deepEqual(rushDifferentials.map(x=>[x.low,x.high]),[[0,0],[.25,.25],[.5,.5],[.75,1]]);
});
const options={serviceId:"community",modality:"inPerson",duration:1,interpreters:2,timeId:"standard",rushId:"standard"};
test("rate estimator respects per-interpreter minimums and applies rush once to base only",()=>{
  let result=estimateInterpreting(options);
  assert.equal(result.billable,2);
  assert.equal(result.lower.total,300);
  assert.equal(result.upper.total,400);
  result=estimateInterpreting({...options,timeId:"weekend",rushId:"24-48"});
  assert.equal(result.lower.base,300);
  assert.equal(result.lower.dayTime,60);
  assert.equal(result.lower.rush,75);
  assert.equal(result.lower.total,435);
  assert.equal(result.upper.total,560);
  result=estimateInterpreting({...options,modality:"remote",duration:.5,interpreters:1,remoteOneHour:true,rushId:"4-24"});
  assert.equal(result.billable,1);
  assert.equal(result.lower.total,97.5);
  assert.equal(result.upper.total,135);
  result=estimateInterpreting({...options,modality:"remote",duration:.5,interpreters:1,remoteOneHour:false});
  assert.equal(result.billable,2);
  assert.equal(result.lower.total,130);
  result=estimateInterpreting({...options,timeId:"holiday",rushId:"under4"});
  assert.equal(result.lower.total,675);
  assert.equal(result.upper.total,1000);
});
test("specialized rates remain open-ended and quote-only services cannot be estimated",()=>{
  const result=estimateInterpreting({...options,serviceId:"workplace",duration:4,timeId:"early",rushId:"under4"});
  assert.equal(result.from,true);assert.equal(result.upper,null);
  assert.equal(result.lower.total,1690);
  assert.equal(result.startingUpperRush.total,1920);
  assert.equal(estimateInterpreting({...options,serviceId:"custom"}),null);
  assert.equal(estimateInterpreting({...options,interpreters:0}),null);
});
test("rate guide and surcharges are available in static pricing page without JavaScript",async()=>{
  const html=await readFile("dist/clients/pricing-billing.html","utf8");
  assert.ok(html.includes("USD per hour, per interpreter"));
  for(const row of clientRateGuide) for(const modality of ["remote","inPerson"]) assert.ok(html.includes(formatRate(row[modality])));
  for(const text of ["Individually quoted services","Short-notice booking","+25%","+50%","+75%–100%","one-hour remote booking only if confirmed","id=\"rate-estimator\""]) assert.ok(html.includes(text),text);
  assert.doesNotMatch(html,/agency margin|interpreter compensation|markup percentage/i);
});
test("browser rate estimator supports ranges, starting prices, teams, differentials and custom quotes",async()=>{
  const { chromium }=await import("playwright");
  const { preview }=await import("vite");
  const server=await preview({preview:{host:"127.0.0.1",port:0,strictPort:true}});
  const origin="http://127.0.0.1:"+server.httpServer.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:"reduce"});
    await page.route("**/*",route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    await page.goto(origin+"/clients/pricing-billing",{waitUntil:"domcontentloaded"});
    const root=page.locator(".mls-resource-page");await root.waitFor();
    const estimator=root.locator("#rate-estimator");
    const total=estimator.getByTestId("rate-estimate");
    assert.equal(await root.locator(".mls-rate-table tbody tr").count(),8);
    assert.equal(await total.textContent(),"$130–$180");
    await estimator.getByLabel("Assignment duration").selectOption("0.5");
    assert.equal(await total.textContent(),"$130–$180");
    await estimator.getByRole("checkbox",{name:/Show the 1-hour remote booking option/}).check();
    assert.equal(await total.textContent(),"$65–$90");
    await estimator.getByRole("radio",{name:"In person"}).check();
    await estimator.getByLabel("Number of interpreters").selectOption("2");
    await estimator.getByLabel("Day or time").selectOption("weekend");
    await estimator.getByLabel("Booking notice").selectOption("24-48");
    assert.equal(await total.textContent(),"$435–$560");
    await estimator.getByLabel("Assignment type").selectOption("medical");
    assert.match(await total.textContent(),/^From /);
    await estimator.getByLabel("Assignment type").selectOption("custom");
    assert.equal(await estimator.getByText("Custom quote",{exact:true}).isVisible(),true);
    assert.equal(await root.locator(".mls-rate-table").evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    assert.equal(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    await estimator.getByLabel("Assignment type").selectOption("community");
    await page.screenshot({path:"/tmp/mls-rate-mobile.png",fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(origin+"/clients/pricing-billing",{waitUntil:"domcontentloaded"});
    await root.waitFor();
    await root.locator(".mls-rate-guide").screenshot({path:"/tmp/mls-rate-table-desktop.png"});
    await root.locator(".mls-estimator").screenshot({path:"/tmp/mls-rate-estimator-desktop.png"});
    await root.locator(".mls-rate-surcharges").screenshot({path:"/tmp/mls-rate-surcharge-desktop.png"});
  } finally {await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
});
