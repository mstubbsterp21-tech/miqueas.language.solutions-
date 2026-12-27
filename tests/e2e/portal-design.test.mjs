import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

let browser, server, baseURL;
before(async () => {
  server = await createServer({
    configFile: false,
    define: { "import.meta.env.VITE_CLERK_PUBLISHABLE_KEY": JSON.stringify("synthetic-test-key") },
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@clerk/clerk-react": resolve("tests/fixtures/portal-clerk-stub.jsx") } },
    server: { host: "127.0.0.1", port: 0, strictPort: true, hmr: false },
    clearScreen: false,
  });
  await server.listen();
  baseURL = `http://127.0.0.1:${server.httpServer.address().port}/tests/fixtures/portal-design.html`;
  browser = await chromium.launch({ headless: true, ...(process.env.MLS_TEST_CHROMIUM_PATH ? { executablePath: process.env.MLS_TEST_CHROMIUM_PATH } : {}) });
});
after(async () => { await browser?.close(); await server?.close(); });

async function noHorizontalPageOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "The page must not scroll horizontally");
}

test("all portal role dashboards render the branded shell and responsive metric cards", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  try {
    for (const role of ["admin", "interpreter", "client"]) {
      await page.goto(`${baseURL}?role=${role}`);
      await page.locator(".mls-portal-hero h1").waitFor();
      assert.equal(await page.locator(".mls-metric-card").count(), 4, role);
      assert.equal(await page.locator(".mls-portal-premium").getAttribute("data-portal-design"), "2026-12-27");
      assert.ok(await page.locator(".mls-header-role").isVisible());
      await page.locator(".mls-side-link").first().waitFor();
      const boxes = await page.locator(".mls-metric-card").evaluateAll((cards) => cards.map((card) => ({ x: card.offsetLeft, y: card.offsetTop, width: card.offsetWidth })));
      assert.equal(new Set(boxes.map((box) => box.y)).size, 1, `${role}: desktop metrics should occupy one row`);
      assert.ok(boxes.every((box) => box.width >= 180), role);
      for (const panel of await page.locator(".mls-dashboard > [data-layout-section] > .mls-card").all()) {
        assert.ok(await panel.evaluate((element) => element.offsetWidth >= element.parentElement.clientWidth - 2), "Dashboard cards should fill their section");
      }
      await noHorizontalPageOverflow(page);
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await page.locator(".mls-portal-premium.mls-dark-theme").waitFor();
      assert.equal(await page.locator(".mls-metric-card").first().evaluate((element) => getComputedStyle(element).backgroundColor), "rgb(33, 24, 21)");
      await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
    }
  } finally { await page.close(); }
});

