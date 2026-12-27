import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { cancellationTerms, clientPolicySections } from "../../src/content/clientPolicies.js";

test("public booking terms reflect the current payment, reserved time and cancellation policy", async () => {
  const html = await readFile("dist/policies/clients.html", "utf8");
  assert.deepEqual(cancellationTerms.map(x => x.fee), [0, 50, 100]);
  for (const term of ["Net 15", "10 calendar days", "one hour per interpreter", "two hours per interpreter", "earlier of the scheduled start", "later of the scheduled end", "agreement is signed", "deposit or prepayment clears", "75–100%", "no-show", "minimum-charge and deposit provisions", "not the full agreement"]) {
    assert.ok(html.includes(term), term);
  }
  assert.doesNotMatch(html, /Invoices are due within 30 days|liquidated damages|indemnification|Orange County, Florida|BINDING ACKNOWLEDGMENT/i);
  for (const section of clientPolicySections) assert.ok(html.includes('id="' + section.id + '"'));
  const pricing = await readFile("dist/clients/pricing-billing.html", "utf8");
  assert.ok(pricing.includes("Net 15"));
  assert.ok(pricing.includes("10 calendar days"));
  assert.ok(pricing.includes("Agreement minimum-charge and deposit terms still apply"));
});

test("client policy page is readable on mobile and links to public booking resources", async () => {
  const { chromium } = await import("playwright");
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0, strictPort: true } });
  const origin = "http://127.0.0.1:" + server.httpServer.address().port;
  let browser;
  try {
    browser = await chromium.launch({headless:true,...(process.env.MLS_TEST_CHROMIUM_PATH?{executablePath:process.env.MLS_TEST_CHROMIUM_PATH}:{})});
    const page = await browser.newPage({ viewport: {width:390,height:844}, serviceWorkers:"block", reducedMotion:"reduce" });
    await page.route("**/*", r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    await page.goto(origin + "/policies/clients", {waitUntil:"domcontentloaded"});
    const root = page.getByTestId("client-policies");
    await root.waitFor();
    assert.equal(await root.getByRole("heading", {name:"Before you book."}).isVisible(), true);
    assert.equal(await root.getByText("15 days", {exact:true}).isVisible(), true);
    assert.equal(await root.getByText("100%", {exact:true}).isVisible(), true);
    assert.equal(await root.getByRole("link", {name:"Request Services"}).getAttribute("href"), "/contact#request-form");
    assert.equal(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1), true);
    await root.getByRole("link",{name:"Cancellations & no-shows",exact:true}).click();
    assert.match(page.url(), /#changes$/);
    await page.screenshot({path:"/tmp/mls-client-policy-mobile.png",fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(origin + "/policies/clients",{waitUntil:"domcontentloaded"});
    await root.waitFor();
    await page.screenshot({path:"/tmp/mls-client-policy-desktop.png",fullPage:true});
  } finally {
    await browser?.close();
    await new Promise(resolve=>server.httpServer.close(resolve));
  }
});
