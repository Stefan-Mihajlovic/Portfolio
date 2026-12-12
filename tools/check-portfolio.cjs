// Run against a local server: NODE_PATH=/path/to/node_modules node tools/check-portfolio.cjs
// Browser can be selected with PORTFOLIO_BROWSER (defaults to msedge).
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = process.env.PORTFOLIO_URL || "http://127.0.0.1:4173";
(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.PORTFOLIO_BROWSER || "msedge",
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  // Sample the animated frames too: settled-page checks miss exit-scale overflow.
  await page.addInitScript(() => {
    window.transitionOverflow = [];
    let frame = 0;
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link.origin !== location.origin || link.pathname === location.pathname) return;
      cancelAnimationFrame(frame);
      const started = performance.now();
      const sample = () => {
        if (document.body.classList.contains('in-transit')) {
          const excess = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          if (excess > 1) window.transitionOverflow.push(excess);
        }
        if (performance.now() - started < 2000) frame = requestAnimationFrame(sample);
      };
      frame = requestAnimationFrame(sample);
    });
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.stack || error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().includes("/.netlify/"))
      errors.push(`${response.status()} ${response.url()}`);
  });
  const routes = [
    "/",
    "/about/",
    "/skills/",
    "/contact/",
    "/optiflowz/",
    "/crimson-music/",
    "/eaes-video-corner/",
    "/case-studies/stefans-spinners/",
    "/case-studies/palette-pilot/",
    "/case-studies/tab-volume-manager/",
    "/404.html",
  ];
  // The title and subtitle entrances can be only one frame apart. Record
  // the class changes in the browser instead of sampling after a locator poll.
  await page.addInitScript(() => {
    if (location.pathname !== '/') return;
    document.addEventListener('DOMContentLoaded', () => {
      const events = [
        ['subtitle', '.hero-details > p', 'revealed'],
        ['title', 'h1', 'name-ready'],
      ];
      window.entranceTimes = {};
      for (const [name, selector, className] of events) {
        const element = document.querySelector(selector);
        const record = () => {
          if (element.classList.contains(className)) {
            window.entranceTimes[name] = performance.now();
            observer.disconnect();
          }
        };
        const observer = new MutationObserver(record);
        observer.observe(element, { attributes: true, attributeFilter: ['class'] });
        record();
      }
    });
  });
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('.arrival-ring').count(), 0);
  await page.waitForFunction(() => Object.keys(window.entranceTimes || {}).length === 2);
  const { subtitle, title } = await page.evaluate(() => window.entranceTimes);
  assert.ok(subtitle < title, 'Subtitle starts before name animation ends');
  for (const route of routes) {
    await page.goto(origin + route, { waitUntil: "networkidle" });
    assert.equal(
      await page.locator("h1").count(),
      1,
      route + " has one heading",
    );
    // Load lazy images, checking both image and local link integrity.
    const assets = await page
      .locator("img")
      .evaluateAll((images) => images.map((img) => img.src).filter(Boolean));
    for (const src of assets)
      assert.ok((await context.request.get(src)).ok(), `Missing image: ${src}`);
    const links = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.href));
    for (const href of new Set(
      links.filter((href) => href.startsWith(origin)),
    )) {
      assert.ok(
        (await context.request.get(href)).ok(),
        `Broken local link: ${href}`,
      );
    }
    await page.setViewportSize({ width: 360, height: 800 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      route + " mobile overflow",
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  await page.goto(origin);
  assert.equal(await page.locator(".work-card").count(), 13);
  await page.locator('.site-header nav a[href="/#projects"]').click();
  await page.waitForURL("**/#projects");
  // Let the 1.08s navigation scroll finish before sampling the reverse trip.
  await page.waitForTimeout(1400);
  assert.deepEqual(await page.evaluate(() => window.transitionOverflow), [], 'Desktop transitions do not create horizontal scrolling');
  assert.equal(await page.locator(".work-card").count(), 13);
  const creativeRoom = page.locator(".work-card").filter({ has: page.getByRole('link', { name: 'CreativeRoom', exact: true }) });
  assert.equal(await creativeRoom.count(), 1);
  assert.equal(await creativeRoom.locator('a[href="https://creativeroom.optiflowz.com/"]').count(), 3);
  assert.equal(await creativeRoom.locator('a[href="https://github.com/OptiFlowz/CreativeRoom"]').count(), 1);
  const step = await page.locator('.flight-stage').evaluate(stage => stage.parentElement.offsetHeight - stage.offsetHeight);
  const scrollProjects = async y => {
    await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(460);
    return page.locator('.work-card').evaluateAll(cards => cards.map(card => {
      const rect = card.querySelector('.project-visual').getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, bottom: card.getBoundingClientRect().bottom };
    }));
  };
  const orbit = await page.locator('.flight-orbit').evaluate(svg => {
    const path = svg.querySelector('path');
    const length = path.getTotalLength();
    const start = path.getPointAtLength(0), end = path.getPointAtLength(length);
    const top = path.getPointAtLength(length / 2);
    const line = top.matrixTransform(path.getScreenCTM());
    const tip = document.querySelector('.flight-spark').getBoundingClientRect().top;
    return {
      labels: [...svg.querySelectorAll('textPath')].map(node => node.textContent),
      closed: Math.hypot(start.x - end.x, start.y - end.y) < .1,
      flat: [-70, 70].every(dx => Math.abs(path.getPointAtLength(length / 2 + dx).y - top.y) < .1),
      gap: tip - line.y,
    };
  });
  assert.deepEqual(orbit.labels, Array(2).fill('Scroll to explore my work'));
  assert.ok(orbit.closed && orbit.flat && orbit.gap > 0 && orbit.gap < 16, 'Scroll text crosses just above the tail');
  const [spark] = await scrollProjects(step * .05);
  const launch = await page.evaluate(() => {
    const frame = document.querySelector('.flight-stage .project-visual');
    const star = document.querySelector('.flight-spark').getBoundingClientRect();
    const rect = frame.getBoundingClientRect();
    return {
      offset: Math.abs(rect.y + rect.height / 2 - star.y - star.height / 2),
      clipped: getComputedStyle(frame).clipPath.startsWith('path('),
    };
  });
  assert.ok(launch.clipped && launch.offset < 8 && spark.width < 24, 'First cover opens from the scroll star');
  const partial = Math.round(step * .58);
  const [halfOpen] = await scrollProjects(partial);
  await page.waitForTimeout(420);
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - partial) < 2, 'Release does not trigger a second scroll');
  const widths = await page.evaluate(async end => {
    const frame = document.querySelector('.flight-stage .project-visual');
    window.scrollTo({ top: end, behavior: 'instant' });
    const samples = [];
    for (let i = 0; i < 5; i++) {
      await new Promise(requestAnimationFrame);
      samples.push(frame.getBoundingClientRect().width);
    }
    return samples;
  }, step + 4);
  const start = await scrollProjects(step);
  assert.ok(widths.some(w => w > halfOpen.width + 2 && w < start[0].width - 2),
    'Fast scroll across the sticky boundary still renders intermediate widths');
  const middle = await scrollProjects(step + 360);
  assert.equal(await page.locator('.work-card:not([inert])').count(), 13);
  for (const [i, card] of middle.entries()) {
    assert.equal(card.x, start[i].x, 'No sideways drift');
    assert.equal(card.width, start[i].width, 'Covers keep their size');
    assert.ok(Math.abs(card.y - start[i].y + 360) < 1, 'Every cover moves vertically with the page');
    if (i) assert.ok(card.y > middle[i - 1].bottom, 'Project captions clear the next cover');
  }
  assert.deepEqual(await scrollProjects(step), start, 'Reversing restores the first cover');
  await scrollProjects(step + start[3].y - 110);
  // Keep the persistent sky through page changes.
  await page
    .locator(".starfield")
    .evaluate((el) => (el.dataset.testPersistent = "true"));

  await page.waitForTimeout(300);
  const scrollBefore = await page.evaluate(() => scrollY);
  await page.locator('.site-header nav a[href="/about/"]').click();
  await page.waitForURL("**/about/");
  await page.waitForTimeout(1000);
  assert.equal(
    await page.locator(".starfield").getAttribute("data-test-persistent"),
    "true",
  );
  await page.goBack();
  await page.waitForTimeout(1400);
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - scrollBefore) < 10,
    "Back restores scroll",
  );
  await page.goto(origin + "/projects/");
  await page.waitForURL("**/#projects");
  await page.locator('.flight-stage .work-card:not([inert])').waitFor();
  await page.goto(origin + "/optiflowz/");
  await page.locator(".gallery-image").first().click();
  await page.waitForFunction(() => document.querySelector("dialog").open);
  assert.equal(await page.locator("dialog").evaluate((d) => d.open), true);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  assert.equal(await page.locator("dialog").evaluate((d) => d.open), false);
  await page.goto(origin + "/contact/");
  // Mock both outcomes: no real email is sent by verification.
  await page.route("**/.netlify/functions/contact", (route) =>
    route.fulfill({ status: 200, body: "{}" }),
  );
  const fillForm = async () => {
    await page.locator("#name").fill("Test");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#message").fill("Verification only");
  };
  await fillForm();
  await page.locator("button[type=submit]").click();
  await page.getByRole("status").filter({ hasText: "Message sent" }).waitFor();
  await page.unroute("**/.netlify/functions/contact");
  await page.route("**/.netlify/functions/contact", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await fillForm();
  await page.locator("button[type=submit]").click();
  await page.getByRole("status").filter({ hasText: "wasn’t sent" }).waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(origin);
  await page.waitForTimeout(400);
  assert.equal(
    await page.locator(".project-visual video").count(),
    0,
    "Project backgrounds use images instead of video",
  );
  assert.equal(await page.locator('.work-card:not([inert])').count(), 13, 'Reduced motion exposes the entire list');
  assert.equal(await page.locator('.flight-stage').evaluate(el => getComputedStyle(el).position), 'static');
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('#primary-nav').evaluate(el => getComputedStyle(el).visibility), 'hidden', 'Resize keeps closed menu hidden');
  assert.equal(await page.locator('#primary-nav').evaluate(el => getComputedStyle(el).transitionDuration), '0s', 'Breakpoint has no menu animation');
  const contentBeforeMenu = await page.locator('main').boundingBox();
  await page.locator(".menu-toggle").click();
  const contentWithMenu = await page.locator('main').boundingBox();
  assert.equal(contentWithMenu.x, contentBeforeMenu.x, 'Opening menu keeps content in place');
  assert.equal(contentWithMenu.width, contentBeforeMenu.width, 'Opening menu does not scale content');
  assert.equal(await page.locator('main').evaluate(el => getComputedStyle(el).transform), 'none');
  assert.ok(await page.locator('#primary-nav').evaluate(el => getComputedStyle(el).transitionDuration.includes('0.7s')), 'User toggle retains slide animation');
  await page.setViewportSize({ width: 900, height: 844 });
  // Let the breakpoint change dispatch before crossing back; back-to-back
  // viewport commands can coalesce into a single browser rendering update.
  await page.waitForFunction(() => !document.body.classList.contains("menu-animated"));
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('#primary-nav').evaluate(el => getComputedStyle(el).visibility), 'hidden', 'Resizing an opened menu closes without sliding');
  assert.equal(await page.locator('#primary-nav').evaluate(el => getComputedStyle(el).transitionDuration), '0s', 'Resize clears prior toggle animation');
  await page.locator(".menu-toggle").click();
  assert.equal(
    await page.locator(".menu-toggle").getAttribute("aria-expanded"),
    "true",
  );
  await page.locator('.site-header nav a[href="/#projects"]').click();
  await page.waitForURL("**/#projects");
  await page.waitForTimeout(1100);
  assert.deepEqual(await page.evaluate(() => window.transitionOverflow), [], 'Mobile transitions do not create horizontal scrolling');
  assert.equal(
    await page.locator(".menu-toggle").getAttribute("aria-expanded"),
    "false",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: 11 routes and legacy redirect, local assets and links, 360px layouts, 13 homepage projects, persistent sky, history restoration, gallery, mobile menu, reduced motion, and mocked form success/failure.",
  );
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