test("directory table keeps columns stable, supports pagination, text wrapping, filters, and profiles", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  try {
    await page.goto(`${baseURL}?role=admin&section=people`);
    const table = page.getByRole("table", { name: "Interpreter directory" });
    await table.waitFor();
    assert.equal(await table.locator("tbody tr").count(), 25);
    assert.ok(await page.locator(".mls-directory > .mls-card").first().evaluate((element) => element.offsetWidth >= element.parentElement.clientWidth - 2), "Directory toolbar should fill available width");
    const text = table.locator("tbody .mls-table-value").first();
    assert.equal(await text.evaluate((element) => getComputedStyle(element).whiteSpace), "nowrap");
    const scroll = page.locator(".mls-table-scroll");
    assert.ok(await scroll.evaluate((element) => element.scrollWidth > element.clientWidth));
    const pinned = table.locator("thead [data-pinned=start]");
    const x = (await pinned.boundingBox()).x;
    await scroll.evaluate((element) => { element.scrollLeft = 500; });
    assert.ok(Math.abs((await pinned.boundingBox()).x - x) < 3, "Identity column should stay pinned");
    await page.getByRole("button", { name: "Wrap text" }).click();
    assert.equal(await text.evaluate((element) => getComputedStyle(element).whiteSpace), "normal");
    await page.getByRole("button", { name: "Columns" }).click();
    await page.getByRole("checkbox", { name: "Email", exact: true }).uncheck();
    assert.equal(await table.getByRole("columnheader", { name: "Email", exact: true }).count(), 0);
    await page.getByRole("button", { name: "Show all" }).click();
    assert.equal(await table.getByRole("columnheader", { name: "Email", exact: true }).count(), 1);
    await page.getByRole("button", { name: "Next page" }).click();
    assert.equal(await table.locator("tbody tr").count(), 7);
    await page.getByLabel("Rows per page").selectOption("50");
    assert.equal(await table.locator("tbody tr").count(), 32);
    await page.getByRole("button", { name: /Filters/ }).click();
    await page.locator("#interpreter-filters").waitFor();
    await page.getByRole("button", { name: /Filters/ }).click();
    await page.getByRole("textbox", { name: "Search directory" }).fill("test-31@");
    assert.equal(await table.locator("tbody tr").count(), 1);
    await table.getByRole("button", { name: /^Open / }).click();
    assert.equal(await page.getByTestId("open-result").textContent(), "interpreter-31");
    await page.getByRole("button", { name: /^Clients/ }).click();
    const clientTable = page.getByRole("table", { name: "Client directory" });
    await clientTable.waitFor();
    assert.equal(await clientTable.locator("tbody tr").count(), 2);
    await noHorizontalPageOverflow(page);
    await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await page.locator(".mls-portal-premium.mls-dark-theme").waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".mls-directory-tab[aria-pressed=true]")).backgroundColor === "rgb(54, 37, 28)");
  } finally { await page.close(); }
});

test("mobile directories default to cards and still offer a real horizontally scrollable table and More navigation", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    await page.goto(`${baseURL}?role=admin&section=people`);
    const cards = page.getByRole("button", { name: "Cards", exact: true });
    await cards.waitFor();
    assert.equal(await cards.getAttribute("aria-pressed"), "true");
    await page.getByRole("button", { name: "Table", exact: true }).click();
    await page.getByRole("table", { name: "Interpreter directory" }).waitFor();
    assert.ok(await page.locator(".mls-table-scroll").evaluate((element) => element.scrollWidth > element.clientWidth));
    await noHorizontalPageOverflow(page);
    await page.getByRole("button", { name: "More navigation" }).click();
    await page.getByRole("dialog", { name: "Workspace navigation" }).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "Workspace navigation" }).waitFor({ state: "hidden" });
  } finally { await page.close(); }
});

test("portal authentication displays a non-blank, fail-closed loading state", async () => {
  const page = await browser.newPage();
  try {
    const fixture = baseURL.replace("portal-design.html", "portal-auth-loading.html");
    await page.goto(fixture + "?auth=pending");
    await page.getByRole("heading", { name: "MLS Portal", exact: true }).waitFor();
    assert.equal(await page.getByTestId("private-content").count(), 0);
    assert.equal(await page.locator(".animate-spin").count(), 0);
    await page.goto(fixture + "?auth=signed-out");
    await page.getByRole("heading", { name: "Sign in required" }).waitFor();
    assert.equal(await page.getByTestId("private-content").count(), 0);
    await page.goto(fixture + "?auth=signed-in");
    await page.getByTestId("private-content").waitFor();
  } finally { await page.close(); }
});

test("glass login shows the photo, one sign-in card, and redirect recovery on desktop and mobile", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    try {
      const fixture = baseURL.replace("portal-design.html", "portal-login-design.html");
      await page.goto(fixture + "?auth=signed-out");
      await page.getByRole("heading", { name: "MLS Portal", exact: true }).waitFor();
      const panel = page.locator(".mls-login-panel");
      assert.equal(await panel.count(), 1);
      assert.ok(await panel.evaluate((element) => !CSS.supports("backdrop-filter", "blur(24px)") || getComputedStyle(element).backdropFilter.includes("blur(24px)")), "Glass should blur the background on supported browsers");
      assert.equal(await page.getByTestId("sign-in-fixture").getAttribute("data-destination"), "/portal");
      assert.equal(await page.getByTestId("redirect-login").getAttribute("data-mode"), "redirect");
      await page.getByRole("button", { name: "Use secure redirect" }).waitFor();
      assert.equal(await page.getByRole("link", { name: "Need access help?" }).getAttribute("href"), "/contact");
      assert.equal(await page.getByRole("link", { name: "Apply as an interpreter" }).getAttribute("href"), "/join-our-team");
      assert.equal(await page.locator(".mls-login-background").evaluate((element) => getComputedStyle(element).filter), "blur(3px)");
      assert.ok(await page.locator(".mls-login-background").evaluate(async (element) => {
        const url = getComputedStyle(element).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
        if (!url) return false;
        const image = new Image(); image.src = url;
        await image.decode(); return image.naturalWidth > 1000;
      }), "The background photo must load");
      await noHorizontalPageOverflow(page);
      const bounds = await panel.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 1);
      await page.goto(fixture + "?auth=pending");
      await page.getByRole("heading", { name: "MLS Portal", exact: true }).waitFor();
      assert.equal(await page.getByTestId("sign-in-fixture").count(), 0);
      await page.locator(".mls-login-loading .mls-quiet-skeleton").waitFor();
      assert.equal(await page.locator(".animate-spin").count(), 0);
    } finally { await page.close(); }
  }
});

test("notification bell toggles back to the prior section for each role and filters unread", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  try {
    for (const [role, previous] of [["admin", "people"], ["client", "requests"], ["interpreter", "schedule"]]) {
      await page.goto(`${baseURL}?role=${role}&section=${previous}`);
      await page.getByRole("button", { name: "Open notifications" }).click();
      await page.getByRole("heading", { name: "Notifications", exact: true }).waitFor();
      await page.getByRole("button", { name: "Mark notification as read" }).click();
      await page.getByRole("button", { name: "Unread (0)" }).click();
      await page.getByRole("heading", { name: "No unread notifications" }).waitFor();
      await noHorizontalPageOverflow(page);
      await page.getByRole("button", { name: "Close notifications" }).click();
      await page.locator(`[data-portal-section="${previous}"]`).waitFor();
      await page.getByRole("button", { name: "Open notifications" }).waitFor();
    }
  } finally { await page.close(); }
});

test("profile choices preserve existing values, support checklists and radios, and dialogs close with Escape", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  try {
    await page.goto(`${baseURL}?role=interpreter&section=profile`);
    await page.getByRole("checkbox", { name: "Legacy credential", exact: true }).waitFor();
    assert.equal(await page.getByRole("checkbox", { name: "Legacy credential", exact: true }).isChecked(), true);
    assert.equal(await page.getByRole("checkbox", { name: "Trilingual (ASL, English, Spanish)", exact: true }).isChecked(), true);
    await page.getByRole("checkbox", { name: "National Interpreter Certification (NIC)", exact: true }).check();
    await page.getByRole("checkbox", { name: "Text", exact: true }).check();
    await page.getByRole("combobox", { name: "State", exact: true }).selectOption("NY");
    const monday = page.getByRole("group", { name: "Monday", exact: true }).last();
    await monday.getByRole("checkbox", { name: "Unavailable", exact: true }).check();
    assert.equal(await monday.getByRole("checkbox", { name: "Morning (6AM-12PM)" }).isChecked(), false);
    const saved = JSON.parse(await page.getByTestId("profile-values").textContent());
    assert.equal(saved.state, "NY");
    assert.ok(saved.preferred_contact_method.split(", ").includes("Text"));
    assert.match(saved.credentials, /Legacy credential.*National Interpreter/);
    assert.equal(saved.availability_monday, "Unavailable");
    await page.getByRole("radiogroup", { name: "Are you an interpreter evaluator?" }).getByRole("radio", { name: "Yes", exact: true }).check();
    await page.getByLabel("Evaluator experience").fill("Reviewed interpreting samples");
    await page.getByRole("radiogroup", { name: "Evaluation services interest" }).getByRole("radio", { name: "Let's discuss" }).check();
    await page.getByLabel("Résumé link").fill("https://example.invalid/resume");
    const application = JSON.parse(await page.getByTestId("profile-values").textContent());
    assert.equal(application.interpreter_evaluator_experience, "Reviewed interpreting samples");
    assert.equal(application.interpreter_evaluation_services_interest, "Let's discuss");
    assert.equal(application.resume_link, "https://example.invalid/resume");
    await noHorizontalPageOverflow(page);
    await page.getByRole("button", { name: "Edit in dialog" }).click();
    await page.getByRole("dialog", { name: "Edit profile" }).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "Edit profile" }).waitFor({ state: "hidden" });
    await page.goto(`${baseURL}?role=client&section=profile`);
    const industry = page.getByRole("combobox", { name: "Industry", exact: true });
    assert.equal(await industry.inputValue(), "Legacy industry");
    await industry.selectOption("Healthcare");
    await industry.selectOption("__mls_custom__");
    await page.getByRole("textbox", { name: "Industry (other)" }).fill("Public health cooperative");
    assert.equal(JSON.parse(await page.getByTestId("profile-values").textContent()).industry, "Public health cooperative");
    await noHorizontalPageOverflow(page);
  } finally { await page.close(); }
});

test("messaging shows a saved message immediately, supports direct contacts and mobile back navigation", async () => {
  for (const role of ["admin", "interpreter", "client"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    try {
      let conversation = null, messages = [], sendCount = 0, failRefresh = false;
      await page.route("**/api/operations-v2?*", async route => {
        const action = new URL(route.request().url()).searchParams.get("action");
        const contact = { clerkUserId: "test-recipient", role: "admin", name: "Test MLS admin" };
        let result;
        if (action === "loadCommunications") {
          if (failRefresh) { await route.fulfill({ status: 503, json: { error: "Temporary test outage" } }); return; }
          result = { role, contacts: [contact], conversations: conversation ? [conversation] : [], messages, announcements: [] };
        } else if (action === "createConversation") {
          assert.equal(route.request().postDataJSON().recipientClerkUserId, contact.clerkUserId);
          conversation = { id: "test-thread", conversation_type: "direct", displayTitle: contact.name, members: [], participant: { otherRole: "admin" } };
          result = { conversation };
        } else if (action === "sendDirectMessage") {
          sendCount++;
          const body = route.request().postDataJSON();
          assert.equal(body.conversationId, "test-thread");
          assert.ok(body.idempotencyKey);
          const entry = { id: "test-message", body: body.message, conversation_id: body.conversationId, sender_clerk_user_id: "fixture-user", created_at: new Date().toISOString() };
          messages.push(entry);
          result = { message: entry, email: { status: "failed" } };
          failRefresh = true;
        } else result = { ok: true };
        await route.fulfill({ status: 200, json: result });
      });
      await page.goto(`${baseURL}?role=${role}&section=communications&messaging=1&conversation=stale-id`);
      await page.getByRole("button", { name: "New conversation" }).click();
      await page.getByRole("textbox", { name: "Search contacts" }).fill("Test MLS");
      await page.getByRole("button", { name: /Test MLS admin/ }).click();
      await page.getByRole("button", { name: "Start message" }).click();
      await page.getByPlaceholder("Write a message. Type @ to mention someone.").fill("Synthetic test message");
      await page.getByRole("button", { name: "Send message" }).click();
      await page.getByRole("log", { name: "Conversation messages" }).getByText("Synthetic test message").waitFor();
      assert.equal(sendCount, 1);
      await page.getByRole("button", { name: "All messages" }).click();
      assert.ok(await page.getByRole("button", { name: "New conversation" }).isVisible());
      await noHorizontalPageOverflow(page);
    } finally { await page.close(); }
  }
});
